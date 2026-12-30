import "server-only";
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// No fallback to device, MachineCare, or administrator credentials.
export const sessionCookie = "__Host-driver-session";
export const challengeCookie = "__Host-driver-challenge";
export const sessionSeconds = 8 * 3600;
export const codeSeconds = 600;
export const consentVersion = "driver-web-v1";
export const cookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;
const token = () => randomBytes(32).toString("hex");
const validId = (s: unknown): s is string => typeof s === "string" && /^[a-f0-9]{64}$/.test(s);
const key = (s: string) => createHmac("sha256", process.env.DRIVER_MEMBER_SECRET!).update(s).digest("hex");

export function memberMode() {
  const mode = process.env.DRIVER_MEMBER_MODE;
  if (!mode || mode === "off") return "off";
  return mode === "pilot" ? "pilot" : "members";
}

export function memberReady() {
  const e = process.env;
  return (e.DRIVER_MEMBER_MODE === "members" || e.DRIVER_MEMBER_MODE === "pilot") &&
    !!e.DRIVER_MEMBER_MAIL_KEY && !!e.DRIVER_MEMBER_FROM &&
    /^https:\/\/[a-z0-9.-]+\.upstash\.io$/.test(e.DRIVER_MEMBER_KV_URL ?? "") &&
    !!e.DRIVER_MEMBER_KV_TOKEN && (e.DRIVER_MEMBER_SECRET?.length ?? 0) >= 32 &&
    /^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(e.DRIVER_MEMBER_ORIGIN ?? "");
}

async function redis(...args: (string | number)[]) {
  if (!memberReady()) throw Error("Member service unavailable");
  const res = await fetch(process.env.DRIVER_MEMBER_KV_URL!, {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000),
    headers: { authorization: "Bearer " + process.env.DRIVER_MEMBER_KV_TOKEN, "content-type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw Error("Member store unavailable");
  const data = await res.json();
  if (data.error || !("result" in data)) throw Error("Member command failed");
  return data.result;
}

type Member = { id: string; state: "pending" | "active" | "withdrawn" | "suspended";
  verified: boolean; expires: number | null; revision: string; consent: string };
type Session = { id: string; revision: string; until: number };
type Challenge = { id: string; proof: string; signup: boolean; until: number };
const prefix = "driver:web:v1:";
async function read<T>(name: string, consume = false): Promise<T | null> {
  const raw = await redis(consume ? "GETDEL" : "GET", prefix + name);
  return raw === null ? null : JSON.parse(raw);
}
async function save(name: string, data: object, ttl?: number) {
  return await redis("SET", prefix + name, JSON.stringify(data), "NX", ...(ttl ? ["EX",ttl] : [])) === "OK";
}
function allowed(m: Member | null, id: string): m is Member {
  return !!m && validId(id) && m.id === id && m.state === "active" && m.verified === true &&
    m.consent === consentVersion && validId(m.revision) &&
    (m.expires === null || (Number.isSafeInteger(m.expires) && m.expires! > Date.now()));
}

export async function memberAccess(): Promise<200 | 401 | 403 | 503> {
  try {
    const raw = (await cookies()).get(sessionCookie)?.value;
    if (!validId(raw)) return 401;
    if (!memberReady()) return 503;
    const session = await read<Session>("session:" + key(raw));
    if (!session || !validId(session.id) || !Number.isSafeInteger(session.until) || session.until <= Date.now()) return 401;
    const member = await read<Member>("member:" + session.id);
    return allowed(member, session.id) && member.revision === session.revision ? 200 : 403;
  } catch { return 503; }
}

export async function logout(raw?: string) {
  if (validId(raw)) await redis("DEL", prefix + "session:" + key(raw));
}

// Rate limits cover both account modes and do not depend on a client-supplied IP.
async function withinLimit(bucket: string, max: number) {
  const name = prefix + "limit:" + bucket;
  const count = await redis("EVAL",
    "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],3600) end; return n",
    1, name);
  return Number.isSafeInteger(count) && count > 0 && count <= max;
}

export async function requestCode(email: string, signup: boolean) {
  const id = key("account:" + email);
  if (!await withinLimit(id, 5) || !await withinLimit("total", 100)) return null;
  const handle = token();
  const code = randomInt(10000000, 100000000).toString();
  const challenge: Challenge = { id, signup, proof: key(handle + code), until: Date.now() + codeSeconds * 1000 };
  const name = "challenge:" + key(handle);
  if (!await save(name, challenge, codeSeconds)) throw Error("Challenge unavailable");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { authorization: "Bearer " + process.env.DRIVER_MEMBER_MAIL_KEY, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.DRIVER_MEMBER_FROM, to: [email],
      subject: "Driver Hub 웹 회원 " + (signup ? "가입" : "로그인") + " 인증",
      text: "인증번호 " + code + "\n10분 안에 요청한 브라우저에 입력해 주세요. 한 번만 사용할 수 있습니다. 직접 요청하지 않았다면 무시하세요." }),
  });
  if (!res.ok || !(await res.json()).id) throw Error("Mail unavailable");
  return handle;
}

export async function verifyCode(handle: string, code: string) {
  if (!validId(handle) || !/^\d{8}$/.test(code)) return null;
  const c = await read<Challenge>("challenge:" + key(handle), true);
  if (!c || !validId(c.id) || !Number.isSafeInteger(c.until) || c.until <= Date.now() ||
      !validId(c.proof) || !timingSafeEqual(Buffer.from(c.proof), Buffer.from(key(handle + code)))) return null;
  const account = "member:" + c.id;
  if (c.signup === true) {
    const member: Member = { id: c.id, verified: true, revision: token(), consent: consentVersion,
      state: "active", expires: null };
    // Never overwrite an existing approval, withdrawal or expiry.
    await save(account, { ...member, joinedAt: Date.now() });
  }
  const m = await read<Member>(account);
  if (!allowed(m, c.id)) return null;
  const raw = token();
  const session: Session = { id: m.id, revision: m.revision, until: Date.now() + sessionSeconds * 1000 };
  if (!await save("session:" + key(raw), session, sessionSeconds)) throw Error("Session unavailable");
  return raw;
}
