import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Play } from "lucide-react";
import { DRIVER_HUB_CAFE_URL } from "@/lib/driver-hub";
import { driverHubReleaseState } from "@/lib/driver-hub-release";

const release = driverHubReleaseState();
const panel = "rounded-2xl border border-slate-800 bg-slate-900/50 p-5 md:p-6";
const link = "text-blue-300 underline underline-offset-4";
const action = "inline-flex items-center justify-center rounded-xl px-5 min-h-12 text-base font-semibold";
const mail = `mailto:${release.supportEmail}?subject=${encodeURIComponent("Driver Hub 문의")}`;

const sections = [
  ["notice", "최신 공지"], ["installation", "설치·권한"], ["usage", "사용법"],
  ["support", "문의·이용권"], ["updates", "버전 이력"], ["participation", "회원·제휴"], ["faq", "FAQ"],
];

const steps = [
  ["설치 또는 업데이트", "Android 휴대폰에서 아래 버튼을 누르고 Google Play의 ‘QAgent Driver Hub’와 개발자 QAgentLabs를 확인하세요. 처음이면 ‘설치’, 기존 사용자라면 ‘업데이트’ 또는 ‘열기’를 누르세요."],
  ["이용권 확인", release.refreshNotice],
  ["접근성 설정", "앱에서 접근성 서비스 사용 안내를 읽고 동의한 뒤 Android 접근성 설정에서 Driver Hub를 켜세요. 지원 앱의 콜 정보를 읽고 기사님이 누른 버튼에 따라 선택과 확인을 진행하는 데 사용합니다."],
  ["다른 앱 위에 표시", "앱으로 돌아와 ‘다른 앱 위에 그리기 허용’을 눌러 Driver Hub의 표시 권한을 확인하세요. 이 권한이 있어야 콜 화면 위에 마커와 큰 버튼이 보입니다. 기기마다 설정 이름은 다를 수 있습니다."],
];

const faqs = [
  ["전에 받은 신청 링크로 입금해야 하나요?", "아니요. 예전 유료 신청서나 승인코드 제출 안내가 보여도 무료 이용에 제출이나 입금이 필요하지 않습니다. 앱에서 승인 상태를 새로고침하세요."],
  ["언제까지 무료이며, 이후 자동 결제되나요?", `${release.freeHeadline} 무료 종료일은 정해지지 않았습니다. ${release.freeNotice} 각 플랫폼 자체 이용료는 별도입니다.`],
  ["앱에 이용 기간이나 만료 안내가 보이면 어떻게 하나요?", `${release.renewalNotice} 이전 안내가 남아 있거나 오프라인에서 기한이 지나면 사용이 제한될 수 있습니다. ${release.refreshNotice}`],
  ["기존 유료 이용권과 환불 기준은 바뀌나요?", "기존 이용권의 계약 기간과 환불 기준은 그대로 유지됩니다. 기기에 표시되는 무료 승인 기간이 기존 계약 기간을 변경하지 않습니다. 기존 결제·환불 문의는 지원 이메일로 보내 주세요."],
  ["휴대폰을 바꾸거나 앱을 다시 설치했다면요?", "설치 식별자가 달라질 수 있습니다. 새 기기에서 승인 상태를 새로고침한 뒤 기존 이용 기간이 다르게 보이면 지원 이메일로 문의해 주세요. 중복으로 입금하지 마세요."],
  ["콜을 자동으로 수락하거나 수입을 보장하나요?", `${release.useNotice} 배정이나 수입은 보장하지 않습니다.`],
  [`버전 ${release.submittedVersion}의 새 기능을 지금 쓸 수 있나요?`, release.pending
    ? `아직 Google Play 심사 중입니다. 현재 공개 버전은 ${release.publicVersion}입니다.`
    : `현재 공개 버전은 ${release.publicVersion}입니다. Google Play에서 업데이트 후 휴대폰 설정의 앱 정보에서 설치 버전을 확인하세요.`],
  ["설치하면 QAgent Driver에 가입되나요?", release.participationNotice],
];

function InstallButton() {
  return <a className={`${action} bg-blue-600 text-white hover:bg-blue-500`} href={release.playUrl} target="_blank" rel="noopener noreferrer">
    <Play className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />Google Play 설치·업데이트 · 공개 버전 {release.publicVersion}
  </a>;
}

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

export default function DriverHubPage() {
  return <div lang="ko" className="w-full bg-slate-950 pb-12 text-base leading-7 text-slate-300 break-keep [overflow-wrap:anywhere]">
    <header className="border-b border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950">
      <div className="mx-auto max-w-5xl px-5 py-10 text-center md:py-16">
        <p className="text-sm font-semibold text-blue-300">Google Play 공개 버전 {release.publicVersion}
          {release.pending && <span className="text-amber-200"> · {release.submittedVersion} 심사 중</span>}
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white md:text-6xl">QAgent <span className="text-blue-400">Driver Hub</span></h1>
        <p className="mx-auto mt-4 max-w-xl">{release.supportedApps.join("·")}의 콜 정보를 분석해 요금과 거리 등 조건에 맞는 콜을 표시합니다.</p>
        <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-blue-500/30 bg-blue-950/30 p-5">
          <p className="text-lg font-bold text-white md:text-xl">{release.freeHeadline}</p>
          <p className="mt-2 font-semibold text-blue-200">{release.freeNotice}</p>
          <p className="mt-2 text-sm">신규·기존 기사님 모두 별도 신청서나 입금 없이 이용합니다.</p>
          <p className="mt-1 text-sm text-slate-400">각 플랫폼의 자체 이용료는 별도입니다.</p>
        </div>
        <div className="mt-6 grid gap-3 sm:flex sm:justify-center">
          <InstallButton />
          <a href="#installation" className={`${action} border border-slate-600 text-white hover:bg-slate-800`}>설치와 사용법 보기</a>
        </div>
        {release.pending && <a className="mt-4 inline-block font-semibold text-amber-200 underline underline-offset-4" href="#preview">버전 {release.submittedVersion} 변경사항 미리보기 · 심사 중</a>}
        <nav aria-label="Driver Hub 페이지 안내" className="mt-6 flex flex-wrap justify-center gap-x-5 text-sm text-blue-300">
          {sections.map(([id, label]) => <a className="py-2.5 hover:underline" key={id} href={"#" + id}>{label}</a>)}
        </nav>
      </div>
    </header>

    <div className="mx-auto max-w-5xl px-5 md:px-8">
      <Section id="notice" title="최신 운영 공지">
        <div className="rounded-2xl border border-blue-500/25 bg-blue-950/20 p-5">
          <p className="font-bold text-white">현재 Google Play 공개 버전 {release.publicVersion} · {release.freeHeadline}</p>
          <p className="mt-2">{release.freeNotice}</p>
          <p className="mt-2">이전 신청서나 입금 안내를 받으셨나요? 무료 이용에는 가입·승인코드 제출·입금이 필요 없습니다. {release.refreshNotice}</p>
          <p className="mt-3"><a className={link} href="#support">승인 대기·만료·기기 변경 문의</a></p>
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

      <Section id="installation" title="처음 설치할 때와 업데이트할 때">
        <p className="mb-5">지금 Google Play에서 설치할 수 있는 공개 버전은 {release.publicVersion}입니다. 운행 전에 네트워크와 저장공간을 확인하세요. {release.publicVersion === 450 && release.downloadNotice450}</p>
        <ol className="grid gap-4 md:grid-cols-2">
          {steps.map(([title, text], i) => <li key={title} className={panel}>
            <h3 className="mb-2 font-bold text-white"><span className="mr-3 text-blue-300">0{i + 1}</span>{title}</h3>
            <p>{text}</p>
          </li>)}
        </ol>
        <div className="mt-6 grid gap-3 sm:flex"><InstallButton /><a className={`${action} text-blue-300`} href="#usage">플랫폼과 표시 설정 ↓</a></div>
      </Section>

      <div id="features" className="scroll-mt-20">
        <Section id="usage" title={`버전 ${release.publicVersion} 사용법`}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={panel}>
              <h3 className="mb-2 font-bold text-white">설정 → 플랫폼 선택</h3>
              <p>카카오·티맵·콜마너 중 운행할 플랫폼을 선택합니다. ‘불빛 표시 설정’에서 크기와 밝기를 조절하고 ‘복귀 지역 설정’에서 원하는 지역을 확인하세요.</p>
            </div>
            <div className={panel}>
              <h3 className="mb-2 font-bold text-white">요금과 거리 확인</h3>
              <p>지원 앱에서 콜을 열고 요금, 예상 시간, 분당 수익과 픽업 거리를 살펴보세요. 표시 색상과 등급은 참고용입니다. 도착지가 불완전하면 지역이나 격자를 확정하지 못할 수 있습니다.</p>
            </div>
            <div className={panel}>
              <h3 className="mb-2 font-bold text-white">콜 선택과 수락</h3>
              <p>{release.useNotice} 실제 배정이나 수입은 보장하지 않습니다.</p>
            </div>
            <div className={panel}>
              <h3 className="mb-2 font-bold text-white">마커가 보이지 않으면</h3>
              <p>안전한 곳에 정차한 뒤 승인 상태와 플랫폼 선택, 접근성 서비스, 다른 앱 위에 표시 권한을 확인하세요. ‘사용자 종료 상태’라면 ‘실행 재개’를 누르세요. 조건에 맞지 않는 콜은 표시되지 않을 수 있습니다.</p>
            </div>
          </div>
          {release.publicVersion >= 450 && <p className="mt-5">{release.returnNotice450}</p>}
        </Section>
      </div>

      <Section id="support" title="이용권과 기존 고객 지원">
        <p>{release.renewalNotice} 오프라인에서 기한이 지나면 이용이 제한될 수 있습니다. 운행 전에 확인해 주세요.</p>
        <p className="mt-4">{release.refreshNotice} ‘승인 대기 중’이나 만료가 계속되거나 기기 변경 후 기존 이용권이 보이지 않으면 이메일로 문의해 주세요. 개별 이용 제한은 무료 제공 중에도 유지됩니다.</p>
        <p className="mt-4">앱 버전, 휴대폰 기종과 증상을 알려 주세요. 화면 첨부는 선택입니다. 손님 정보, 주소, 연락처와 기기 승인 코드는 가려 주세요. 카페 댓글에는 개인정보를 남기지 마세요.</p>
        <p className="my-4"><a className={`${link} break-all`} href={mail}>{release.supportEmail}</a></p>
        <nav aria-label="기존 고객 안내" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link className={link} href="/privacy">개인정보 처리와 삭제 요청</Link>
          <Link className={link} href="/refund">기존 결제 취소·환불</Link>
          <Link className={link} href="/terms">이용약관</Link>
        </nav>
      </Section>

      <Section id="updates" title="버전 이력">
        {release.pending && <p className="mb-4"><a className={link} href="#preview">심사 중인 버전 {release.submittedVersion} 변경사항 보기</a></p>}
        <div className={panel}>
          <h3 className="text-lg font-bold text-white">버전 {release.publicVersion} · 현재 공개</h3>
          <Notes notes={release.currentNotes} />
          {release.publicVersion === 450 && <p className="mt-4">{release.downloadNotice450}</p>}
        </div>
        {release.previous.map(({ version, notes }) => <details key={version} className={`mt-4 ${panel}`}>
          <summary className="cursor-pointer font-semibold">버전 {version} · 이전 공개 버전</summary>
          <Notes notes={notes} />
        </details>)}
      </Section>

      <Section id="participation" title="회원·QAgent Driver 참여와 제휴 문의">
        <p>{release.participationNotice} 설치 기록을 회원이나 참여 신청 명단으로 사용하지 않습니다. 신청 방법과 개인정보 수집·동의 범위가 정해지면 이 페이지에서 안내하겠습니다.</p>
        <p className="mt-3">회원 가입 없이 설치와 이용이 가능합니다. 광고·제휴 문의는 <a href={mail} className={link}>공식 지원 이메일</a>로 보내 주세요.</p>
        <p className="mt-3">설치·사용법, 변경사항과 문의 방법은 이 페이지에서 확인하세요. <a className={link} href={DRIVER_HUB_CAFE_URL} target="_blank" rel="noopener noreferrer">네이버 카페</a>에는 배포 공지만 공유합니다.</p>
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
    </div>
  </div>;
}
