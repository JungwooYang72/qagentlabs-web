import { answerDriverQuestion, driverTopics } from "@/lib/driver-answers";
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

export async function POST(req: Request, { params }: Context) {
  const status = await memberAccess();
  if (status !== 200) return reply(status, { error: "membership_required" });
  if ((await params).resource !== "rag") return reply(404, { error: "not_found" });
  if (req.headers.get("origin") !== process.env.DRIVER_MEMBER_ORIGIN) return reply(403, { error: "origin" });
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json" ||
      Number(req.headers.get("content-length")) > 2048) return reply(400, { error: "invalid_input" });
  const body = await req.json().catch(() => null);
  if (!body || Object.keys(body).length !== 1) return reply(400, { error: "invalid_input" });
  const result = answerDriverQuestion(body.query);
  if (!result) return reply(200, { answer: null, reason: "no_verified_match" });
  if ("error" in result) return reply(400, result);
  return reply(200, result);
}
