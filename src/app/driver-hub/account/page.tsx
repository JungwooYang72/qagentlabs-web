import { consentVersion, memberAccess, memberReady } from "@/lib/driver-members";
import { driverHubReleaseState } from "@/lib/driver-hub-release";
import AccountForm from "./AccountForm";
export const dynamic = "force-dynamic";
export const metadata = { title: "Driver Hub 웹 회원", robots: { index: false } };

export default async function Account({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;
  const signup = mode === "signup";
  const signedIn = await memberAccess() === 200;
  return <div className="bg-slate-950 text-slate-200 px-5 py-14 min-h-[70vh]">
    <div className="mx-auto max-w-lg space-y-5 leading-7">
      <a className="text-blue-300" href="/driver-hub">← Driver Hub · Google Play 공개 버전 {driverHubReleaseState().publicVersion} 다운로드</a>
      <h1 className="text-3xl text-white font-bold">{signedIn ? "웹 회원 계정" : signup ? "웹 회원가입" : "웹 회원 로그인"}</h1>
      <p>Google Play에서 앱을 설치하고 사용하는 데 웹 회원가입은 필요 없습니다. 웹 회원 자격은 앱 이용권, 기사 모집과 별개입니다.</p>
      {!memberReady() ? <p>회원 인증을 준비 중입니다. 잠시 후 다시 이용해 주세요.</p> : signedIn ?
        <><a className="underline" href="/driver-hub/members">회원 자료 보기</a><AccountForm action="logout" />
        <details><summary className="cursor-pointer underline">웹 회원 탈퇴</summary>
          <p>가입 이메일을 다시 인증하면 탈퇴가 완료됩니다.</p>
          <AccountForm action="withdraw" />
        </details></> :
        <>
          <p>{signup ? "약관에 동의하고 이메일 인증을 마치면 신규 회원 가입이 자동 승인됩니다." : "가입한 이메일로 본인 확인 후 로그인하세요."}</p>
          {signup && <p>회원 확인과 중복 가입 방지를 위해 이메일을 인증 발송에 사용합니다. 회원 저장소에는 이메일을 변환한 식별값과 인증·동의·회원 상태를 저장합니다. 동의하지 않으면 가입할 수 없습니다.
            {" "}<a className="underline" href="/privacy#driver-web">개인정보 안내</a> · <a className="underline" href="/terms">이용약관</a></p>}
          <AccountForm statsLogin={mode === "stats"} key={signup ? "signup" : "login"} action={signup ? "signup" : "login"} consent={consentVersion} />
          <a className="text-blue-300 underline" href={signup ? "/driver-hub/account" : "/driver-hub/account?mode=signup"}>{signup ? "기존 회원 로그인" : "처음이라면 회원가입"}</a>
        </>}
      <p><a className="underline" href="/driver-hub#support">가입·탈퇴 및 이용 문의</a></p>
    </div>
  </div>;
}
