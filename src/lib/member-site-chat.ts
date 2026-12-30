import "server-only";
import { NextResponse } from "next/server";
import { memberAccess } from "./driver-members";
import { driverHubAnswer } from "./driver-hub-chat";
import { driverHubReleaseState } from "./driver-hub-release";
import { answerDriverQuestion, driverSafetyAnswer, publicSafetyNotice, releaseAnswer, withheld } from "./driver-answers";
import { privateQuestion } from "./driver-question";
import { steps, usage } from "./driver-guide";
import { callbackAvailable } from "./machinecare-callback-store";
import { machineCareGuard } from "./machinecare-chat";
import { isMachineCareInquiry } from "./machinecare";
import { classifyIntent, Intent, getRecommendation } from "./rag/retriever";
import knowledge from "./rag/knowledge.json";
import guides from "@/content/machinecare-guides.json";
import machineCare from "./rag/machinecare.json";

const headers = { "Cache-Control": "private, no-store" };
const compact = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[^가-힣a-z0-9]/g, "");
const driver = /driverhub|드라이버허브|큐에이전트드라이버|qagentdriver|대리기사|대리운전|카카오t|콜마너|티맵|콜판정|콜수락|콜선택|마커|접근성|오버레이|다른앱위|집복귀|승인코드|기사정보|운행정보|기사용|기사님|기사앱|기사회원|운전경력|고용보험|쉼터|버스위치|막차|환승|긴급견인|고속도로|2차사고|습득|분실|운전중|구급|119신고|수도권심야|경기버스|아이폰콜|카카오대리|갈아타|올빼미버스|449|450|451/;
const pc = /machinecare|머신케어|컴퓨터|노트북|윈도우|windows|pc점검|pc수리|기업pc/;
const business = /쇼핑몰|쿠팡|스마트스토어|자동화|erp|셀러|상세페이지|제조사|b2b/;
const uncertain = "확인된 자료에서 답을 찾지 못했습니다. 질문을 한 가지 주제로 좁혀 주세요.";
const guidePatterns: Record<string, RegExp> = {
  "slow-pc": /느리|느려|버벅/, "windows-wont-start": /부팅|윈도우시작|시작되지/,
  "blue-screen": /블루스크린|파란화면|중지코드/, "wifi-not-working": /인터넷|와이파이|wifi/,
  "disk-space-low": /용량부족|공간부족/, "storage-warning": /ssd|저장장치경고/,
  "windows11-tpm": /tpm/, "uefi-gpt-mbr": /uefi|gpt|mbr/,
  "secure-boot": /secureboot|보안부팅/, "bitlocker-recovery": /bitlocker|비트로커/,
};

// Only static public topics can reach the company model. No request text is copied.
export async function memberSiteChat(
  service: "company" | "driver" | "machinecare", questions: string[], inquiry: unknown, origin: string | null,
) {
  const respond = (reply: string, sources: string[] = [], extras: Record<string, unknown> = {}, status = 200) =>
    NextResponse.json({ reply, sources, service, ...extras }, { headers, status });
  const text = questions.at(-1)!.trim();
  const q = compact(text);
  const sensitive = (value: string) => privateQuestion(value) || driver.test(compact(value)) ||
    /카페|댓글|회원|원문|안드로이드|플레이스토어|googleplay|앱설치|사용법|설치안내|설치방법|권한설정|상세설치|기사정보|설치권한|기사용|콜카드|rag|마커|콜배정|콜잡|배차|대리앱|수락/.test(compact(value));
  const safety = service === "machinecare" ? null : publicSafetyNotice(q);
  const driverContext = service === "driver" || !!safety || driver.test(q) ||
    (service === "company" && !pc.test(q) && !business.test(q) &&
      (/안드로이드|플레이스토어|googleplay|앱설치|사용법|설치안내|설치방법|권한설정|상세설치|기사정보|설치권한|기사용|콜카드|rag/.test(q) ||
        questions.slice(0,-1).some(prev => driver.test(compact(prev)))));
  if (driverContext) {
    if (safety) {
      const access = await memberAccess();
      const trusted = !!origin && origin === process.env.DRIVER_MEMBER_ORIGIN;
      if (access === 200 && trusted) {
        const card = driverSafetyAnswer(q);
        if (card) return respond([card.answer, card.scope+" · "+card.reviewed+" 확인", card.url].join("\n"),
          [card.source,card.url]);
      }
      const status = access !== 200 ? (service === "driver" ? access : 200) : 403;
      const error = access !== 200 ? "membership_required" : "origin";
      return respond(safety, [], { publicSafety: true, ...(status === 200 ? {} : {error}) }, status);
    }
    const basic = driverHubAnswer("driver", text)!;
    const publicSources = ["Driver Hub 공식 안내"];
    if (service === "machinecare") return respond(basic, publicSources);
    const access = await memberAccess();
    if (access !== 200) {
      return service === "driver" ? respond(basic, publicSources, { error: "membership_required" }, access)
        : respond(basic, publicSources);
    }
    if (origin !== process.env.DRIVER_MEMBER_ORIGIN) return respond(basic, publicSources, { error: "origin" }, 403);
    if (/개인정보|환불|탈퇴|이메일|문의|가입|무료|유료|입금|공개버전|심사|다운로드|앱소개/.test(q)) return respond(basic, publicSources);
    if (privateQuestion(text) || text.length > 180) return respond("개인정보 없이 한 가지 주제만 질문해 주세요.");
    const current=releaseAnswer(q);
    if (current) return respond(current.answer+"\n"+current.scope+" · "+current.reviewed+" 확인\n"+current.url,[current.source,current.url]);
    if (withheld(q)) return respond(uncertain);
    if (!/449/.test(q)) {
      const items = /설치|접근성|권한|오버레이|다른앱위/.test(q) ? steps :
        /사용법|플랫폼선택|불빛표시|마커가안|마커가보이지/.test(q) ? usage : null;
      if (items) {
        const version = driverHubReleaseState().publicVersion;
        const url = "https://www.qagentlabs.com/driver-hub/members#" + (items === steps ? "installation" : "usage");
        return respond(["Driver Hub 공개 버전 " + version, ...items.map(([title, body]) => title + " · " + body), url].join("\n\n"), [url]);
      }
    }
    const answer = answerDriverQuestion(text);
    if (!answer || "error" in answer) return respond(uncertain);
    return respond([answer.answer, answer.kind + " · " + answer.scope + " · " + answer.reviewed + " 확인", ...answer.evidence.map(e => e.source + " · " + e.scope + "\n" + e.url)].join("\n"),
      answer.evidence.flatMap(e => [e.source,e.url]));
  }

  const intent = classifyIntent(text);
  const localOnly = questions.some(sensitive) || intent === Intent.DANGER || intent === Intent.UNRELATED;
  if (service === "machinecare" || pc.test(q)) {
    const kind = service === "machinecare" ? inquiry ?? "pc" : "pc";
    if (!isMachineCareInquiry(kind)) return respond("문의 구분을 확인해 주세요.", [], {error: "inquiry"}, 400);
    const callbacks = /전화|콜백|24시간|즉시.*연락/.test(text) && await callbackAvailable();
    const guard = machineCareGuard(text, kind, questions.length === 1, callbacks);
    if (guard) return respond(guard, ["MachineCare 공개 안내"]);
    const guide = guides.find(g => guidePatterns[g.slug]?.test(q));
    if (guide) {
      const link = "/machinecare/guides/" + guide.slug;
      const fallback = respond(guide.answer + "\n" + link, [guide.title]);
      if (localOnly || service !== "machinecare" || !["slow-pc","wifi-not-working","disk-space-low","windows-wont-start","blue-screen"].includes(guide.slug)) return fallback;
      return { topic: guide.title, context: guide.answer, sources: [guide.title], link, fallback, inquiry: kind };
    }
    if (kind === "business" || /기업|자산관리/.test(q)) return respond("기업 PC 관리 상담은 점검 목적과 대략적인 기기 수, 지역을 알려 주세요. /machinecare", ["MachineCare 기업 상담"]);
    if (/전원|화면|켜져|켜지|안켜|증상|오류/.test(q)) return respond("화면에 표시되는 문구와 증상이 시작된 시점을 확인해 주세요. 분해나 초기화 전에 /machinecare/guides 에서 증상별 안내를 확인하세요.", ["MachineCare 증상 안내"]);
    const info = machineCare.find(k => k.id === (/방문|출장|예약/.test(q) ? "status" : "scope"))!;
    const fallback = respond(info.content + "\n/machinecare", [info.title]);
    if (!localOnly && service === "machinecare" && /출장|방문|점검범위|수리상담|수리절차/.test(q)) {
      return { topic: info.title, context: info.content, sources: [info.title], link: "/machinecare", fallback, inquiry: kind };
    }
    return fallback;
  }
  // Only customer-facing company entries are eligible, never policies,
  // internal prompts or the legacy Driver Hub knowledge records.
  const match = knowledge.filter(k => k.category === "faq" || k.category === "services").map(item => ({
    item, score: Math.max(0, ...[...item.keywords, item.title.replace(" 서비스", "")].map(compact)
      .filter(word => word.length >= 2 && !["가능해","설치","권한","같이","작업"].includes(word) && q.includes(word)).map(word => word.length)),
  })).sort((a,b) => b.score - a.score)[0];
  if (match?.score || business.test(q)) {
    const topic = match.score ? match.item.title : "업무 자동화 서비스 소개";
    const context = match.score ? match.item.content : "AI 자동화 서비스와 적용 범위는 /ai-automation 에서 확인하실 수 있습니다.";
    const recommendedPlan = getRecommendation(text);
    const fallback = respond(context, [topic], { recommendedPlan });
    if (localOnly || !/쇼핑몰|쿠팡|스마트스토어|자동화|erp|셀러|상세페이지|제조사|b2b|상품수|팀원|권한별|상품데이터|리뷰관리|업무연동|구축형|구독형|판매채널|플랜추천/.test(q)) return fallback;
    return { topic, context, sources: [topic], link: "", fallback, recommendedPlan };
  }
  if (/문의|연락|상담/.test(q)) return respond("회사 문의는 /contact 에서 접수해 주세요.", ["회사 문의"]);
  return respond(uncertain);
}
