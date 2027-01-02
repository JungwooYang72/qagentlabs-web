import { compose } from "@/lib/driver-composition";
import { answerDriverQuestion, driverTopics, memberAnswer, planQuestion } from "@/lib/driver-answers";
import { memberAccess } from "@/lib/driver-members";
import { steps, usage } from "@/lib/driver-guide";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ resource: string }> };
function reply(status: number, data: object) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(_req: Request, { params }: Context) {
  const status = await memberAccess();
  if (status !== 200) return reply(status, { error: "membership_required" });
  switch ((await params).resource) {
    case "installation": return reply(200, { items: steps });
    case "usage": return reply(200, { items: usage });
    case "driver-info": return reply(200, { items: driverTopics() });
    default: return reply(404, { error: "not_found" });
  }
}

// Count bytes as they arrive, including requests without Content-Length.
const bodyLimit = 2048;
async function readQuestion(req: Request): Promise<string | null> {
  const reader = req.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(bodyLimit);
  let used = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > bodyLimit - used) {
        void reader.cancel().catch(() => {});
        return null;
      }
      bytes.set(value, used);
      used += value.byteLength;
    }
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, used));
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(req: Request, { params }: Context) {
  const status = await memberAccess();
  if (status !== 200) return reply(status, { error: "membership_required" });
  if ((await params).resource !== "rag") return reply(404, { error: "not_found" });
  if (req.headers.get("origin") !== process.env.DRIVER_MEMBER_ORIGIN) return reply(403, { error: "origin" });
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json" ||
      Number(req.headers.get("content-length")) > bodyLimit) return reply(400, { error: "invalid_input" });
  const raw = await readQuestion(req);
  if (raw===null) return reply(400, {error:"invalid_input"});
  let body;
  try { body=JSON.parse(raw); } catch { return reply(400,{error:"invalid_input"}); }
  if (!body || typeof body.query!=="string" || !["query","previous,query"].includes(Object.keys(body).sort().join(",")) ||
      ("previous" in body && !driverTopics().some(([title])=>title===body.previous))) return reply(400, { error: "invalid_input" });
  const result = answerDriverQuestion(body.query);
  if (result && "error" in result) return reply(400,result);
  const plan = planQuestion(body.query,body.previous);
  if (plan) {
    const composition=await compose(plan);
    const finalAccess=await memberAccess();
    if (finalAccess!==200) return reply(finalAccess,{error:"membership_required"});
    const sections=(composition?.sources ?? plan.sources).map(memberAnswer);
    return reply(200,{title:plan.sources.at(-1)!.title, sections, mode:composition?"composed":"local",
      intro:composition?.intro, answer:sections.map(s=>s.answer).join("\n\n")});
  }
  if (!result) return reply(200, { answer: null, reason: "no_verified_match" });
  return reply(200, memberAnswer(result));
}
