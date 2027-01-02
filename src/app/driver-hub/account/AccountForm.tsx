"use client";

import { useState } from "react";

export default function AccountForm({ action, consent, statsLogin }: { statsLogin?: boolean; action: "signup" | "login" | "logout" | "withdraw"; consent?: string }) {
  const [verify, setVerify] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = action === "signup";
  const withdraw = action === "withdraw";
  const exit = action === "logout";
  const input = "block w-full mt-2 rounded-lg border border-slate-500 p-3 bg-slate-950 text-white";
  return <form className="my-5 space-y-4" onSubmit={async event => {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const response = await fetch("/api/driver-hub/account", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form), action: verify ? (withdraw ? "confirm-withdraw" : "verify") : action }),
      });
      const data = await response.json();
      setMessage(data.message);
      if (!response.ok) { setVerify(false); return; }
      if (exit || verify) {
        const destination = action === "login" && statsLogin ? "/driver-hub/admin" : "/driver-hub/members";
        location.replace(exit || withdraw ? "/driver-hub" : destination);
      }
      else setVerify(true);
    } catch { setMessage("연결을 확인하고 다시 시도해 주세요."); }
    finally { setBusy(false); }
  }}>
    {!exit && (verify ? <label className="block">이메일 인증번호
      <input key="code" autoComplete="one-time-code" className={input} required name="code" inputMode="numeric" pattern="[0-9]{8}" maxLength={8} /></label> :
      <><label className="block">이메일 주소<input key="email" className={input} name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      {withdraw && <label className="block"><input type="checkbox" required name="confirm" value="withdraw" /> 웹 회원 정보를 삭제하고 모든 기기에서 회원 자료 접근을 종료합니다. 앱 이용권은 유지됩니다.</label>}
      {signup && <label className="block"><input type="checkbox" name="consent" value={consent} required /> 이용약관과 웹 회원 개인정보 수집·이용 안내를 읽고 동의합니다.</label>}</>)}
    <button disabled={busy} className="rounded-lg bg-blue-600 text-white px-5 py-3 font-semibold disabled:opacity-50">
      {busy ? "처리 중…" : exit ? "로그아웃" : verify ? (withdraw ? "인증 후 웹 회원 탈퇴" : signup ? "인증 후 가입 완료" : "인증 후 로그인") : "이메일 인증번호 받기"}
    </button>
    {verify && <button type="button" className="ml-4 underline" onClick={() => {setVerify(false); setMessage("");}}>다시 받기</button>}
    <p role="status">{message}</p>
  </form>;
}
