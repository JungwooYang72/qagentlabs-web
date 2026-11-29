/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function load(file) {
  if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"));
  const loaded = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  new Function("require", "module", "exports", code)(name => {
    const target = path.resolve(path.dirname(file), name);
    return load(target.endsWith(".json") ? target : target + ".ts");
  }, loaded, loaded.exports);
  return loaded.exports;
}
const { machineCareGuard, machineCareConversationHazardReply, MACHINECARE_PROMPT } = load(path.resolve(__dirname, "../src/lib/machinecare-chat.ts"));

test("customer service answers stay separate from recruitment and explicit partnership routes to its form", () => {
  for (const question of ["다운로드는 어디서 하나요?", "데이터 복구를 상담하고 싶어요", "AI PC도 지원하나요?"]) {
    const answer = machineCareGuard(question, "pc", false, true);
    assert.equal(typeof answer, "string");
    assert.doesNotMatch(answer, /모집|inquiry=partner/);
  }
  assert.match(machineCareGuard("무료 고객판 다운로드는 어디서 하나요?", "pc", false, true), /\/machinecare.*Windows 11 x64/);
  assert.equal(machineCareGuard("노트북 전문 수리가 필요한데 부팅이 안 돼요", "pc", false, true), null);
  assert.match(machineCareGuard("전문 데이터 복구 제휴 문의", "pc", false, true), /inquiry=partner/);
  assert.doesNotMatch(MACHINECARE_PROMPT, /PC·노트북 부품 공급, 노트북 전문 수리, 전문 데이터 복구/);
});

test("intake and AI PC answers retain consent, uncertainty and separate service boundaries", () => {
  const intake = machineCareGuard("데이터 복구와 본사 입고 절차", "pc", false, true);
  for (const text of ["동의", "견적", "반환", "보장하지 않습니다", "포맷·자료 삭제"]) assert.ok(intake.includes(text));
  const aiPc = machineCareGuard("AI PC 지원", "pc", false, true);
  for (const text of ["준비", "실제 기기 검증", "별개"]) assert.ok(aiPc.includes(text));
});

test("physical risk takes precedence over routine routes", () => {
  for (const question of [
    "PC에서 타는 냄새가 나요",
    "PC에서 타는 냄새가 나요. 무료 점검을 내려받으면 되나요?",
    "PC에서 연기가 나는데 출장 요금은 얼마인가요?",
    "노트북에서 탄 냄새가 나고 콜백 신청을 하고 싶어요",
    "AI PC 전원에서 스파크가 튀어요",
    "연기는 없는데 타는 냄새가 납니다. 다운로드할까요?",
    "아까 연기가 났는데 지금은 안 나요. 무료 점검을 받아도 되나요?",
  ]) {
    const answer = machineCareGuard(question, "pc", false, true);
    assert.match(answer, /^기기 사용을 즉시 중단하세요/, question);
    assert.doesNotMatch(answer, /다운로드|\/machinecare\/visit|콜백 접수/, question);
  }
  assert.match(machineCareGuard("PC에서 연기가 나요", "partner", false), /^기기 사용을 즉시 중단하세요/);
});

test("routine downloads and fees remain available when no hazard is reported", () => {
  for (const question of [
    "무료 점검을 다운로드하고 싶어요",
    "연기는 안 나요. 무료 점검을 다운로드하고 싶어요",
    "예전 점검 기록의 연기 항목은 문제없음으로 나와요. 다운로드는 어디서 하나요?",
  ]) {
    assert.match(machineCareGuard(question, "pc", false), /Windows 11 x64/, question);
  }
  assert.match(machineCareGuard("출장 요금은 얼마인가요?", "pc", false), /\/machinecare\/visit/);
  assert.match(machineCareGuard("출장 연기 때문에 요금이 바뀌나요?", "pc", false), /\/machinecare\/visit/);
});

test("common hazard reports remain urgent despite variation in spelling or phrasing", () => {
  for (const question of [
    "PC에서 탄내가 나는데 다운로드할까요?",
    "PC에서 연기가 많이 나요. 무료 점검을 내려받으면 되나요?",
    "PC에서 연기가 없어지지 않고 계속 나요. 출장 요금은 얼마인가요?",
    "연기는 없어요, 불꽃이 심하게 튀어요. 요금은요?",
    "연기가 나지는 않는데 탄 냄새가 심해요",
    "PC에서 연기가 났는데 지금은 안 나요. 다운로드할까요?",
  ]) {
    assert.match(machineCareGuard(question, "pc", false), /^기기 사용을 즉시 중단하세요/, question);
  }
});

test("explicit denials and postponed visits do not trigger physical hazard guidance", () => {
  for (const question of [
    "스파크가 튀지는 않아요",
    "연기가 나는 건 아니에요",
    "연기가 전혀 없다",
    "탄내는 안 나요",
  ]) {
    assert.equal(machineCareGuard(question, "pc", false), null, question);
    assert.match(machineCareGuard(question + ". 출장 요금은 얼마인가요?", "pc", false), /\/machinecare\/visit/, question);
  }
  assert.equal(machineCareGuard("출장 연기?", "pc", false), null);
});

test("company device names and one related follow-up get the same safety priority", () => {
  assert.match(machineCareConversationHazardReply("company", "맥북에서 연기가 나요"), /^기기 사용을 즉시 중단하세요/);
  assert.equal(machineCareConversationHazardReply("company", "공연에서 연기가 많이 나요"), null);
  const previous = "맥북에서 연기가 많이 나요";
  for (const source of ["machinecare", "company"]) {
    assert.match(machineCareConversationHazardReply(source, "그럼 다운로드는 어디서 하나요?", previous), /^기기 사용을 즉시 중단하세요/);
    assert.match(machineCareConversationHazardReply(source, "연기는 이제 안 나는데 다시 켜도 될까요?", previous), /^기기 사용을 즉시 중단하세요/);
    assert.equal(machineCareConversationHazardReply(source, "다른 노트북에 다운로드하려고요", previous), null);
    assert.equal(machineCareConversationHazardReply(source, "수리 기사가 사용해도 된다고 확인했어요. 다운로드는 어디서 하나요?", previous), null);
    assert.match(machineCareConversationHazardReply(source, "수리 기사가 사용해도 된다고 확인하진 않았어요. 다운로드는 어디서 하나요?", previous), /^기기 사용을 즉시 중단하세요/);
  }
  assert.equal(machineCareConversationHazardReply("driver", "맥북에서 연기가 나요", previous), null);
});
