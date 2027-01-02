import Link from "next/link";
import { Play } from "lucide-react";
import { driverHubReleaseState } from "@/lib/driver-hub-release";

export const dynamic = "force-dynamic";

const release = driverHubReleaseState();
const coverage = release.publicVersion === 450 ? release.coverage450 : null;
const link = "text-blue-300 underline underline-offset-4";
const action = "inline-flex min-h-12 items-center justify-center rounded-xl px-3 font-semibold sm:px-5";
const mail = `mailto:${release.supportEmail}?subject=${encodeURIComponent("Driver Hub 문의")}`;

export default function DriverHubPage() {
  return <div lang="ko" className="w-full bg-slate-950 pb-12 leading-7 text-slate-300 break-keep [overflow-wrap:anywhere]">
    <header className="border-b border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950">
      <div className="mx-auto max-w-5xl px-5 py-5 text-center md:py-10">
        <p className="text-sm font-semibold text-blue-300">Google Play 공개 버전 {release.publicVersion}</p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white md:text-4xl">
          QAgent Driver Hub {release.publicVersion}
          {coverage && <span className="mt-2 block text-4xl text-blue-400 md:text-6xl">{coverage.headline}</span>}
        </h1>
        {coverage && <p className="mx-auto mt-4 max-w-xl text-balance font-semibold text-blue-100 md:text-xl">{coverage.summary}</p>}
        <p className="mx-auto mt-3 max-w-xl text-balance">{release.supportedApps.join("·")}의 콜 정보를 분석해 요금과 거리 등 조건에 맞는 콜을 표시합니다.</p>
        <div className="mx-auto mt-4 max-w-2xl rounded-2xl border border-blue-500/30 bg-blue-950/30 px-3 py-3 sm:p-5">
          <p className="text-lg font-bold text-white md:text-xl">{release.freeHeadline}</p>
          <p className="mt-1 text-sm leading-5 sm:text-base">웹 가입·입금 없이 설치하고 이용하세요.</p>
          <a className={action + " mt-3 bg-blue-600 text-white hover:bg-blue-500"} href={release.playUrl} target="_blank" rel="noopener noreferrer">
            <Play className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />Google Play 무료 설치·업데이트
          </a>
          <p className="mt-3 text-sm text-blue-200">{release.freeNotice}</p>
          <p className="mt-1 text-sm text-slate-400">각 플랫폼의 자체 이용료는 별도입니다.</p>
        </div>
        <section id="benefits" className="mx-auto mt-5 max-w-xl scroll-mt-20">
          <h2 className="text-xl font-bold text-white md:text-2xl">웹 회원 혜택</h2>
          <p className="mt-2 text-balance leading-6">설치 안내와 기능별 사용법, 운영 공지·버전 이력·FAQ를 확인하고 기사 실무정보와 회원 전용 챗봇을 이용하세요.</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <a href="/driver-hub/account?mode=signup" className={action + " bg-blue-100 text-slate-950 hover:bg-white"}>회원가입</a>
            <a href="/driver-hub/account" className={action + " border border-slate-500 text-white hover:bg-slate-800"}>로그인</a>
            <a href="/driver-hub/members" className={"inline-flex min-h-12 items-center " + link}>회원 자료 열기</a>
          </div>
          <p className="mt-3 text-sm">약관에 동의하고 이메일 인증을 마치면 자동 승인됩니다. 웹 회원 자격과 앱 기기 승인은 별개입니다.</p>
        </section>
      </div>
    </header>
    <div className="mx-auto max-w-3xl px-5">
      <p className="mt-7 font-semibold text-blue-100">운전 중에는 휴대폰을 조작하지 마세요. 안전한 장소에 정차한 뒤 확인하세요.</p>
      {coverage && <p className="mt-2 text-sm leading-6 text-slate-400">{coverage.limits}</p>}
      <section id="support" className="mt-7 scroll-mt-20 border-t border-slate-800 pt-7">
        <h2 className="text-xl font-bold text-white">고객 지원·문의</h2>
        <p className="mt-3">회원가입·탈퇴, 앱 오류, 기존 이용권·환불 및 제휴 문의를 이메일로 보내 주세요. 손님 정보, 주소, 연락처와 기기 승인 코드는 가려 주세요.</p>
        <a className={link + " my-3 inline-block break-all"} href={mail}>{release.supportEmail}</a>
        <nav aria-label="고객 지원" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link className={link} href="/privacy">개인정보 처리와 삭제 요청</Link>
          <Link className={link} href="/refund">기존 결제 취소·환불</Link>
          <Link className={link} href="/terms">이용약관</Link>
        </nav>
      </section>
    </div>
  </div>;
}
