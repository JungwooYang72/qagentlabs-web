import { createClient } from "@vercel/kv";
import { NextResponse } from "next/server";

const VALID_PLANS = new Set(["BASIC", "STANDARD", "PRO_PLUS", "PREMIUM", "VIP", "MASTER"]);

// 전체 대리기사 대상. 449는 버전 정보를 보내지 않으므로 버전이나 설치일로 제한하지 않는다.
// 마지막 야간 운행은 1월 31일이다. 앱의 만료일 비교가 <= 이므로 정오 직전 초까지 부여한다.
const FREE_THROUGH_KST = "2027-02-01T11:59:59+09:00";
const FREE_END_MS = Date.parse(FREE_THROUGH_KST) + 1000;
const FREE_NOTICE = "1월 31일 야간 운행까지 무료입니다. 2월 1일 낮 12시에 종료되며 자동 결제되지 않습니다.";

type DriverPlan = "BASIC" | "STANDARD" | "PRO_PLUS" | "PREMIUM" | "VIP" | "MASTER";

type EntitlementRecord = {
  installId: string;
  approved: boolean;
  plan: DriverPlan;
  expiresAt: string;
  isBlocked: boolean;
  graceHours: number;
  serverMessage: string;
};

function applyRecruitmentPeriod(installId: string, record: EntitlementRecord, now: number): EntitlementRecord {
  if (record.isBlocked) return record;

  const individualEnd = Date.parse(record.expiresAt);
  const valid = record.approved && Number.isFinite(individualEnd);
  if (now >= FREE_END_MS) {
    // 무료 혜택만 종료한다. 별도로 승인한 이용권과 그 유예 시간은 기존 조건대로 적용한다.
    if (valid && now <= individualEnd + record.graceHours * 3_600_000) return record;
    return {
      ...defaultEntitlement(installId),
      expiresAt: FREE_THROUGH_KST,
      serverMessage: "무료 이용 기간이 끝났습니다. 자동 결제되지 않았습니다.",
    };
  }

  // 개인 상위 이용권을 연장하거나 낮추지 않고, 무료 혜택을 개인 만료일까지 늘리지 않는다.
  if (valid && now <= individualEnd && ["PREMIUM", "VIP", "MASTER"].includes(record.plan)) return record;
  if (valid && individualEnd >= FREE_END_MS && record.plan === "PRO_PLUS") return record;
  return {
    installId,
    approved: true,
    plan: "PRO_PLUS",
    expiresAt: FREE_THROUGH_KST,
    isBlocked: false,
    graceHours: 0,
    serverMessage: FREE_NOTICE,
  };
}

function entitlementKey(installId: string) {
  return `driver-hub:entitlement:${installId}`;
}

function getKvClient() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_READ_ONLY_TOKEN || process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    throw new Error("KV_REST_API_URL and a KV REST API token are required");
  }

  return createClient({ url, token });
}

function defaultEntitlement(installId: string): EntitlementRecord {
  return {
    installId,
    approved: false,
    plan: "BASIC",
    expiresAt: "",
    isBlocked: false,
    graceHours: 0,
    serverMessage: "승인되지 않은 기기 승인 코드입니다.",
  };
}

function normalizeEntitlement(value: unknown, installId: string): EntitlementRecord {
  if (typeof value === "string") {
    try {
      return normalizeEntitlement(JSON.parse(value), installId);
    } catch {
      return defaultEntitlement(installId);
    }
  }

  if (!value || typeof value !== "object") {
    return defaultEntitlement(installId);
  }

  const record = value as Partial<EntitlementRecord>;
  const plan = typeof record.plan === "string" && VALID_PLANS.has(record.plan)
    ? record.plan as DriverPlan
    : "BASIC";

  return {
    installId: typeof record.installId === "string" && record.installId.trim()
      ? record.installId
      : installId,
    approved: record.approved === true,
    plan,
    expiresAt: typeof record.expiresAt === "string" ? record.expiresAt : "",
    isBlocked: record.isBlocked === true,
    graceHours: typeof record.graceHours === "number" && Number.isFinite(record.graceHours)
      ? Math.max(0, Math.floor(record.graceHours))
      : 0,
    serverMessage: typeof record.serverMessage === "string" ? record.serverMessage : "",
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const installId = searchParams.get("installId")?.trim();

  if (!installId) {
    return NextResponse.json(
      { error: "installId is required" },
      { status: 400 }
    );
  }

  try {
    const kv = getKvClient();
    const saved = await kv.get<EntitlementRecord>(entitlementKey(installId));
    const record = normalizeEntitlement(saved, installId);
    return NextResponse.json(applyRecruitmentPeriod(installId, record, Date.now()), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("[DRIVER_HUB_ENTITLEMENT] GET failed", error);
    return NextResponse.json(
      { error: "entitlement_lookup_failed" },
      { status: 500 }
    );
  }
}
