import { publicSafetyNotice } from "@/lib/driver-answers";
import { memberSiteChat } from "@/lib/member-site-chat";
import { memberMode } from "@/lib/driver-members";
import { NextResponse } from "next/server";
import { classifyIntent, retrieveContext } from "@/lib/rag/retriever";
import { MACHINECARE_PROMPT, machineCareConversationHazardReply } from "@/lib/machinecare-chat";
import { MACHINECARE_INQUIRIES } from "@/lib/machinecare";
import { driverHubAnswer } from "@/lib/driver-hub-chat";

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
    const service = body.service === undefined ? (body.mode === "driver" ? "driver" : "company") : body.service;
    if ((service !== "company" && service !== "machinecare" && service !== "driver") ||
        (body.mode !== undefined && (typeof body.mode !== "string" || !["driver", "automation"].includes(body.mode))) ||
        (body.service !== undefined && body.mode !== undefined &&
          ((service === "driver") !== (body.mode === "driver") || service === "machinecare"))) {
      return NextResponse.json({ error: "지원하지 않는 상담 맥락입니다." }, { status: 400 });
    }
    const messages: ChatMessage[] = [];
    for (const item of body.messages) {
      if (!isRecord(item)) return NextResponse.json({ error: "잘못된 상담 내용입니다." }, { status: 400 });
      if (item.role === "system") continue; // Only the server selects system instructions.
      if ((item.role !== "user" && item.role !== "assistant") || typeof item.content !== "string" || item.content.length > 4000) {
        return NextResponse.json({ error: "상담 내용을 4,000자 이내로 입력해 주세요." }, { status: 400 });
      }
      messages.push({ role: item.role as ChatMessage["role"], content: item.content });
    }
    const userMessages = messages.filter(m => m.role === "user");
    const lastUserMessage = userMessages.at(-1)?.content.trim();
    if (!lastUserMessage) return NextResponse.json({ error: "질문을 입력해 주세요." }, { status: 400 });
    const hazard = machineCareConversationHazardReply(service as "company" | "machinecare" | "driver", lastUserMessage, userMessages.at(-2)?.content);
    if (hazard) return NextResponse.json({ reply: hazard, sources: ["MachineCare 공개 안내"], service });
    if (memberMode() === "off") {
      const safety = service !== "machinecare" && publicSafetyNotice(lastUserMessage);
      if (safety) return NextResponse.json({ reply: safety, publicSafety: true, sources: [], service },
        { headers: { "Cache-Control": "private, no-store" } });
      const reply = driverHubAnswer(service, lastUserMessage, userMessages.at(-2)?.content);
      if (reply) return NextResponse.json({ reply, sources: ["Driver Hub 공식 안내"], service });
    }
    const result = await memberSiteChat(service, userMessages.map(m => m.content), body.inquiry, req.headers.get("origin"));
    if (result instanceof NextResponse) return result;
    const { topic, context, fallback, link, sources, recommendedPlan, inquiry } = result;
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) return fallback;
    const systemPrompt = inquiry
      ? MACHINECARE_PROMPT + "\n[상담 분기] " + MACHINECARE_INQUIRIES[inquiry] + "\n접수 상태는 문의 양식에서 확인합니다.\n" + context
      : COMPANY_PROMPT(context + "\n" + retrieveContext(topic, classifyIntent(topic)).contextString);
    try {
      const response = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST", cache: "no-store", redirect: "error",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [{ role: "system", content: systemPrompt }, { role: "user", content: topic }],
          temperature: 0.3, max_tokens: 700,
        }),
        signal: AbortSignal.timeout(45000),
      });
      if (!response.ok) return fallback;
      const reply = (await response.json()).choices?.[0]?.message?.content;
      if (typeof reply !== "string" || !reply.trim()) return fallback;
      return NextResponse.json({ reply: link ? reply + "\n" + link : reply, sources, recommendedPlan, service },
        { headers: { "Cache-Control": "private, no-store" } });
    } catch { return fallback; }
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof SyntaxError ? "요청 형식을 확인해 주세요." : "상담 연결을 완료하지 못했습니다. 회사 문의를 이용해 주세요." }, { status: error instanceof SyntaxError ? 400 : 502 });
  }
}
