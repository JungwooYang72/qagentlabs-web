import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { ownerStats } from "@/lib/driver-members";
import AccountForm from "../account/AccountForm";
import HistoryGuard from "./HistoryGuard";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Driver Hub 관리",
  robots: { index: false, follow: false, nocache: true },
};

const path = "/driver-hub/admin";
const day = 86_400_000;
const ymd = (value: number) => new Date(value + 9 * 3_600_000).toISOString().slice(0, 10);
const count = (value: number) => value.toLocaleString("ko-KR");

export default async function Admin() {
  const request = await headers();
  const origin = request.get("origin");
  const site = request.get("sec-fetch-site");
  if ((origin && origin !== process.env.DRIVER_MEMBER_ORIGIN) ||
      (site && site !== "same-origin" && site !== "none")) notFound();

  const report = await ownerStats();
  if (report.status === 401) redirect("/driver-hub/account?mode=stats");
  if (report.status === 403) notFound();
  if (report.status !== 200) {
    return <div lang="ko" role="alert" className="mx-auto py-20 px-6">
      지금은 통계를 확인할 수 없습니다. <a className="underline" href={path}>다시 확인</a>
    </div>;
  }
  const s = report.totals;
  const time = new Date(s.asOf + 9 * 3_600_000).toISOString().slice(11, 19);
  const periods = [
    ["현재 회원", s.total, "오너 계정 포함"],
    ["오늘 가입", s.today, "오늘 00시부터"],
    ["최근 7일 가입", s.days7, ymd(s.asOf - 6 * day) + "부터"],
    ["최근 28일 가입", s.days28, ymd(s.asOf - 27 * day) + "부터"],
  ] as const;
  const status = [
    ["활성", s.active, "현재 회원 자료 이용 가능", "bg-emerald-500"],
    ["대기", s.pending, "가입 인증 후 승인 대기", "bg-amber-400"],
    ["정지", s.suspended, "이용 정지", "bg-rose-400"],
    ["만료", s.expired, "회원 유효기간 경과", "bg-slate-400"],
    ["재동의 필요", s.consent, "현재 약관 동의 필요", "bg-indigo-400"],
  ] as const;

  return <div id="owner-report" lang="ko" className="grow bg-slate-50 text-slate-900 px-4 py-7 md:py-12 break-keep">
    <HistoryGuard />
    <div className="mx-auto max-w-5xl">
      <p className="flex items-center gap-2 text-sm font-semibold text-blue-700"><ShieldCheck size={17} />Driver Hub · 오너 전용</p>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">웹 회원 통계</h1>
          <p className="mt-2 text-sm text-slate-600">조회 기준 {ymd(s.asOf)} {time} KST</p>
        </div>
        <a className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white border border-slate-300 px-4 text-sm font-semibold hover:bg-slate-100" href={path}><RefreshCw size={15} />새로고침</a>
      </div>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {periods.map(([label, value, caption], i) => <div key={label} className={"rounded-2xl p-4 md:p-5 border " +
          (i ? "bg-white border-slate-200" : "bg-blue-700 border-blue-700 text-white")}>
          <dt className="text-sm font-semibold">{label}</dt>
          <dd className="mt-3 tabular-nums text-3xl font-bold">{count(value)}<span className="ml-1 text-base">명</span></dd>
          <dd className={"mt-2 text-xs " + (i ? "text-slate-600" : "text-blue-100")}>{caption}</dd>
        </div>)}
      </dl>
      <section className="mt-5 bg-white rounded-2xl border border-slate-200 p-5 md:p-7">
        <h2 className="text-lg font-bold">현재 회원 상태</h2>
        <p className="text-sm text-slate-600 mt-1">활성은 회원 자격을 뜻합니다. 접속이나 앱 사용 횟수는 집계하지 않습니다.</p>
        <dl className="mt-4 divide-y divide-slate-100">
          {status.map(([label, value, caption, color]) => <div key={label} className="py-3 flex items-center justify-between gap-3">
            <dt className="flex items-center gap-3">
              <span className={"h-2.5 w-2.5 shrink-0 rounded-full " + color} />
              <span className="md:flex md:items-center">
                <strong className="block md:w-32">{label}</strong>
                <span className="text-sm text-slate-600">{caption}</span>
              </span>
            </dt>
            <dd className="tabular-nums font-semibold shrink-0">{count(value)}명</dd>
          </div>)}
        </dl>
      </section>
      <section className="mt-6 text-sm leading-6 text-slate-600">
        <h2 className="font-bold text-slate-900">집계 기준</h2>
        <p>이메일 인증을 마친 현재 웹 회원만 셉니다. 기간별 가입은 오늘을 포함한 한국 날짜 기준이며, 탈퇴로 삭제된 계정은 과거 가입 수에서도 빠집니다.</p>
        <p>상태는 만료, 대기·정지, 재동의 필요, 활성 순으로 한 번씩 분류합니다. Google Play 설치·업데이트는 별도 통계입니다.</p>
      </section>
      <AccountForm action="logout" />
    </div>
  </div>;
}
