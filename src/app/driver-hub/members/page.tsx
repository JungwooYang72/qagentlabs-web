import { driverHubReleaseState } from "@/lib/driver-hub-release";
import MemberSearch from "./MemberSearch";
import { driverTopics } from "@/lib/driver-answers";
import { redirect } from "next/navigation";
import { memberAccess } from "@/lib/driver-members";
import MemberBulletin from "./MemberBulletin";
import Guide from "../Guide";
import AccountForm from "../account/AccountForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Driver Hub 회원 자료", robots: { index: false } };

export default async function Members() {
  const access = await memberAccess();
  if (access === 401) redirect("/driver-hub/account");
  return <div className="bg-slate-950 text-slate-200 break-keep [overflow-wrap:anywhere] leading-7 px-5 py-10">
    <div className="mx-auto max-w-5xl">
      <a href="/driver-hub" className="text-blue-300">← Driver Hub 소개와 다운로드</a>
      <h1 className="mt-6 text-3xl font-bold text-white">회원 자료</h1>
      {access === 200 ? <>
        <nav aria-label="회원 자료 바로가기" className="my-6 flex flex-wrap gap-x-5 gap-y-3 text-blue-300">
          <a href="#installation">설치 안내</a><a href="#usage">기능별 사용법</a>
          <a href="#notice">운영 공지</a><a href="#updates">버전 이력</a><a href="#faq">FAQ</a>
          <a href="#driver-info">대리기사 정보·챗봇</a><a href="/driver-hub#support">문의</a>
        </nav>
        <p className="mb-4">Google Play 공개 버전 {driverHubReleaseState().publicVersion} 기준입니다. {driverHubReleaseState().rolloutNotice} 이전 버전 자료는 각 답변의 적용 범위를 확인하세요.</p>
        <p className="font-semibold text-blue-200">운전 중에는 휴대폰을 조작하지 마세요. 안전한 장소에 정차한 뒤 확인하세요.</p>
        <Guide />
        <MemberBulletin />
        <MemberSearch topics={driverTopics()} />
      </> : <p role="alert">{access === 503 ? "지금 회원 자격을 확인할 수 없습니다." : "회원 승인 또는 유효기간을 확인해 주세요."} <a href="/driver-hub#support" className="underline">문의하기</a></p>}
      <a href="/driver-hub/account" className="underline">계정 관리 및 탈퇴</a>
      <AccountForm action="logout" />
    </div>
  </div>;
}
