import "server-only";
import { readStats } from "./driver-stats";
import { neon } from "@neondatabase/serverless";
import { createHmac, randomBytes, randomInt } from "node:crypto";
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

function validDatabase(value?: string) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return ["postgres:", "postgresql:"].includes(url.protocol) && url.username === "driver_member_web" &&
      !!url.password && /^ep-[a-z0-9.-]+\.neon\.tech$/.test(url.hostname) &&
      url.searchParams.get("sslmode") === "require";
  } catch { return false; }
}

export function memberReady() {
  const e = process.env;
  return (e.DRIVER_MEMBER_MODE === "members" || e.DRIVER_MEMBER_MODE === "pilot") &&
    !!e.DRIVER_MEMBER_MAIL_KEY && ![e.RESEND_API_KEY, e.MACHINECARE_RESEND_API_KEY].includes(e.DRIVER_MEMBER_MAIL_KEY) &&
    /^[a-z0-9._+-]+@qagentlabs\.com$/i.test(e.DRIVER_MEMBER_FROM ?? "") &&
    validDatabase(e.DRIVER_MEMBER_DATABASE_URL) && (e.DRIVER_MEMBER_SECRET?.length ?? 0) >= 32 &&
    /^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(e.DRIVER_MEMBER_ORIGIN ?? "");
}

function database() {
  if (!memberReady()) throw Error("Member service unavailable");
  return neon(process.env.DRIVER_MEMBER_DATABASE_URL!, {
    fetchOptions: { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000) },
  });
}

async function sessionDigest() {
  const raw = (await cookies()).get(sessionCookie)?.value;
  return validId(raw) ? key(raw) : null;
}

export async function memberAccess(): Promise<200 | 401 | 403 | 503> {
  try {
    const digest = await sessionDigest();
    if (!digest) return 401;
    const sql = database();
    const [row] = await sql`SELECT driver_web.access_status(${digest}, ${consentVersion}) AS status`;
    const status = row?.status;
    return status === 200 || status === 401 || status === 403 ? status : 503;
  } catch { return 503; }
}

// The database checks the session and the single pinned owner in the same statement.
export async function ownerStats() {
  try {
    const digest = await sessionDigest();
    if (!digest) return { status: 401 } as const;
    if (memberMode() !== "members") return { status: 503 } as const;
    const sql = database();
    const [row] = await sql`SELECT driver_web.member_stats(${digest}, ${consentVersion}) AS report`;
    return readStats(row?.report);
  } catch {
    return { status: 503 } as const;
  }
}

export async function logout(raw?: string) {
  if (!validId(raw)) return;
  const sql = database();
  await sql`SELECT driver_web.end_session(${key(raw)}) AS status`;
}

export async function requestCode(email: string, action: "signup" | "login" | "withdraw") {
  const id = key("account:" + email);
  const handle = token();
  const code = randomInt(10000000, 100000000).toString();
  const sql = database();
  const [row] = await sql`SELECT driver_web.issue(${id}, ${action}, ${key(handle)}, ${key(handle + code)},
    ${await sessionDigest()}, ${consentVersion}) AS status`;
  if (row?.status === 403) return false;
  if (row?.status === 429) return null;
  if (row?.status !== 200) throw Error("Challenge unavailable");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { authorization: "Bearer " + process.env.DRIVER_MEMBER_MAIL_KEY, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.DRIVER_MEMBER_FROM, to: [email],
      subject: "Driver Hub 웹 회원 " + ({signup:"가입", login:"로그인", withdraw:"탈퇴"}[action]) + " 인증",
      text: "인증번호 " + code + "\n10분 안에 요청한 브라우저에 입력해 주세요. 한 번만 사용할 수 있습니다. 직접 요청하지 않았다면 무시하세요." }),
  });
  if (!res.ok || !(await res.json()).id) throw Error("Mail unavailable");
  return handle;
}

export async function verifyCode(handle: string, code: string, withdrawing: boolean) {
  if (!validId(handle) || !/^\d{8}$/.test(code)) return null;
  const raw = token();
  const sql = database();
  const [row] = await sql`SELECT driver_web.verify(${key(handle)}, ${key(handle + code)}, ${withdrawing},
    ${await sessionDigest()}, ${consentVersion}, ${token()}, ${key(raw)}) AS status`;
  if (withdrawing) return row?.status === 204 ? true : null;
  return row?.status === 200 ? raw : null;
}

export type RagMeter = {
  result: "ok" | "low" | "unavailable" | "rejected" | "error" | "cancelled";
  input: number; output: number;
};

// Per account across devices. The database derives the daily actor from a live session.
export async function reserveComposition(topic: string) {
  const digest = await sessionDigest();
  if (!digest) return;
  const sql = database();
  const ticket = token();
  const [row] = await sql`SELECT driver_web.rag_reserve(${digest},${consentVersion},${"v2:"+key("rag:"+topic)},${ticket}) AS status`;
  if (row.status !== 200) return;
  return {
    async hold(balance: string, currency: "USD" | "CNY") {
      const [row] = await sql`SELECT driver_web.rag_finish(${ticket},'hold',0,0,${balance},${currency}) AS status`;
      return row.status;
    },
    async finish(m: RagMeter) {
      const [done] = await sql`SELECT driver_web.rag_finish(${ticket},${m.result},${m.input},${m.output},NULL,NULL) AS status`;
      return done.status === 200;
    },
  };
}
