import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../src/app/api/driver-hub/entitlement/route.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const policy = require("../src/content/driver-hub.json");
const DAY = 86_400_000;
const oldNoon = Date.parse("2027-02-01T12:00:00+09:00");
const installId = "offline-fixture";
const versions = ["", "450", "451"];
const paths = ["installId", "approved", "plan", "expiresAt", "isBlocked", "graceHours", "serverMessage"].sort();

// Exercise GET with the real JSON response and injected time. No network or production KV.
function harness(saved = null) {
  let now;
  const reads = [];
  const kv = { async get(key) {
    reads.push(key);
    if (saved instanceof Error) throw saved;
    return saved;
  } };
  const deps = {
    "@vercel/kv": { createClient: () => kv },
    "@/content/driver-hub.json": policy,
    "next/server": require("next/server"),
  };
  const exports = {};
  class Clock extends Date { static now() { return now; } }
  const env = { KV_REST_API_URL: "https://unused.invalid", KV_REST_API_READ_ONLY_TOKEN: "fixture" };
  new Function("require", "exports", "process", "Date", "console", outputText)(
    id => deps[id], exports, { env }, Clock, { error() {} });
  return { reads, async request(time, version = "", id = installId) {
    now = time;
    const url = new URL("http://localhost/api/driver-hub/entitlement");
    url.searchParams.set("installId", id);
    if (version) url.searchParams.set("versionCode", version);
    return exports.GET(new Request(url));
  } };
}

async function get(h, now, version) {
  const res = await h.request(now, version);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "private, no-store");
  const body = await res.json();
  assert.deepEqual(Object.keys(body).sort(), paths);
  assert.equal(body.installId, installId);
  return body;
}

function assertFree(body, now) {
  assert.equal(body.approved, true);
  assert.equal(body.isBlocked, false);
  assert.equal(body.plan, "PRO_PLUS");
  assert.equal(body.graceHours, 0);
  assert.match(body.expiresAt, /^\d{4}-\d{2}-\d{2}T12:00:00\+09:00$/);
  const ttl = Date.parse(body.expiresAt) - now;
  assert.ok(ttl >= 45 * DAY && ttl < 46 * DAY);
  assert.ok(body.serverMessage.includes(policy.freeHeadline));
  assert.ok(body.serverMessage.includes(policy.freeNotice));
  // The Android display adapter uses this prefix/suffix to distinguish a
  // renewable grant from an individually purchased PRO_PLUS entitlement.
  assert.ok(body.serverMessage.startsWith("Driver Hub는 현재 무료입니다."));
  assert.ok(body.serverMessage.endsWith("표시된 날짜는 승인 정보의 갱신 기한입니다. 만료 전 승인 상태를 새로고침하세요."));
  assert.doesNotMatch(body.serverMessage, /1월 31일|2월 1일|종료됩니다|영구|평생/);
}

for (const version of versions) {
  const label = version || "449 (버전 파라미터 없음)";
  test(label + " 무료 승인에 일괄 종료 시각이 없고 한국시간 정오로 계속 갱신된다", async () => {
    const h = harness();
    const times = [
      "2026-12-29T21:25:00+09:00", "2027-01-31T00:00:00+09:00",
      "2027-01-31T23:59:59+09:00", "2027-02-01T00:00:00+09:00",
      "2027-02-01T11:59:59+09:00", "2027-02-01T11:59:59.999+09:00",
      "2027-02-01T12:00:00+09:00", "2027-02-01T12:00:00.001+09:00",
      "2027-02-02T00:00:00+09:00", "2028-02-29T18:00:00+09:00", "2032-12-31T23:59:59+09:00",
    ].map(Date.parse);
    let previous = oldNoon;
    for (const now of times) {
      const body = await get(h, now, version);
      assertFree(body, now);
      assert.ok(Date.parse(body.expiresAt) >= previous);
      previous = Date.parse(body.expiresAt);
    }
    assert.equal(h.reads.length, times.length);
    assert.deepEqual([...new Set(h.reads)], ["driver-hub:entitlement:" + installId]);
  });

  test(label + " 기존 캐시 만료와 온라인 재승인을 구분한다", async () => {
    const h = harness();
    const old = { approved: true, isBlocked: false, expiresAt: "2027-02-01T11:59:59+09:00", graceHours: 0 };
    // EntitlementStatus.isUsable and fallbackAfterFailure require a positive cached time.
    function offline(record, now) {
      const expires = Date.parse(record.expiresAt);
      return record.approved && !record.isBlocked && expires > 0 &&
        now <= expires + record.graceHours * 3600000;
    }
    assert.ok(offline(old, oldNoon - 1000));
    assert.equal(offline(old, oldNoon - 999), false);
    assert.equal(offline(old, oldNoon), false);
    const refreshed = await get(h, oldNoon - DAY, version);
    assert.ok(offline(refreshed, oldNoon));
    assert.equal(refreshed.expiresAt, "2027-03-17T12:00:00+09:00");
    const end = Date.parse(refreshed.expiresAt);
    assert.ok(offline(refreshed, end));
    assert.equal(offline(refreshed, end + 1), false);
    assertFree(await get(h, end + 1, version), end + 1);
    assertFree(await get(h, oldNoon, version), oldNoon);
  });
}

const existing = {
  installId, approved: true, plan: "PREMIUM", expiresAt: "2027-02-01T12:00:00+09:00",
  isBlocked: false, graceHours: 12, serverMessage: "개별 이용권",
};

test("개별 차단은 만료 시각·유예·버전에 관계없이 무료 승인보다 우선한다", async () => {
  for (const version of versions) {
    const blocked = { ...existing, approved: false, isBlocked: true, serverMessage: "제한" };
    for (const now of [oldNoon - DAY, oldNoon, oldNoon + 90 * DAY]) {
      assert.deepEqual(await get(harness(JSON.stringify(blocked)), now, version), blocked);
    }
  }
});

test("상위 등급, 유예와 장기 PRO_PLUS는 유지하고 개별 기한을 다시 쓰지 않는다", async () => {
  for (const plan of ["PREMIUM", "VIP", "MASTER"]) {
    const paid = Object.freeze({ ...existing, plan });
    const h = harness(paid);
    for (const now of [oldNoon - DAY, oldNoon, oldNoon + DAY / 2]) {
      assert.deepEqual(await get(h, now), paid);
    }
    const after = oldNoon + DAY / 2 + 1;
    assertFree(await get(h, after), after);
  }
  const same = { ...existing, plan: "PRO_PLUS", expiresAt: "2028-03-01T12:00:00+09:00" };
  assert.deepEqual(await get(harness(same), oldNoon), same);
});

test("무료 응답은 단기·하위 이용권의 결제·환불 근거인 원본을 변경하지 않는다", async () => {
  for (const plan of ["BASIC", "STANDARD", "PRO_PLUS"]) {
    const saved = { ...existing, plan };
    const before = structuredClone(saved);
    const h = harness(Object.freeze(saved));
    for (const now of [oldNoon - DAY, oldNoon, oldNoon + DAY]) {
      assertFree(await get(h, now), now);
      assert.deepEqual(saved, before);
    }
  }
});

test("식별자 누락과 조회 장애 시 새 무료 승인을 발급하지 않는다", async () => {
  const h = harness(new Error("unavailable"));
  assert.equal((await h.request(oldNoon, "450", " ")).status, 400);
  assert.deepEqual(h.reads, []);
  const unavailable = await h.request(oldNoon);
  assert.equal(unavailable.status, 500);
  assert.deepEqual(await unavailable.json(), { error: "entitlement_lookup_failed" });
});

const appSeconds = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;

for (const version of versions) {
  test(`${version || "449"} 유료 만료 시각의 시간대와 초를 보존하고 소수점 이하는 내림한다`, async () => {
    for (const expiresAt of [
      "2027-04-30T03:00:00.000Z", "2027-04-30T12:00:00.999+09:00",
      "2027-04-29T23:00:00.001-04:00", "2027-04-30T08:30:00.5+05:30",
      "2027-04-30T03:00:00Z", "2027-04-30T12:00:00+09:00",
      "2028-02-29T23:59:59.999Z", "2027-04-30 12:00:00",
    ]) {
      const saved = Object.freeze({ ...existing, expiresAt });
      const contract = Date.parse(expiresAt);
      const grace = saved.graceHours * 3600000;
      const body = await get(harness(saved), oldNoon, version);
      assert.match(body.expiresAt, appSeconds);
      assert.deepEqual({ ...body, expiresAt }, saved);
      const wire = Date.parse(body.expiresAt);
      assert.equal(wire, Math.floor(contract / 1000) * 1000);
      assert.ok(wire > 0 && wire + grace <= contract + grace);
    }
  });
}

test("서버는 원래 밀리초까지 개별 승인과 유예를 판정하고 앱 응답만 변환한다", async () => {
  const expiresAt = "2027-04-30T03:00:00.999Z";
  for (const graceHours of [0, 12]) {
    const saved = Object.freeze({ ...existing, expiresAt, graceHours });
    const through = Date.parse(expiresAt) + graceHours * 3600000;
    const h = harness(JSON.stringify(saved));
    for (const now of [through - 999, through - 998, through]) {
      const body = await get(h, now);
      assert.deepEqual({ ...body, expiresAt }, saved);
      assert.equal(Date.parse(body.expiresAt) + graceHours * 3600000, through - 999);
    }
    assertFree(await get(h, through + 1), through + 1);
    assert.equal(saved.expiresAt, expiresAt);
  }
});

test("PRO_PLUS 개인 기한과 안내는 무료 갱신 안내와 구별하고 차단을 유지한다", async () => {
  const paid = { ...existing, plan: "PRO_PLUS", expiresAt: "2027-07-01T03:00:00.000Z" };
  const blocked = { ...paid, approved: false, isBlocked: true, serverMessage: "개별 차단" };
  for (const version of versions) {
    for (const saved of [paid, blocked]) {
      const body = await get(harness(Object.freeze(saved)), oldNoon, version);
      assert.match(body.expiresAt, appSeconds);
      assert.equal(Date.parse(body.expiresAt), Date.parse(paid.expiresAt));
      assert.deepEqual({ ...body, expiresAt: saved.expiresAt }, saved);
      assert.doesNotMatch(body.serverMessage, /현재 무료|갱신 기한/);
    }
    const empty = { ...blocked, expiresAt: "" };
    assert.deepEqual(await get(harness(empty), oldNoon, version), empty);
    assertFree(await get(harness(), oldNoon, version), oldNoon);
  }
});
