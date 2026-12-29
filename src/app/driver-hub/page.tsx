import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { CheckCircle2, Play, Settings, Smartphone } from "lucide-react";
import { DRIVER_HUB_CAFE_URL, DRIVER_HUB_PLAY_URL } from "@/lib/driver-hub";

const improvements = [
  "콜 판정과 화면 반응 속도 개선",
  "콜 선택·확인·수락 연결 보완",
  "확인·수락 버튼 선택 정확도 개선",
  "종료된 콜의 마커·오버레이 표시 정리 보완",
];

const faqs = [
  { question: "무료 이용을 위해 가입이나 신청이 필요한가요?", answer: "필요하지 않습니다. 기존 이용자와 처음 설치하는 기사님 모두 Google Play에서 설치·업데이트하고 앱 안내에 따라 권한을 설정해 이용할 수 있습니다. 신청서 작성이나 입금도 필요하지 않습니다." },
  { question: "언제까지 무료이며, 이후 자동 결제되나요?", answer: "한국시간 2027년 2월 1일 낮 12시까지 무료입니다. 1월 31일 밤 운행까지 이용할 수 있으며 자동 결제되지 않습니다. 이후 연장 여부와 유료 운영 방식·요금은 확정되면 다시 안내합니다. 각 플랫폼 자체 이용료는 별도입니다." },
  { question: "QAgent Driver 참여 신청은 설치와 같은 건가요?", answer: "아닙니다. Driver Hub 설치·무료 이용과 QAgent Driver 참여는 별개입니다. 참여는 본인이 선택하는 절차이며, 설치 기록을 참여 신청 명단으로 사용하지 않습니다. 별도 참여 신청은 준비 중입니다." },
  { question: "콜을 자동으로 수락하거나 수입을 보장하나요?", answer: "표시된 마커와 큰 오버레이는 기사님이 직접 누릅니다. 콜 선택·확인·수락은 각 화면에서 직접 진행하며 배정이나 수입을 보장하지 않습니다." },
  { question: "설치·사용법이나 기기 변경은 어디에 문의하나요?", answer: "설치·사용법은 공식 카페에서 확인해 주세요. 기기 변경이나 재설치 문제는 앱의 공식 지원 연락처로 비공개 문의해 주세요. 개인정보나 기기 승인 코드를 공개 댓글에 남기지 마세요." },
];

function InstallButton() {
  return <Button size="lg" className="!bg-blue-600 hover:!bg-blue-500 !text-white font-bold min-h-12 h-auto py-3 !px-4 w-full sm:w-auto text-sm sm:text-base" asChild>
    <a href={DRIVER_HUB_PLAY_URL} target="_blank" rel="noopener noreferrer"><Play className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />Google Play 설치·업데이트</a>
  </Button>;
}

function CafeButton() {
  return <Button size="lg" variant="outline" className="border-slate-600 !text-slate-200 hover:!text-white min-h-12 h-auto py-3 !px-4 w-full sm:w-auto text-sm sm:text-base" asChild>
    <a href={DRIVER_HUB_CAFE_URL} target="_blank" rel="noopener noreferrer">설치·사용법 / 카페</a>
  </Button>;
}

export default function DriverHubPage() {
  return <div lang="ko" className="flex flex-col w-full bg-slate-950 text-slate-100 pb-12 font-sans">
    <section aria-labelledby="driver-hub-title" className="relative overflow-hidden pt-10 pb-12 md:pt-20 md:pb-20 border-b border-slate-900 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
      <div className="container-custom relative max-w-5xl text-center">
        <p className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-950/50 px-4 py-1.5 text-xs text-blue-300 font-semibold mb-5">Google Play 공개 버전 449</p>
        <h1 id="driver-hub-title" className="text-4xl md:text-6xl font-extrabold tracking-tight text-white">QAgent <span className="text-blue-500">Driver Hub</span></h1>
        <p className="text-lg md:text-xl font-bold text-slate-200 mt-4">대리기사님, 1월 31일 밤 운행까지 무료로 이용하세요.</p>
        <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto mt-3 leading-relaxed break-keep">기존 이용자와 처음 설치하는 기사님 모두 카카오T·티맵·콜마너를 이용할 수 있습니다.</p>
        <div className="max-w-2xl mx-auto mt-6 rounded-2xl border border-blue-500/25 bg-blue-950/25 p-4 text-sm leading-relaxed">
          <p>무료 이용 종료: <strong className="text-white">2027년 2월 1일 낮 12시 (한국시간)</strong></p>
          <p className="text-slate-300 mt-2">별도 신청서나 입금 없이 이용합니다. 자동 결제되지 않습니다.</p>
          <p className="text-slate-400 text-xs mt-2">각 플랫폼의 자체 이용료는 별도입니다. 연장·유료 운영 여부와 요금은 아직 미정입니다.</p>
        </div>
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3 mt-6 justify-center"><InstallButton /><CafeButton /></div>
        <p className="text-xs text-slate-400 mt-4">처음 이용: Google Play 설치 → 권한 설정 → 무료 이용</p>
        <nav aria-label="Driver Hub 페이지 안내" className="flex flex-wrap justify-center gap-x-6 gap-y-3 mt-6 text-sm text-blue-300"><a href="#features" className="hover:underline">현재 기능</a><a href="#updates" className="hover:underline">449 개선사항</a><a href="#installation" className="hover:underline">설치 안내</a><a href="#participation" className="hover:underline">참여 안내</a><a href="#faq" className="hover:underline">자주 묻는 질문</a></nav>
      </div>
    </section>
    <section id="features" aria-labelledby="features-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto">
      <h2 id="features-title" className="text-2xl md:text-3xl font-extrabold text-white mb-8">현재 공개 버전의 기능과 사용 방식</h2>
      <div className="grid md:grid-cols-3 gap-5">{[
        { icon: CheckCircle2, title: "콜 정보 분석·조건 표시", text: "카카오T·티맵·콜마너의 콜 정보를 분석하고 설정한 조건에 맞는 콜을 표시합니다." },
        { icon: Smartphone, title: "마커·큰 오버레이", text: "기사님이 직접 눌러 각 화면의 콜 선택·확인·수락 단계를 진행합니다." },
        { icon: Settings, title: "판정 상태 확인", text: "앱의 최근 판정 상태에서 콜 화면의 정보 인식과 표시 상태를 확인할 수 있습니다." },
      ].map(({ icon: Icon, title, text }) => <Card key={title} className="bg-slate-900/40 border-slate-800 rounded-2xl"><CardHeader><Icon className="h-6 w-6 text-blue-400 mb-3" aria-hidden="true" /><CardTitle className="text-lg text-white">{title}</CardTitle></CardHeader><CardContent><p className="text-sm text-slate-400 leading-relaxed break-keep">{text}</p></CardContent></Card>)}</div>
      <p className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 md:p-6 text-sm leading-relaxed text-slate-300 break-keep">최종 콜 선택과 수락은 기사님이 직접 결정하고 진행합니다. 실제 배정이나 수입을 보장하지 않습니다.</p>
    </div></section>
    <section id="updates" aria-labelledby="updates-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><p className="text-blue-400 text-sm font-semibold mb-3">Google Play 공개 버전 449</p><h2 id="updates-title" className="text-2xl md:text-3xl font-extrabold text-white">449 개선사항</h2><ul className="grid sm:grid-cols-2 gap-4 mt-8">{improvements.map(text => <li key={text} className="flex gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-5 text-sm leading-relaxed"><CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" /><span>{text}</span></li>)}</ul></div></section>
    <section id="installation" aria-labelledby="installation-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><h2 id="installation-title" className="text-2xl md:text-3xl font-extrabold text-white">처음 이용하는 기사님</h2><p className="text-slate-400 text-sm mt-4 leading-relaxed">무료 이용을 위해 별도 가입·참여 신청·입금은 필요하지 않습니다.</p><ol className="grid md:grid-cols-3 gap-5 mt-8">{[
      { title: "Google Play 설치", text: "휴대폰에서 Driver Hub를 설치하거나 기존 앱을 업데이트합니다." },
      { title: "권한과 조건 설정", text: "앱 안내에 따라 접근성·오버레이 권한을 확인하고 운행할 플랫폼과 판정 조건을 설정합니다." },
      { title: "운행 전 확인", text: "앱을 열어 이용권 상태를 확인합니다. 무료 이용은 2027년 2월 1일 낮 12시까지입니다." },
    ].map((step, i) => <li key={step.title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5"><span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/15 text-blue-300 font-bold mb-4">{i + 1}</span><h3 className="font-bold text-white">{step.title}</h3><p className="text-sm text-slate-400 mt-3 leading-relaxed break-keep">{step.text}</p></li>)}</ol><div className="grid sm:flex gap-3 mt-7"><InstallButton /><CafeButton /></div></div></section>
    <section id="participation" aria-labelledby="participation-title" className="scroll-mt-24 section-padding container-custom border-b border-slate-900"><div className="max-w-5xl mx-auto"><h2 id="participation-title" className="text-2xl md:text-3xl font-extrabold text-white">QAgent Driver 참여 안내</h2><p className="text-slate-300 text-sm leading-relaxed mt-4">Driver Hub 무료 이용과 QAgent Driver 참여는 별개의 선택입니다. 설치 기록을 참여 신청이나 회원 명단으로 사용하지 않습니다.</p><p className="text-slate-400 text-sm mt-3">참여 신청 절차는 준비 중입니다. 접수 방법과 개인정보 수집·동의 범위가 정해지면 이 페이지에서 안내하겠습니다.</p></div></section>
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 section-padding container-custom"><div className="max-w-5xl mx-auto"><h2 id="faq-title" className="text-2xl md:text-3xl font-extrabold text-white mb-8">자주 묻는 질문</h2><div className="space-y-3">{faqs.map(faq => <details key={faq.question} className="rounded-xl border border-slate-800 bg-slate-900/40 p-5"><summary className="cursor-pointer text-sm font-semibold text-slate-200 leading-relaxed">{faq.question}</summary><p className="text-sm text-slate-400 mt-4 leading-relaxed break-keep">{faq.answer}</p></details>)}</div></div></section>
  </div>;
}
