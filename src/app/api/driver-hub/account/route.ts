import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { challengeCookie, codeSeconds, consentVersion, cookieOptions, logout, memberReady,
  requestCode, sessionCookie, sessionSeconds, verifyCode } from "@/lib/driver-members";

export async function POST(req: Request) {
  const answer = (status: number, message: string) => NextResponse.json({ message }, {
    status, headers: { "Cache-Control": "private, no-store" },
  });
  if (!memberReady()) return answer(503, "웹 회원 인증을 준비 중입니다.");
  if (req.headers.get("origin") !== process.env.DRIVER_MEMBER_ORIGIN ||
      req.headers.get("content-type")?.split(";")[0] !== "application/json") return answer(403, "공식 사이트에서 다시 시도하세요.");
  const bad = () => answer(400, "입력 항목을 확인해 주세요.");
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return bad();
  try {
    const jar = await cookies();
    if (body.action === "logout") {
      await logout(jar.get(sessionCookie)?.value);
      const res = answer(200, "로그아웃했습니다.");
      for (const name of [sessionCookie, challengeCookie]) res.cookies.set(name, "", { ...cookieOptions, maxAge: 0 });
      return res;
    }
    if (body.action === "verify") {
      if (typeof body.code !== "string") return bad();
      const session = await verifyCode(jar.get(challengeCookie)?.value ?? "", body.code);
      const res = session ? answer(200, "인증되었습니다.") :
        answer(403, "인증번호를 다시 받거나 가입·승인 상태를 확인해 주세요.");
      res.cookies.set(challengeCookie, "", { ...cookieOptions, maxAge: 0 });
      if (session) {
        await logout(jar.get(sessionCookie)?.value);
        res.cookies.set(sessionCookie, session, { ...cookieOptions, maxAge: sessionSeconds });
      }
      return res;
    }
    if (body.action !== "signup" && body.action !== "login") return bad();
    if (body.action === "signup" && body.consent !== consentVersion) return bad();
    if (typeof body.email !== "string" || body.email.length > 254) return bad();
    const email = body.email.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]{1,64}@[a-z0-9.-]+\.[a-z]{2,63}$/.test(email)) return bad();
    const handle = await requestCode(email, body.action === "signup");
    if (!handle) return answer(429, "인증 요청이 많습니다. 나중에 다시 시도해 주세요.");
    const res = answer(200, "메일로 받은 인증번호를 10분 안에 한 번 입력하세요.");
    res.cookies.set(challengeCookie, handle, { ...cookieOptions, maxAge: codeSeconds });
    return res;
  } catch { return answer(503, "인증 서비스에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요."); }
}
