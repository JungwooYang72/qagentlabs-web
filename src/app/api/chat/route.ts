import { NextResponse } from "next/server";
import { classifyIntent, getRecommendation, retrieveContext, Intent, retrieveDriverContext } from "@/lib/rag/retriever";
import { callbackAvailable } from "@/lib/machinecare-callback-store";
import { MACHINECARE_PROMPT, machineCareGuard, machineCareConversationHazardReply } from "@/lib/machinecare-chat";
import { isMachineCareInquiry, MACHINECARE_INQUIRIES } from "@/lib/machinecare";
import { driverHubReleaseState } from "@/lib/driver-hub-release";

const driverRelease = driverHubReleaseState();
const DRIVER_SYSTEM_PROMPT = `당신은 QAgent Driver Hub의 공식 안내 도우미입니다.
현재 Google Play 공개 버전은 ${driverRelease.publicVersion}입니다. ${driverRelease.pending ? `${driverRelease.submittedVersion}은 심사 중이며 새 기능을 현재 제공 기능으로 설명하지 않습니다.` : ""}
지원 앱: ${driverRelease.supportedApps.join("·")}.
현재 공개 버전 변경사항: ${driverRelease.currentNotes.join(" ")}
현재 사용 방식: ${driverRelease.publicVersion >= 450 ? driverRelease.pendingUseNotice : driverRelease.supportedVersionNotice}
한국시간 ${driverRelease.freeEndKst}까지 무료로 이용할 수 있습니다. 1월 31일 밤 운행까지 이용 가능하며 자동 결제되지 않습니다. 각 플랫폼 자체 이용료는 별도입니다.
무료 이용 이후 연장 여부와 유료 운영 방식·금액은 아직 확정되지 않았습니다. 이전 2026년 10월 요금표와 입금·신청 안내를 현재 정책으로 안내하지 않습니다.
설치·무료 이용을 위해 별도 가입, 참여 신청, 신청서 작성이나 입금이 필요하지 않습니다. Google Play에서 설치·업데이트하고 앱 안내에 따라 권한을 설정합니다.
QAgent Driver 참여는 앱 설치·무료 이용과 분리된 자발적 절차이며 별도 신청 접수는 준비 중입니다. 설치 기록을 회원 또는 참여자 명단으로 취급하지 않습니다.
Google Play 설치·업데이트: ${driverRelease.playUrl}
설치·설정·버전 이력·FAQ: https://www.qagentlabs.com/driver-hub
기기 변경·오류 비공개 문의: ${driverRelease.supportEmail}. 개인정보·기기 승인 코드를 공개 댓글에 남기지 않도록 안내합니다.
현재 공개 버전의 기능·무료 이용 종료 시각과 공식 링크를 우선 안내합니다. 451은 로컬 시험만 완료되었고 공개 기능이 아닙니다.
자동수락·자동 연속 클릭·배정 보장으로 설명하지 않습니다. 검증되지 않은 속도 배수·수입 증가 수치나 픽업거리 제한 확대·해제 권고를 하지 않습니다.
공개 답변에 계좌번호, 이전 유료 신청폼, 관리자용 폼 편집 링크나 응답 시트 링크를 넣지 않습니다.`;

const COMPANY_PROMPT = (contextString: string) => `당신은 'QAgentLabs'의 공식 컨설턴트 겸 AI 어시스턴트입니다.
컨설턴트처럼 전문적으로 방향을 제시하며, 너무 사과하거나 회피하지 말고 짧고 명확하게 답변하세요.

[답변 정책]
1. 사용자의 질문이 QAgentLabs 서비스 범위와 관련되어 있으면, Context 내에서 가장 가까운 서비스와 연결하여 먼저 적극적으로 설명하세요.
2. 사용자의 상황에 맞는 관련 플랜을 추천하세요:
   - 1인/초기 셀러 → Lite
   - 상품 수 증가/운영 자동화 → Starter
   - 여러 채널/팀 운영 → Business
   - ERP/내부 시스템 연동 → Enterprise
3. 사용자가 언급한 업무를 당사 서비스(예: 상품 데이터 정리, 반복 업무 자동화, 리포트 자동 생성 등)와 연결해서 설명하세요.
4. 부족한 정보는 답변 마지막에 자연스러운 보조 질문 1개로만 물어보세요. (예: "현재 상품 수와 판매 채널을 알려주시면 더 정확히 추천드릴 수 있습니다.")
5. RAG 검색 결과가 부족해도 서비스 카테고리와 관련된 질문이면 먼저 방향성을 제시하는 Fallback 답변을 생성하세요. (예: "말씀하신 업무는 운영 자동화 영역에 해당하며, Starter 또는 Business에서 검토할 수 있습니다.")

[방어적 문구 사용 제한]
"현재 제공된 정보로는 확정적으로 안내드리기 어렵습니다", "확인이 어렵습니다", "문의를 남겨주시면..." 등의 방어적 문구는 남발하지 마세요.
이 문구들은 오직 아래의 5가지 경우에만 사용하세요:
1) 구체적인 가격/견적
2) 매출/성과 보장 여부
3) 특정 고객사/파트너십 존재 여부
4) 외부에 공개되지 않은 특수 기능이나 개발 일정
5) 당사 업무 자동화 서비스와 명확히 무관하여 방향성 제안조차 불가능한 경우

[엄격한 정책 - Hallucination 금지]
1. 경쟁사를 비방하거나, 성과/매출을 보장하는 표현은 금지합니다.
2. 네이버 공식 파트너나 삼성 협업 등 문서에 없는 허위 사실은 절대 생성하지 마세요.

[회사 정보 Context]
${contextString ? contextString : "현재 관련된 상세 정보가 검색되지 않았습니다. 하지만 서비스 관련 질문이라면 가장 가까운 자동화 플랜 방향성을 제안해 주세요."}`;

type ChatMessage = { role: "user" | "assistant"; content: string };
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
export const maxDuration = 60;
export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    if (!isRecord(body) || !Array.isArray(body.messages) || body.messages.length > 24) {
      return NextResponse.json({ error: "상담 내용을 확인해 주세요." }, { status: 400 });
    }
    const service = body.service ?? (body.mode === "driver" ? "driver" : "company");
    if (!["company", "machinecare", "driver"].includes(String(service)) ||
        (body.mode !== undefined && !["driver", "automation"].includes(String(body.mode))) ||
        (body.service !== undefined && body.mode !== undefined &&
          ((service === "driver") !== (body.mode === "driver") || service === "machinecare"))) {
      return NextResponse.json({ error: "지원하지 않는 상담 맥락입니다." }, { status: 400 });
    }
    const messages: ChatMessage[] = [];
    for (const item of body.messages) {
      if (!isRecord(item)) return NextResponse.json({ error: "잘못된 상담 내용입니다." }, { status: 400 });
      if (item.role === "system") continue; // Only the server selects system instructions.
      if (!["user", "assistant"].includes(String(item.role)) || typeof item.content !== "string" || item.content.length > 4000) {
        return NextResponse.json({ error: "상담 내용을 4,000자 이내로 입력해 주세요." }, { status: 400 });
      }
      messages.push({ role: item.role as ChatMessage["role"], content: item.content });
    }
    const userMessages = messages.filter(m => m.role === "user");
    const lastUserMessage = userMessages.at(-1)?.content.trim();
    if (!lastUserMessage) return NextResponse.json({ error: "질문을 입력해 주세요." }, { status: 400 });
    const hazard = machineCareConversationHazardReply(service as "company" | "machinecare" | "driver", lastUserMessage, userMessages.at(-2)?.content);
    if (hazard) return NextResponse.json({ reply: hazard, sources: ["MachineCare 공개 안내"], service });
    let systemPrompt: string;
    let sources: string[] = [];
    let recommendedPlan: string | null = null;
    if (service === "machinecare") {
      const inquiry = body.inquiry ?? "pc";
      if (!isMachineCareInquiry(inquiry)) return NextResponse.json({ error: "문의 구분을 확인해 주세요." }, { status: 400 });
      const acceptingCallbacks = await callbackAvailable();
      const guarded = machineCareGuard(lastUserMessage, inquiry, userMessages.length === 1, acceptingCallbacks);
      if (guarded) return NextResponse.json({ reply: guarded, sources: ["MachineCare 공개 안내"], service });
      systemPrompt = MACHINECARE_PROMPT + "\n[현재 접수 상태]\n" + (acceptingCallbacks ? "콜백 접수 가능. 문의 양식에서 5개 필수 정보를 확인한 뒤 최종 제출합니다. 본부에서 확인 후 담당자 수동 배정. 방문 예약 확정 아님." : "콜백 접수 준비 중. 문의 안내에서 검토한 메모로 이메일을 작성하고 메일 앱에서 직접 전송합니다. 웹 접수 성공으로 안내하지 않습니다.") + "\n[현재 상담 분기]\n" + MACHINECARE_INQUIRIES[inquiry];
      sources = ["MachineCare 공개 안내"];
    } else if (service === "driver") {
      const driver = retrieveDriverContext(lastUserMessage);
      systemPrompt = DRIVER_SYSTEM_PROMPT + "\n[참고 FAQ]\n" + driver.contextString;
      sources = driver.sources;
    } else {
      if (/machinecare|머신케어|PC 점검/i.test(lastUserMessage)) {
        return NextResponse.json({ reply: "QAgent MachineCare는 자체 개발한 점검 프로그램의 12개 항목을 기준으로 PC 상태를 확인하고 결과를 기록하는 출장 PC 점검·수리 서비스와 기업 PC 관리 상담을 운영합니다. 점검 결과 설명과 조치 범위, 장시간 작업의 본사 입고 절차를 안내합니다. 다운로드나 기사 로그인은 공개하지 않습니다. /machinecare에서 고객 상담 안내를 확인할 수 있습니다.", sources: ["MachineCare 서비스 개요"], service });
      }
      const intent = classifyIntent(lastUserMessage);
      if (intent === Intent.DANGER || intent === Intent.UNRELATED) {
        return NextResponse.json({ reply: "QAgentLabs 서비스 관련 문의를 안내합니다. 어떤 서비스를 찾으시는지 알려주세요.", sources: [] });
      }
      recommendedPlan = getRecommendation(lastUserMessage);
      const company = retrieveContext(lastUserMessage, intent);
      const contextString = company.contextString;
      sources = company.sources;
      systemPrompt = COMPANY_PROMPT(contextString);
    }
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "상담 연결을 준비 중입니다. 회사 문의를 이용해 주세요." }, { status: 503 });
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        temperature: 0.3,
        max_tokens: 700,
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) return NextResponse.json({ error: "상담 연결이 지연되고 있습니다. 잠시 후 다시 시도하거나 회사 문의를 이용해 주세요." }, { status: 502 });
    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return NextResponse.json({ error: "상담 답변을 받지 못했습니다." }, { status: 502 });
    return NextResponse.json({ reply, sources, recommendedPlan, service });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof SyntaxError ? "요청 형식을 확인해 주세요." : "상담 연결을 완료하지 못했습니다. 회사 문의를 이용해 주세요." }, { status: error instanceof SyntaxError ? 400 : 502 });
  }
}
