import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";
import { callbackAvailable } from "@/lib/machinecare-callback-store";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { Monitor, ClipboardCheck, BriefcaseBusiness, FolderSync, Workflow, Phone, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ChatLauncher } from "@/components/features/AIChatbot";
import { MACHINECARE_FREE } from "@/lib/machinecare-free";
import { MACHINECARE_PC_INQUIRY } from "@/lib/machinecare-guides";
import { MACHINECARE_BASE_HOURS, MACHINECARE_INQUIRIES, MACHINECARE_CONTACT, MACHINECARE_VISIT_AREAS } from "@/lib/machinecare";

export const metadata: Metadata = {
  title: "구리·남양주 등 출장 컴퓨터 점검·수리 | QAgent MachineCare",
  description: "Windows 11 x64용 MachineCare로 무료 PC 자가점검과 결과 확인을 할 수 있습니다. 구리·남양주 등 경기 9개 시와 서울 동부 4개 구의 출장 컴퓨터 점검·수리 상담과 비용 안내를 확인하세요.",
  alternates: { canonical: "https://www.qagentlabs.com/machinecare" },
};

const features = [
  { icon: Monitor, title: "고객 PC에서 점검", status: "서비스 운영 중", text: "자체 개발한 MachineCare 점검 프로그램의 12개 항목을 기준으로 고객 Windows PC의 상태를 확인하고 기록합니다. 기사가 증상과 점검 결과를 함께 검토해 필요한 조치와 비용을 설명합니다." },
  { icon: ClipboardCheck, title: "점검 결과 설명과 조치 상담", status: "서비스 운영 중", text: "점검에서 확인한 내용과 추가 확인이 필요한 부분을 설명하고, 필요한 조치와 비용을 안내합니다. 작업은 고객 동의를 확인한 뒤 진행합니다." },
  { icon: BriefcaseBusiness, title: "기업 PC 관리 상담", status: "상담 후 범위 확인", text: "업무용 PC의 반복 장애와 관리 목적을 확인합니다. 필요한 장비 수·점검 범위·일정·비용을 사전에 상담합니다." },
  { icon: Workflow, title: "자동화 시스템 무료 설치 혜택", status: "조립 PC 완제품 구매 고객 대상", text: "QAgentLabs는 자체 업무용 PC에서 자동화 시스템을 구축해 사용하고 있습니다. 조립 PC 완제품 구매 시 기본 설치비 무료 혜택을 상담해 드립니다. PC 사양과 필요한 업무를 확인한 뒤, 혜택 적용 여부와 설치 범위를 구매 전에 안내합니다.", phoneInquiry: true },
];
const plannedServices = [
  { icon: FolderSync, title: "AI PC 기종별 점검", status: "기종별 검증 대기", text: "AI PC의 호환성 확인, 초기 설정, AI 기능 동작 점검을 준비합니다. 실제 기기에서 검증한 뒤 지원 기종과 범위를 안내합니다." },
];
const faq = [
  ["누구를 위한 서비스인가요?", "PC 점검·수리 상담이 필요한 개인 고객과 기업 PC 관리 담당자를 위한 서비스입니다."],
  ["무료 자가점검은 어느 PC에서 할 수 있나요?", "무료 고객판을 실행한 Windows 11 x64 PC를 점검합니다. 점검이 끝나면 같은 프로그램에서 결과를 확인할 수 있습니다."],
  ["출장 PC 점검은 어떻게 진행하나요?", "기사가 자체 개발한 MachineCare 점검 프로그램의 12개 항목을 기준으로 고객 Windows PC를 확인하고, 결과를 기록해 필요한 조치를 설명합니다."],
  ["지금 방문 점검을 신청할 수 있나요?", "네. 출장 PC 점검·수리 서비스를 운영하고 있습니다. 증상과 지역을 알려주시면 상세 주소·기사 일정·작업 범위·비용을 확인한 뒤 방문을 확정합니다."],
  ["기업 PC 관리는 어떻게 문의하나요?", "기업 PC 관리 문의에서 장비 수와 관리 목적, 지역을 알려주세요. 점검 범위·일정·비용은 사전에 상담합니다."],
  ["데이터 복구처럼 오래 걸리는 작업은 어떻게 하나요?", "현장 상태 확인 → 고객 동의 후 본사 입고 → 별도 확인·견적 → 작업·결과 확인·반환 순서로 안내합니다. 복구 성공·요금·완료 시각은 확정 전에 보장하지 않습니다. MachineCare가 접수부터 진행 상황 안내·결과 확인·반환까지 관리합니다. 작업 범위와 비용은 사전에 설명하고 고객 동의를 확인합니다."],
  ["AI PC도 지원하나요?", "호환성 확인·초기 설정·AI 기능 동작 점검을 준비하고 있습니다. 지원 완료로 공개한 기종·범위는 아직 없으며 실제 기기 검증 후 안내합니다. AI PC 기능 점검과 AI 보고서 해석은 별개입니다."],
];
const serviceStructuredData = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://www.qagentlabs.com/machinecare#service",
  name: "QAgent MachineCare 출장 PC 점검·수리",
  serviceType: "출장 컴퓨터 점검·수리 및 기업 PC 관리 상담",
  description: "자체 개발한 MachineCare 프로그램의 12개 항목을 기준으로 개인·기업 고객의 Windows PC를 점검하고 결과를 기록해 필요한 조치·비용을 설명합니다. 상담 후 방문 일정을 확정하고 고객 동의 후 작업합니다.",
  url: "https://www.qagentlabs.com/machinecare",
  provider: {
    "@type": "Organization",
    "@id": "https://www.qagentlabs.com/#organization",
    name: COMPANY.brand,
    legalName: COMPANY.legalName,
    url: "https://www.qagentlabs.com",
    telephone: COMPANY.phone,
    email: COMPANY.email,
    address: { "@type": "PostalAddress", addressCountry: "KR", addressRegion: "경기도", addressLocality: "구리시", streetAddress: "갈매중앙로 190, D동 4층 17호(갈매동, 휴밸나인 지식산업센터)" },
  },
  areaServed: [
    ...MACHINECARE_VISIT_AREAS.gyeonggi.map(name => ({ "@type": "AdministrativeArea", name: `경기도 ${name}` })),
    ...MACHINECARE_VISIT_AREAS.seoul.map(name => ({ "@type": "AdministrativeArea", name: `서울특별시 ${name}` })),
  ],
  availableChannel: { "@type": "ServiceChannel", serviceUrl: "https://www.qagentlabs.com/contact?service=machinecare&inquiry=pc" },
};

function getInspectionVideoUrl() {
  const value = process.env.MACHINECARE_INSPECTION_VIDEO_URL?.trim();
  if (!value || !URL.canParse(value)) return;

  const url = new URL(value);
  if (url.protocol === "https:" && !url.username && !url.password) return url.href;
}

export default async function MachineCarePage() {
  const acceptingCallbacks = await callbackAvailable();
  const inspectionVideoUrl = getInspectionVideoUrl();
  return <div lang="ko" className="w-full pb-20">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceStructuredData).replace(/</g, "\\u003c") }} />
    <section className="border-b border-border bg-muted/30 py-14 md:py-24">
      <div className="container-custom max-w-5xl">
        <p className="inline-flex rounded-full bg-accent/10 px-4 py-2 text-xs font-semibold text-accent mb-6">출장 PC 점검·수리 서비스 운영 중</p>
        <p className="mb-3 text-sm font-semibold text-muted-foreground">QAgent MachineCare</p>
        <h1 className="max-w-4xl text-3xl md:text-5xl font-bold leading-tight tracking-tight break-keep">구리·남양주 등 경기·서울 동부 출장 컴퓨터 점검·수리</h1>
        <p className="text-muted-foreground leading-relaxed max-w-2xl mt-5 break-keep">구리·남양주를 비롯한 경기 9개 시와 서울 동부 4개 구에서 출장 PC 점검·수리 서비스를 제공합니다. 자체 개발한 MachineCare 점검 프로그램으로 상태를 확인하고 기록해, 점검 결과와 필요한 조치·비용을 설명합니다.</p>

        <section id="free-download" aria-labelledby="free-download-title" className="mt-7 scroll-mt-24 rounded-2xl border border-border bg-background p-5 sm:p-7">
          <h2 id="free-download-title" className="text-2xl font-bold tracking-tight">내 PC를 무료로 점검하세요</h2>
          <p className="mt-3 break-keep leading-relaxed text-muted-foreground">Windows용 무료 고객판으로 자가점검을 하고, 결과도 프로그램에서 무료로 확인할 수 있습니다.</p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button size="lg" className="h-auto! min-h-11 px-3! py-2 text-center leading-snug sm:px-5!" asChild>
              <a href={MACHINECARE_FREE.path} download={MACHINECARE_FREE.filename} aria-describedby="machinecare-download-details">Windows용 무료 PC 점검 다운로드</a>
            </Button>
            <Button size="lg" variant="outline" asChild><Link href={MACHINECARE_FREE.manualPath}>고객용 사용설명서</Link></Button>
            <Button size="lg" variant="outline" asChild><Link href="/machinecare/visit">출장·수리 요금 보기</Link></Button>
            {inspectionVideoUrl && <Button size="lg" variant="outline" asChild><a href={inspectionVideoUrl}>점검 영상 보기</a></Button>}
          </div>
          <p id="machinecare-download-details" className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>{MACHINECARE_FREE.platform}</span><span>버전 {MACHINECARE_FREE.version}</span><span>ZIP · {MACHINECARE_FREE.size}</span>
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-3">
            <p className="break-keep leading-relaxed">PC가 부팅되지 않거나 방문이 필요하신가요?</p>
            <Link className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4" href={MACHINECARE_PC_INQUIRY}>PC 점검·수리 상담</Link>
          </div>

          <div className="mt-3 border-t border-border pt-4">
            <h3 className="text-lg font-bold">무료 점검 실행 순서</h3>
            <ol className="mt-3 list-decimal space-y-2 break-keep pl-5 leading-relaxed">
              <li>다운로드한 ZIP 파일의 압축을 모두 풉니다.</li>
              <li>압축을 푼 폴더에서 <code className="inline-block max-w-full break-all text-sm font-semibold">{MACHINECARE_FREE.executable}</code>를 실행합니다.</li>
              <li>처음 실행할 때 이용약관을 확인하고 <strong>동의하고 시작</strong>을 누릅니다.</li>
              <li><strong>내 PC 점검 시작</strong>을 누르고 점검 결과를 확인합니다.</li>
            </ol>
          </div>
        </section>

        <aside id="automation-benefit" aria-labelledby="automation-benefit-title" className="mt-7 scroll-mt-24 rounded-2xl border-2 border-lime-400 bg-lime-300 p-5 text-slate-950 shadow-lg shadow-lime-300/15 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="mb-2 inline-flex rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-lime-300">조립 PC 완제품 구매 혜택</p>
              <h2 id="automation-benefit-title" className="text-2xl font-extrabold leading-tight tracking-tight break-keep sm:text-3xl">자동화 시스템 무상 구축 상담</h2>
              <p className="mt-3 text-sm font-medium leading-6 text-slate-800">기본 설치비 무료 · 혜택 적용 여부와 설치 범위는 구매 전에 상담해 드립니다.</p>
            </div>
            <a href={`tel:${COMPANY.phone}`} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-950"><Phone className="h-4 w-4" aria-hidden="true" />무료 구축 상담</a>
          </div>
        </aside>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" asChild><Link href={MACHINECARE_PC_INQUIRY}>출장 점검·수리 상담 신청</Link></Button>
          <Button size="lg" variant="outline" asChild><a href={`tel:${COMPANY.phone}`} aria-label={`대표번호 ${COMPANY.phone} 전화하기`}><Phone className="h-4 w-4" aria-hidden="true" />{COMPANY.phone}</a></Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3"><ChatLauncher /><Link href="/machinecare/guides" className="text-sm font-semibold text-accent underline">PC 문제 해결 안내</Link></div>
        <p className="text-xs text-muted-foreground mt-5 leading-relaxed">기본 상담·방문 시간 09:00~18:00 · 상세 주소와 기사 일정, 작업 범위·비용을 협의한 뒤 방문을 확정합니다.</p>
      </div>
    </section>
    <section className="section-padding container-custom max-w-5xl" aria-labelledby="our-diagnostics">
      <h2 id="our-diagnostics" className="text-2xl md:text-3xl font-bold">자체 점검 프로그램으로 확인하고, 결과로 설명합니다</h2>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">QAgentLabs가 개발한 MachineCare 점검 프로그램을 현장 점검에 사용합니다. 프로그램이 수집한 결과와 고객의 증상을 기사가 함께 검토해 조치 방향을 안내합니다.</p>
      <ol className="mt-7 grid md:grid-cols-3 gap-5">{[
        ["12개 항목을 기준으로 점검", "자체 점검 프로그램의 공통 항목을 기준으로 PC 상태를 확인합니다."],
        ["점검 결과를 기록", "확인된 결과와 주의·추가 확인이 필요한 항목을 기록해 상담의 근거로 남깁니다."],
        ["조치와 비용을 먼저 설명", "무엇을 확인했고 어떤 조치가 필요한지 설명한 뒤, 고객 동의를 확인하고 작업합니다."],
      ].map(([title, text], i) => <li key={title} className="rounded-xl border border-border bg-muted/30 p-6"><p className="text-sm font-bold text-accent">{i + 1}. {title}</p><p className="mt-3 text-sm leading-7 text-muted-foreground">{text}</p></li>)}</ol>
    </section>
    <section className="section-padding container-custom max-w-5xl">
      <aside className="mb-12 rounded-xl border border-border bg-muted/30 p-6">
        <h2 className="text-xl font-bold">PC에 문제가 생겼나요?</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">느려짐·부팅 오류·인터넷·저장장치·Windows 설치 문제에서 먼저 확인할 내용을 읽고 상담을 준비하세요.</p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold"><Link href="/machinecare/guides" className="text-accent underline">증상별 안내 10개 보기</Link><Link href="/machinecare/visit" className="text-accent underline">출장 지역·비용·진행 방식 확인</Link></div>
      </aside>
      <h2 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8">이런 고객을 위한 상담입니다</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">{["PC 점검·수리 상담이 필요한 고객", "기업 PC 관리 담당자"].map(text => <Card key={text} className="bg-muted/40"><CardContent className="!pt-6 text-sm leading-relaxed font-medium">{text}</CardContent></Card>)}</div>
    </section>
    <section className="border-y border-border bg-muted/20"><div className="section-padding container-custom max-w-5xl">
      <h2 className="text-2xl md:text-3xl font-bold mb-4">현재 이용 가능한 서비스</h2>
      <p className="text-muted-foreground text-sm leading-relaxed mb-8">출장 PC 점검·수리, 기업 PC 관리 상담, 조립 PC 업무 자동화 시스템 설치 상담을 제공합니다.</p>
      <div className="grid md:grid-cols-2 gap-6">{features.map(({ icon: Icon, ...item }) => <Card key={item.title}><CardHeader><Icon className="text-accent h-7 w-7 mb-4" aria-hidden="true" /><p className="text-xs font-semibold text-accent !mb-2">{item.status}</p><CardTitle className="text-lg leading-normal">{item.title}</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground leading-relaxed break-keep">{item.text}</p>{item.phoneInquiry && <a href={`tel:${COMPANY.phone}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent underline"><Phone className="h-4 w-4" aria-hidden="true" />조립 PC 구매·설치 상담</a>}</CardContent></Card>)}</div>
    </div></section>
    <section id="planned-services" className="section-padding container-custom max-w-5xl" aria-labelledby="planned-services-title">
      <h2 id="planned-services-title" className="mb-4 text-2xl font-bold md:text-3xl">준비 중인 서비스</h2>
      <p className="mb-8 text-sm leading-7 text-muted-foreground">AI PC 기종별 점검은 실제 기기에서 지원 범위를 확인한 뒤 안내합니다.</p>
      <div className="grid gap-6 md:grid-cols-2">{plannedServices.map(({ icon: Icon, ...item }) => <Card key={item.title}><CardHeader><Icon className="mb-4 h-7 w-7 text-accent" aria-hidden="true" /><p className="!mb-2 text-xs font-semibold text-accent">{item.status}</p><CardTitle className="text-lg leading-normal">{item.title}</CardTitle></CardHeader><CardContent><p className="break-keep text-sm leading-relaxed text-muted-foreground">{item.text}</p></CardContent></Card>)}</div>
    </section>
    <section className="section-padding container-custom max-w-5xl">
      <h2 className="text-2xl md:text-3xl font-bold mb-8">상담 이후의 진행 흐름</h2>
      <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{["증상 또는 자가점검 결과 정리", "내용 확인 후 상담 요청", "본부 확인·담당자 배정 및 통화", "협의 후 방문 확정·현장 점검"].map((text, i) => <li key={text} className="rounded-xl border border-border p-5"><span className="text-accent text-sm font-bold">{i + 1}</span><p className="mt-3 text-sm font-semibold leading-relaxed">{text}</p></li>)}</ol>
      <p className="mt-5 text-sm text-muted-foreground leading-relaxed">문의 접수만으로 방문이 예약되지 않습니다. 담당자가 확인 후 연락하고, 통화로 증상·상세 주소·기사 일정·비용을 협의한 뒤 방문을 확정합니다. 즉시 연락이나 24시간 전화상담을 약속하지 않습니다.</p>
    </section>
    <section className="section-padding container-custom max-w-5xl">
      <h2 className="text-2xl md:text-3xl font-bold">장시간 작업은 본사 입고 후 확인합니다</h2>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">데이터 복구 등 오래 걸리는 작업은 현장에서 상태와 증상을 확인한 뒤 고객 동의를 받아 본사 입고로 안내합니다. 일반적인 단시간 현장 조치의 가능 여부는 상담 후 확인합니다.</p>
      <ol className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{["현장 상태 확인", "고객 동의 후 본사 입고", "별도 확인·견적 후 작업", "결과 확인·반환"].map((text, i) => <li key={text} className="rounded-xl border border-border p-5 text-sm leading-7"><span className="font-bold text-accent">{i + 1}</span><p className="mt-2 font-semibold">{text}</p></li>)}</ol>
      <p className="mt-5 text-sm leading-7 text-muted-foreground">입고·반환 방법과 비용은 사전에 협의합니다. 복구 성공·요금·완료 시각은 확정 전에 보장하지 않습니다. MachineCare가 접수부터 진행 상황 안내·결과 확인·반환까지 관리합니다. 작업 범위와 비용은 사전에 설명하고 고객 동의를 확인합니다.</p>
    </section>
    <section id="inquiry" className="scroll-mt-24 border-y border-border bg-muted/20"><div className="section-padding container-custom max-w-5xl">
      <h2 className="text-2xl md:text-3xl font-bold mb-4">상담·문의하기</h2>
      <p className="text-sm leading-7 mb-3">출장 서비스 지역은 경기 {MACHINECARE_VISIT_AREAS.gyeonggi.join(", ")} 및 서울 {MACHINECARE_VISIT_AREAS.seoul.join(", ")}입니다. 기본 상담·방문 시간은 {MACHINECARE_BASE_HOURS}이며 운영 요일·휴무일은 아직 정해지지 않았습니다. 상세 주소와 기사 일정을 확인한 뒤 방문을 확정합니다.</p>
      <p className="text-muted-foreground text-sm leading-relaxed mb-8">{acceptingCallbacks ? "연락처·지역·연락 가능한 시간·증상 요약을 확인한 뒤 상담을 요청해 주세요." : "문의 목적을 선택해 안내에 따라 연락해 주세요. 온라인 저장 접수가 불가하면 이메일 문의를 이용할 수 있습니다."}</p>
      <div className="grid md:grid-cols-2 gap-5">{Object.entries(MACHINECARE_INQUIRIES).filter(([key]) => key !== "partner").map(([key, label]) => <Link key={key} href={"/contact?service=machinecare&inquiry=" + key} className="rounded-xl border border-border bg-background p-5 font-semibold text-sm leading-relaxed hover:border-accent focus-visible:outline-2 focus-visible:outline-accent">{label}<ArrowRight className="h-4 w-4 mt-4 text-accent" aria-hidden="true" /></Link>)}</div>
      <div className="mt-8 rounded-xl border border-border bg-background p-5 text-sm leading-relaxed">
        <p className="font-semibold">QAgentLabs · {MACHINECARE_CONTACT.person}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3"><a href={"mailto:" + MACHINECARE_CONTACT.email} className="text-accent underline break-all">{MACHINECARE_CONTACT.email}</a></div>
        <p className="text-xs text-muted-foreground mt-3">{acceptingCallbacks ? "챗봇에서 증상을 정리한 뒤 상담 요청을 남겨주세요. 개인 전화번호는 공개하지 않으며 담당자가 확인 후 연락합니다." : "챗봇에서 증상을 정리한 뒤 이메일로 문의해 주세요. 콜백 접수는 준비 중입니다."}</p>
      </div>
    </div></section>
    <section className="section-padding container-custom max-w-5xl">
      <h2 className="text-2xl md:text-3xl font-bold mb-8">자주 묻는 질문</h2>
      <div className="space-y-3">{faq.map(([question, answer]) => <details key={question} className="rounded-xl border border-border p-5"><summary className="cursor-pointer font-semibold text-sm leading-relaxed">{question}</summary><p className="mt-4 text-sm text-muted-foreground leading-relaxed">{answer}</p></details>)}</div>
      <div id="partner" className="mt-10 border-t border-border pt-6 text-sm"><Link href="/contact?service=machinecare&inquiry=partner" className="text-accent underline">사업 제휴 문의</Link></div>
    </section>
  </div>;
}
