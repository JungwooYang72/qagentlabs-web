import { createClient } from "@vercel/kv";
import { NextResponse } from "next/server";
import { freeHeadline, freeNotice } from "@/content/driver-hub.json";

const VALID_PLANS = new Set(["BASIC", "STANDARD", "PRO_PLUS", "PREMIUM", "VIP", "MASTER"]);

// The free policy has no scheduled end. Release clients require a positive
// expiry for offline use. Refresh the device grant on every successful lookup.
const DAY_MS = 86_400_000;
const KST_NOON_UTC_MS = 3 * 3_600_000;
const OFFLINE_DAYS = 45;
const FREE_NOTICE = `${freeHeadline} ${freeNotice} 표시된 날짜는 승인 정보의 갱신 기한입니다. 만료 전 승인 상태를 새로고침하세요.`;

function renewalTime(now: number) {
  // First Korean noon at least 45 days away. Never expire mid-shift.
  const day = Math.ceil((now - KST_NOON_UTC_MS) / DAY_MS) + OFFLINE_DAYS;
  const date = new Date(day * DAY_MS).toISOString().slice(0, 10);
  return `${date}T12:00:00+09:00`;
}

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

function applyFreeAccess(installId: string, record: EntitlementRecord, now: number): EntitlementRecord {
  if (record.isBlocked) return record;

  const expiresAt = renewalTime(now);
  const paidEnd = Date.parse(record.expiresAt);
  const paidThrough = paidEnd + record.graceHours * 3_600_000;
  if (record.approved && Number.isFinite(paidEnd) && paidEnd > 0 && now <= paidThrough) {
    // Preserve higher tiers, including their contractual grace, and longer
    // equal-tier coverage. Never write the free overlay back to the paid record.
    if (["PREMIUM", "VIP", "MASTER"].includes(record.plan)) return record;
    if (record.plan === "PRO_PLUS" && paidThrough >= Date.parse(expiresAt)) return record;
  }

  return {
    installId,
    approved: true,
    plan: "PRO_PLUS",
    expiresAt,
    isBlocked: false,
    graceHours: 0,
    serverMessage: FREE_NOTICE,
  };
}

// Android 449–451 read fractional ISO seconds as a missing expiry. Keep the
// contract's precision for eligibility, then truncate only the response.
// Rounding up would also extend the end of the client's grace period.
function appExpiry(value: string): string {
  const millis = Date.parse(value);
  if (!Number.isFinite(millis)) return ""; // A block may have no expiry.
  const seconds = value.replace(/\.\d+(?=Z$|[+-]\d{2}:\d{2}$)/, "");
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/.test(seconds)) {
    return seconds;
  }
  // Legacy dates without an offset use the same instant as applyFreeAccess.
  return new Date(millis).toISOString().replace(/\.\d{3}Z$/, "Z");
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
    const grant = applyFreeAccess(installId, record, Date.now());
    return NextResponse.json({ ...grant, expiresAt: appExpiry(grant.expiresAt) }, {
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
