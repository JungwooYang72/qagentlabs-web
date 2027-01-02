import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import { renderToStaticMarkup } from "react-dom/server";
import { releaseState } from "../src/lib/driver-hub-state.mjs";

const require = createRequire(import.meta.url);
const data = require("../src/content/driver-hub.json");

function load(file, version, mode = 'off') {
  const source = readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } });
  const exports = {};
  function resolve(id) {
    if (id === "server-only") return {};
    if (id.endsWith("/driver-members")) return { memberMode: () => mode };
    if (id === "./Guide") return load("app/driver-hub/Guide.tsx", version, mode);
    if (id === "@/lib/driver-guide") return load("lib/driver-guide.ts", version, mode);
    if (id.endsWith("/driver-hub-release")) return {
      driverHubReleaseState: () => releaseState({ ...data, publicVersion: version, submittedVersion: 450 }),
    };
    if (id === "@/lib/driver-hub") return load("lib/driver-hub.ts", version);
    if (id === "@/lib/company") return load("lib/company.ts", version);
    return require(id);
  }
  new Function("require", "exports", outputText)(resolve, exports);
  return exports;
}

for (const v of [449, 450]) {
  test("공개 소개와 회원용 자료를 모든 운영 모드에서 분리한다 " + v, () => {
    for (const mode of ["members","pilot","off"]) {
      const html = renderToStaticMarkup(load("app/driver-hub/page.tsx", v, mode).default());
      const meta = load("app/driver-hub/layout.tsx", v, mode).generateMetadata();
      const { driverHubAnswer } = load("lib/driver-hub-chat.ts", v, mode);
      const reply = driverHubAnswer("company", "Driver Hub 450 버전 변경사항, 설치 권한과 사용법");
      assert.equal(driverHubAnswer("machinecare", "Driver Hub"), null);
      assert.equal(driverHubAnswer("company", "일반 문의"), null);
      assert.ok(meta.description.includes("공개 버전 " + v));
      assert.ok(reply.includes("공개 버전은 " + v));
      for (const text of [meta.description, html, reply]) {
        assert.ok(text.includes(data.freeHeadline) && text.includes(data.freeNotice));
        for (const note of Object.values(data.releaseNotes).flat()) assert.ok(!text.includes(note));
        assert.doesNotMatch(text, /449 대비|최신 운영 공지|전에 받은 신청|한 번 눌러|미리보기|심사 중|불빛 표시 설정|다른 앱 위에 그리기 허용|실행 재개|승인 상태 새로고침|331MB|451|88개|1월 31일|2월 1일|영구 무료|평생 무료|cafe\.naver|forms\.gle/);
      }
      for (const part of [html, reply]) {
        assert.ok(part.includes(data.playUrl) && part.includes(data.supportEmail));
      }
      for (const label of ["회원가입","로그인","회원 자료 열기","기능별 사용법","기사 실무정보","챗봇","안전한 장소에 정차","/privacy","/refund","/terms","/driver-hub/account?mode=signup","/driver-hub/members"]) assert.ok(html.includes(label), label);
      assert.doesNotMatch(html, /id="(usage|notice|updates|installation|faq|driver-info)"/);
      assert.equal(html.includes("전국 서비스 확대"), v === 450);
      if (v === 450) {
        assert.match(html, /<h1[^>]*>QAgent Driver Hub 450.*전국 서비스 확대.*<\/h1>/);
        assert.ok(html.includes(data.coverage450.summary) && html.includes(data.coverage450.limits));
      }
    }
  });

  test("회원 공지와 사용법은 공개 버전에 맞추고 법적 안내는 공개한다 " + v, () => {
    const bulletin = renderToStaticMarkup(load("app/driver-hub/members/MemberBulletin.tsx",v).default());
    const guide = renderToStaticMarkup(load("app/driver-hub/Guide.tsx",v).default());
    const privacy = renderToStaticMarkup(load("app/privacy/page.tsx",v,"members").default());
    for (const label of ["최신 운영 공지","전에 받은 신청","승인 상태 새로고침","버전 " + v + " · 현재 공개",data.freeHeadline,data.freeNotice]) assert.ok(bulletin.includes(label),label);
    for (const note of Object.values(data.releaseNotes).flat()) assert.ok(bulletin.includes(note));
    assert.match(guide,/다른 앱 위에 그리기 허용/);
    assert.match(guide,/불빛 표시 설정/);
    assert.match(privacy,/id="driver-web"/);
    assert.match(privacy,/설치 식별자/);
    assert.ok(privacy.includes(data.freeNotice));
    if (v === 449) {
      assert.match(bulletin,/450 · Google Play 심사 중.*지금 설치할 수 있는 버전은 449/);
      assert.doesNotMatch(guide + bulletin.replace(/<aside.*?<\/aside>/, ""),/전국 서비스 확대|한 번 눌러|331MB/);
      assert.match(privacy,/450 \(심사 중\)/);
    } else {
      assert.match(bulletin,/전국 서비스 확대.*선택하지 않은 곳도.*449 대비.*서울·경기·인천.*450에서는.*전국.*449 · 이전 공개 버전/);
      assert.doesNotMatch(bulletin + guide + privacy,/심사 중|#preview/);
      assert.match(guide,/기능별 설정 안내/);
      for (const part of [guide, bulletin, privacy]) assert.match(part,/한 번 눌러 같은 콜 수락/);
    }
  });
}

test("과거 베타 신청은 외부로 전송하지 않고 일반 문의의 매핑을 보존한다", async t => {
  const { POST } = load("app/api/contact/route.ts");
  const post = body => POST(new Request("http://localhost/api/contact", {method: "POST", body: JSON.stringify(body)}));
  const calls = t.mock.method(globalThis, "fetch", async () => new Response("응답이 기록되었습니다"));
  for (const body of [{source:"driver-hub"}, {inquiryType:"beta-apply"}]) {
    assert.equal((await post(body)).status, 410);
  }
  assert.equal((await post({source:"general"})).status, 400);
  assert.equal(calls.mock.callCount(), 0);
  assert.equal((await post({firstName:"test", email:"test@example.invalid", phone:"test", message:"test"})).status, 200);
  assert.equal(calls.mock.callCount(), 1);
  assert.equal(calls.mock.calls[0].arguments[1].body.get("entry.970744273"), "일반 문의 접수");
});
