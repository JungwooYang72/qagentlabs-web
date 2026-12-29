import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { CheckCircle2, Play, Settings, Smartphone } from "lucide-react";
import { DRIVER_HUB_CAFE_URL } from "@/lib/driver-hub";
import { driverHubReleaseState } from "@/lib/driver-hub-release";

const release = driverHubReleaseState();

const faqs = [
  { question: "무료 이용을 위해 가입이나 신청이 필요한가요?", answer: "필요하지 않습니다. Google Play에서 설치·업데이트하고 앱 안내에 따라 권한과 이용권 상태를 확인해 주세요. 신청서 작성이나 입금도 필요하지 않습니다. 기존 개별 차단 등 기기별 상태는 앱에서 확인해야 합니다." },
  { question: "언제까지 무료이며, 이후 자동 결제되나요?", answer: `한국시간 ${release.freeEndKst}까지 무료입니다. 1월 31일 밤 운행까지 이용할 수 있으며 자동 결제되지 않습니다. 이후 연장 여부와 유료 운영 방식·요금은 확정되면 다시 안내합니다. 각 플랫폼 자체 이용료는 별도입니다.` },
  { question: "QAgent Driver 참여 신청은 설치와 같은 건가요?", answer: "아닙니다. Driver Hub 설치·무료 이용과 QAgent Driver 참여는 별개입니다. 참여는 본인이 선택하는 절차이며, 설치 기록을 참여 신청 명단으로 사용하지 않습니다. 별도 참여 신청은 준비 중입니다." },
  { question: "콜을 자동으로 수락하거나 수입을 보장하나요?", answer: release.publicVersion >= 450 ? "기사님이 마커나 큰 버튼을 직접 누른 뒤 선택한 설정에 따라 같은 콜의 확인·수락이 이어질 수 있습니다. 누르기 전에 콜을 확인해 주세요. 배정이나 수입은 보장하지 않습니다." : "표시된 마커와 큰 오버레이는 기사님이 직접 누릅니다. 콜 선택·확인·수락은 각 화면에서 직접 진행하며 배정이나 수입을 보장하지 않습니다." },
  { question: `버전 ${release.submittedVersion}의 새 기능을 지금 쓸 수 있나요?`, answer: release.pending ? `아직 Google Play 심사 중입니다. 현재 공개 버전은 ${release.publicVersion}이며, 이 페이지의 새 기능 설명은 공개 전 안내입니다. 실제 공개가 확인되면 버전 상태를 갱신합니다.` : `Google Play 공개 버전은 ${release.publicVersion}입니다. Play에서 업데이트한 뒤 앱 안의 버전과 이용권 상태를 확인해 주세요.` },
  { question: "설치·사용법이나 기기 변경은 어디에 문의하나요?", answer: `이 페이지의 설치·설정 안내를 먼저 확인해 주세요. 기기 변경·재설치나 오류는 ${release.supportEmail}로 비공개 문의해 주세요. 개인정보나 기기 승인 코드를 공개 댓글에 남기지 마세요.` },
];

function InstallButton() {
  return <Button size="lg" className="!bg-blue-600 hover:!bg-blue-500 !text-white font-bold min-h-12 h-auto py-3 !px-4 w-full sm:w-auto text-sm sm:text-base" asChild>
    <a href={release.playUrl} target="_blank" rel="noopener noreferrer"><Play className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />Google Play 설치·업데이트</a>
  </Button>;
}

function CafeButton() {
  return <Button size="lg" variant="outline" className="border-slate-600 !text-slate-200 hover:!text-white min-h-12 h-auto py-3 !px-4 w-full sm:w-auto text-sm sm:text-base" asChild>
    <a href={DRIVER_HUB_CAFE_URL} target="_blank" rel="noopener noreferrer">기사 커뮤니티 / 카페</a>
  </Button>;
}

export default function DriverHubPage() {
  return <div lang="ko" className="flex flex-col w-full bg-slate-950 text-slate-100 pb-12 font-sans">
    <section aria-labelledby="driver-hub-title" className="relative overflow-hidden pt-10 pb-12 md:pt-20 md:pb-20 border-b border-slate-900 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
      <div className="container-custom relative max-w-5xl text-center">
        <p className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-950/50 px-4 py-1.5 text-xs text-blue-300 font-semibold mb-5">Google Play 공개 버전 {release.publicVersion}{release.pending ? ` · ${release.submittedVersion} 심사 중` : ""}</p>
        <h1 id="driver-hub-title" className="text-4xl md:text-6xl font-extrabold tracking-tight text-white">QAgent <span className="text-blue-500">Driver Hub</span></h1>
        <p className="text-lg md:text-xl font-bold text-slate-200 mt-4">{release.freeHeadline}</p>
        <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto mt-3 leading-relaxed break-keep">{release.supportedApps.join("·")}를 지원합니다. 기존 이용자와 처음 설치하는 기사님은 앱에서 권한과 이용권 상태를 확인해 주세요.</p>
        <div className="max-w-2xl mx-auto mt-6 rounded-2xl border border-blue-500/25 bg-blue-950/25 p-4 text-sm leading-relaxed">
          <p>무료 이용 종료: <strong className="text-white">{release.freeEndKst} (한국시간)</strong></p>
          <p className="text-slate-300 mt-2">별도 신청서나 입금 없이 이용합니다. 자동 결제되지 않습니다.</p>
          <p className="text-slate-400 text-xs mt-2">각 플랫폼의 자체 이용료는 별도입니다. 연장·유료 운영 여부와 요금은 아직 미정입니다.</p>
        </div>
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3 mt-6 justify-center"><InstallButton /><Button size="lg" variant="outline" className="border-slate-600 !text-slate-200 min-h-12 h-auto" asChild><a href="#installation">이 페이지에서 사용법 보기</a></Button></div>
        <p className="text-xs text-slate-400 mt-4">처음 이용: Google Play 설치 → 권한 설정 → 무료 이용</p>
        <nav aria-label="Driver Hub 페이지 안내" className="flex flex-wrap justify-center gap-x-6 gap-y-3 mt-6 text-sm text-blue-300"><a href="#notice" className="hover:underline">최신 공지</a><a href="#features" className="hover:underline">현재 기능</a><a href="#updates" className="hover:underline">버전 이력</a><a href="#installation" className="hover:underline">설치·설정</a><a href="#support" className="hover:underline">문의</a><a href="#participation" className="hover:underline">참여 안내</a><a href="#faq" className="hover:underline">FAQ</a></nav>
      </div>
    </section>
    <section id="notice" aria-labelledby="notice-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><h2 id="notice-title" className="text-2xl md:text-3xl font-extrabold text-white">최신 운영 공지</h2><div className="mt-6 rounded-2xl border border-blue-500/25 bg-blue-950/20 p-5 md:p-7 space-y-3 text-sm leading-relaxed"><p className="text-white font-semibold">현재 Google Play 공개 버전: {release.publicVersion}</p><p>{release.freeHeadline} 무료 이용은 {release.freeEndKst}(한국시간)에 종료되며 자동 결제되지 않습니다.</p><p>설치·무료 이용에 가입·신청서·입금은 필요하지 않습니다. 각 플랫폼 자체 이용료는 별도입니다.</p>{release.pending && <p className="text-amber-200">{release.reviewNotice}</p>}</div></div></section>
    <section id="features" aria-labelledby="features-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto">
      <h2 id="features-title" className="text-2xl md:text-3xl font-extrabold text-white mb-8">현재 공개 버전의 기능과 사용 방식</h2>
      <div className="grid md:grid-cols-3 gap-5">{[
        { icon: CheckCircle2, title: "콜 정보 분석·조건 표시", text: "카카오T·티맵·콜마너의 콜 정보를 분석하고 설정한 조건에 맞는 콜을 표시합니다." },
        { icon: Smartphone, title: "마커·큰 오버레이", text: "기사님이 직접 눌러 각 화면의 콜 선택·확인·수락 단계를 진행합니다." },
        { icon: Settings, title: "판정 상태 확인", text: "앱의 최근 판정 상태에서 콜 화면의 정보 인식과 표시 상태를 확인할 수 있습니다." },
      ].map(({ icon: Icon, title, text }) => <Card key={title} className="bg-slate-900/40 border-slate-800 rounded-2xl"><CardHeader><Icon className="h-6 w-6 text-blue-400 mb-3" aria-hidden="true" /><CardTitle className="text-lg text-white">{title}</CardTitle></CardHeader><CardContent><p className="text-sm text-slate-400 leading-relaxed break-keep">{text}</p></CardContent></Card>)}</div>
      <p className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 md:p-6 text-sm leading-relaxed text-slate-300 break-keep">{release.publicVersion >= 450 ? "공개된 450의 선택 기능을 켜면 마커·큰 버튼을 한 번 누른 뒤 같은 콜의 확인과 수락이 이어질 수 있습니다. 누르기 전에 콜을 확인해 주세요." : release.supportedVersionNotice} 실제 배정이나 수입을 보장하지 않습니다.</p>
    </div></section>
    <section id="updates" aria-labelledby="updates-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><p className="text-blue-400 text-sm font-semibold mb-3">공개 버전과 변경 이력</p><h2 id="updates-title" className="text-2xl md:text-3xl font-extrabold text-white">버전 {release.publicVersion} · 현재 공개</h2><ul className="grid sm:grid-cols-2 gap-4 mt-8">{release.currentNotes.map(text => <li key={text} className="flex gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-5 text-sm leading-relaxed"><CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" /><span>{text}</span></li>)}</ul>{release.publicVersion >= 450 && <p className="mt-6 text-sm text-slate-300">{release.downloadNotice450}</p>}{release.pending && <div className="mt-8 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 md:p-7"><h3 className="text-lg font-bold text-amber-200">버전 {release.submittedVersion} · Google Play 심사 중</h3><p className="text-sm text-amber-100 mt-2">{release.reviewNotice}</p><ul className="mt-4 list-disc pl-5 space-y-2 text-sm text-slate-300">{release.pendingNotes.map(note => <li key={note}>{note}</li>)}</ul><p className="text-sm text-slate-300 mt-4">{release.pendingUseNotice}</p><p className="text-sm text-slate-300 mt-3">{release.downloadNotice450}</p></div>}</div></section>
    <section id="installation" aria-labelledby="installation-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><h2 id="installation-title" className="text-2xl md:text-3xl font-extrabold text-white">처음 이용하는 기사님</h2><p className="text-slate-400 text-sm mt-4 leading-relaxed">무료 이용을 위해 별도 가입·참여 신청·입금은 필요하지 않습니다.</p><ol className="grid md:grid-cols-3 gap-5 mt-8">{[
      { title: "Google Play 설치", text: "휴대폰에서 Driver Hub를 설치하거나 기존 앱을 업데이트합니다." },
      { title: "권한과 조건 설정", text: "앱 안내에 따라 접근성·오버레이 권한을 확인하고 운행할 플랫폼과 판정 조건을 설정합니다." },
      { title: "운행 전 확인", text: `앱을 열어 이용권 상태를 확인합니다. 무료 이용은 ${release.freeEndKst}까지입니다.` },
    ].map((step, i) => <li key={step.title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5"><span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/15 text-blue-300 font-bold mb-4">{i + 1}</span><h3 className="font-bold text-white">{step.title}</h3><p className="text-sm text-slate-400 mt-3 leading-relaxed break-keep">{step.text}</p></li>)}</ol><div className="grid sm:flex gap-3 mt-7"><InstallButton /><CafeButton /></div></div></section>
    <section id="usage" aria-labelledby="usage-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><h2 id="usage-title" className="text-2xl md:text-3xl font-extrabold text-white">설정과 운행 중 사용법</h2><div className="grid md:grid-cols-2 gap-5 mt-8 text-sm leading-relaxed text-slate-300">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5"><h3 className="font-bold text-white mb-3">권한과 플랫폼</h3><p>앱 최초 실행 안내를 읽고 접근성 서비스와 다른 앱 위에 표시 권한을 설정합니다. 운행할 카카오T·티맵·콜마너 플랫폼을 선택합니다. 권한이 꺼져 있으면 앱 안내에 따라 상태를 다시 확인해 주세요.</p></div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5"><h3 className="font-bold text-white mb-3">판정 조건</h3><p>요금, 분당 수익, 픽업 거리와 지역 기준을 설정합니다. 화면에 표시된 색상과 등급은 참고 정보입니다. 도착지 표기가 불완전하면 지역·격자를 확정하지 못할 수 있습니다.</p></div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5"><h3 className="font-bold text-white mb-3">콜 선택과 확인</h3><p>{release.publicVersion >= 450 ? "450의 선택 기능을 켜면 마커·큰 버튼을 한 번 누른 뒤 같은 콜의 확인과 수락이 이어질 수 있습니다." : "표시된 마커·큰 오버레이를 직접 눌러 각 화면의 콜 선택·확인·수락 단계를 진행합니다."} 화면의 주소·요금·픽업 거리를 누르기 전에 확인하고 기사님이 직접 결정해 주세요.</p></div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5"><h3 className="font-bold text-white mb-3">이용권·기기 변경</h3><p>운행 전에 앱의 이용권 상태를 확인해 주세요. 휴대폰 변경이나 재설치 후 문제가 있으면 기기 승인 코드를 공개 댓글에 남기지 말고 아래 지원 이메일로 비공개 문의해 주세요.</p></div>
    </div>{!release.pending && release.publicVersion >= 450 && <p className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm leading-relaxed text-amber-100">{release.pendingUseNotice} ‘집 복귀’의 등급 예외는 등록한 동네에만 적용되며 요금·분당 수익·픽업 거리 조건은 유지됩니다.</p>}</div></section>
    <section id="support" aria-labelledby="support-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><h2 id="support-title" className="text-2xl md:text-3xl font-extrabold text-white">문의·지원</h2><p className="text-sm text-slate-300 mt-4 leading-relaxed">설치·권한·이용권 상태·기기 변경·오류 문의는 <a className="text-blue-300 underline break-all" href={`mailto:${release.supportEmail}?subject=Driver%20Hub%20%EB%AC%B8%EC%9D%98`}>{release.supportEmail}</a>로 비공개 연락해 주세요. 사용 중인 앱 버전, 휴대폰 기종, 발생 상황을 알려주시면 확인에 도움이 됩니다. 고객 정보와 상세 목적지가 드러난 화면은 가리고 보내 주세요.</p><p className="text-sm text-slate-400 mt-3">카페는 이용자 간 소통 채널입니다. 최신 운영 조건과 버전 안내는 이 공식 페이지를 기준으로 확인해 주세요.</p></div></section>
    <section id="participation" aria-labelledby="participation-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><h2 id="participation-title" className="text-2xl md:text-3xl font-extrabold text-white">QAgent Driver 참여 안내</h2><p className="text-slate-300 text-sm leading-relaxed mt-4">Driver Hub 무료 이용과 QAgent Driver 참여는 별개의 선택입니다. 설치 기록을 참여 신청이나 회원 명단으로 사용하지 않습니다.</p><p className="text-slate-400 text-sm mt-3">참여 신청 절차는 준비 중입니다. 접수 방법과 개인정보 수집·동의 범위가 정해지면 이 페이지에서 안내하겠습니다.</p><p className="text-slate-400 text-sm mt-3">현재 이 페이지에 광고는 없습니다. 향후 기사 혜택·제휴 정보를 게시할 경우 광고 여부를 표시하고 설치·참여 안내와 구분하겠습니다.</p></div></section>
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 section-padding container-custom"><div className="max-w-5xl mx-auto"><h2 id="faq-title" className="text-2xl md:text-3xl font-extrabold text-white mb-8">자주 묻는 질문</h2><div className="space-y-3">{faqs.map(faq => <details key={faq.question} className="rounded-xl border border-slate-800 bg-slate-900/40 p-5"><summary className="cursor-pointer text-sm font-semibold text-slate-200 leading-relaxed">{faq.question}</summary><p className="text-sm text-slate-400 mt-4 leading-relaxed break-keep">{faq.answer}</p></details>)}</div></div></section>
  </div>;
}
