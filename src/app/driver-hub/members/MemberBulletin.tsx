import "server-only";
import { CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { driverHubReleaseState } from "@/lib/driver-hub-release";

const release = driverHubReleaseState();
const coverage = release.publicVersion === 450 ? release.coverage450 : null;
const panel = "rounded-2xl border border-slate-800 bg-slate-900/50 p-5 md:p-6";
const link = "text-blue-300 underline underline-offset-4";
const mail = `mailto:${release.supportEmail}?subject=${encodeURIComponent("Driver Hub 문의")}`;

const faqs = [
  ["전에 받은 신청 링크로 입금해야 하나요?", "아니요. 예전 유료 신청서나 승인코드 제출 안내가 보여도 무료 이용에 제출이나 입금이 필요하지 않습니다. 앱에서 승인 상태를 새로고침하세요."],
  ["언제까지 무료이며, 이후 자동 결제되나요?", `${release.freeHeadline} 무료 종료일은 정해지지 않았습니다. ${release.freeNotice} 각 플랫폼 자체 이용료는 별도입니다.`],
  ["앱에 이용 기간이나 만료 안내가 보이면 어떻게 하나요?", `${release.renewalNotice} 이전 안내가 남아 있거나 오프라인에서 기한이 지나면 사용이 제한될 수 있습니다. ${release.refreshNotice}`],
  ["기존 유료 이용권과 환불 기준은 바뀌나요?", "기존 이용권의 계약 기간과 환불 기준은 그대로 유지됩니다. 기기에 표시되는 무료 승인 기간이 기존 계약 기간을 변경하지 않습니다. 기존 결제·환불 문의는 지원 이메일로 보내 주세요."],
  ["휴대폰을 바꾸거나 앱을 다시 설치했다면요?", "설치 식별자가 달라질 수 있습니다. 새 기기에서 승인 상태를 새로고침한 뒤 기존 이용 기간이 다르게 보이면 지원 이메일로 문의해 주세요. 중복으로 입금하지 마세요."],
  ["콜을 자동으로 수락하거나 수입을 보장하나요?", `${release.useNotice} 배정이나 수입은 보장하지 않습니다.`],
  [`버전 ${release.submittedVersion}의 새 기능을 지금 쓸 수 있나요?`, release.pending
    ? `아직 Google Play 심사 중입니다. 현재 공개 버전은 ${release.publicVersion}입니다.`
    : `현재 공개 버전은 ${release.publicVersion}입니다. ${release.rolloutNotice}`],
  ["설치하면 QAgent Driver에 가입되나요?", release.participationNotice],
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={id + "-title"} className="scroll-mt-20 border-b border-slate-800 py-10 md:py-14">
    <h2 id={id + "-title"} className="mb-6 text-2xl font-extrabold text-white md:text-3xl">{title}</h2>
    {children}
  </section>;
}

function Notes({ notes }: { notes: string[] }) {
  return <ul className="mt-4 space-y-3">{notes.map(note =>
    <li key={note} className="flex gap-3"><CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-blue-400" aria-hidden="true" />{note}</li>
  )}</ul>;
}

export default function MemberBulletin() {
  return <>
    <Section id="notice" title="최신 운영 공지">
      {coverage && <div className="mb-6">
        <h3 className="text-xl font-bold text-blue-300">버전 {release.publicVersion} · {coverage.headline}</h3>
        <p className="mt-2">{coverage.example}</p>
        <p className="mt-2 text-sm leading-6 text-slate-400">{coverage.limits}</p>
        <a className={link + " mt-3 inline-block"} href="#updates">449에서 달라진 점 보기</a>
      </div>}
      <div className="rounded-2xl border border-blue-500/25 bg-blue-950/20 p-5">
        <p className="font-bold text-white">현재 Google Play 공개 버전 {release.publicVersion} · {release.freeHeadline}</p>
        <p className="mt-2">{release.freeNotice}</p>
        <p className="mt-2">이전 신청서나 입금 안내를 받으셨나요? 앱 무료 이용에는 웹 회원가입·승인코드 제출·입금이 필요 없습니다. {release.refreshNotice}</p>
        <p className="mt-3"><a className={link} href="/driver-hub#support">승인 대기·만료·기기 변경 문의</a></p>
      </div>
      {release.pending && <aside id="preview" aria-labelledby="preview-title" className="scroll-mt-20 mt-5 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5">
        <h3 id="preview-title" className="text-lg font-bold text-amber-200">버전 {release.submittedVersion} · Google Play 심사 중 · 변경사항 미리보기</h3>
        <p className="mt-2 text-amber-100">{release.reviewNotice}</p>
        <Notes notes={release.pendingNotes} />
        {release.submittedVersion === 450 && <>
          <p className="mt-4">{release.returnNotice450}</p>
          <p className="mt-3 text-amber-100">{release.previewSafety450}</p>
          <p className="mt-3">{release.downloadNotice450}</p>
        </>}
      </aside>}
    </Section>

    <Section id="updates" title="버전 이력">
      {release.pending && <p className="mb-4"><a className={link} href="#preview">심사 중인 버전 {release.submittedVersion} 변경사항 보기</a></p>}
      <div className={panel}>
        <h3 className="text-lg font-bold text-white">버전 {release.publicVersion} · 현재 공개</h3>
        {coverage && <div className="mt-4 border-l-2 border-blue-400 pl-4">
          <h4 className="font-bold text-blue-300">449 대비 주요 변경점 · {coverage.headline}</h4>
          <p className="mt-1">{coverage.comparison}</p>
        </div>}
        <Notes notes={release.currentNotes} />
        {release.publicVersion === 450 && <>
          <p className="mt-4">{release.rolloutNotice}</p>
          <p className="mt-3">{release.returnNotice450}</p>
          <p className="mt-3">{release.previewSafety450}</p>
          <p className="mt-3">{release.downloadNotice450}</p>
        </>}
      </div>
      {release.previous.map(({ version, notes }) => <details key={version} className={`mt-4 ${panel}`}>
        <summary className="cursor-pointer font-semibold">버전 {version} · 이전 공개 버전</summary>
        <Notes notes={notes} />
      </details>)}
    </Section>

    <Section id="faq" title="자주 묻는 질문">
      <div className="space-y-3">
        {faqs.map(([question, answer]) => <details key={question} className={panel}>
          <summary className="cursor-pointer font-semibold text-slate-100">{question}</summary>
          <p className="mt-3">{answer}</p>
        </details>)}
      </div>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
        <a href={mail} className={link}>이메일로 문의하기</a>
        <a href="#installation" className={link}>설치 안내로 돌아가기</a>
      </div>
    </Section>
  </>;
}
