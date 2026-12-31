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

test("450의 전국 지원 범위를 공개 첫 화면·공지·449 비교에 표시한다", () => {
  const page = v => renderToStaticMarkup(load("app/driver-hub/page.tsx", v, "members").default());
  const html = page(450);
  const header = html.split("</header>")[0];
  const notice = html.split('id="notice"')[1].split("</section>")[0];
  const updates = html.split('id="updates"')[1].split("</details>")[0];
  assert.match(header, /<h1[^>]*>QAgent Driver Hub 450.*전국 서비스 확대.*<\/h1>/);
  assert.match(header, /전국 도착지의 주소와 지역 등급.*복귀 지역/);
  assert.match(notice, /전국 서비스 확대.*선택하지 않은 곳도.*실운행 검증은 완료되지.*보장하지.*href="#updates"/);
  assert.match(updates.split("<details")[0], /449 대비.*전국 서비스 확대.*서울·경기·인천.*450에서는.*전국/);
  for (const v of [449, 450]) for (const note of data.releaseNotes[v]) assert.ok(updates.includes(note));
  assert.doesNotMatch(page(449), /전국 서비스 확대/);
});

for (const v of [449, 450]) {
  test(`버전 ${v}에 맞춰 사용법, 이력, 검색 설명, 개인정보, 상담을 함께 전환한다`, () => {
    const html = renderToStaticMarkup(load("app/driver-hub/page.tsx", v).default());
    const privacy = renderToStaticMarkup(load("app/privacy/page.tsx", v).default());
    const meta = load("app/driver-hub/layout.tsx", v).generateMetadata();
    const { driverHubAnswer } = load("lib/driver-hub-chat.ts", v);
    const reply = driverHubAnswer("company", "Driver Hub 수락과 승인 상태 문의");
    assert.ok(meta.description.includes("공개 버전 " + v));
    assert.ok(html.includes("버전 " + v + " · 현재 공개"));
    assert.ok(html.includes("승인 상태 새로고침"));
    assert.ok(privacy.includes("설치 식별자"));
    assert.ok(reply.includes("공개 버전은 " + v));
    assert.ok(reply.includes(data.supportEmail));
    for (const text of [html, privacy, meta.description, reply]) {
      assert.ok(text.includes(data.freeHeadline));
      assert.ok(text.includes(data.freeNotice));
      assert.doesNotMatch(text, /1월 31일|2월 1일|2027-02-01|영구 무료|평생 무료/);
    }
    assert.match(driverHubAnswer("company", "오프라인에서 만료되나요?", "Driver Hub"), /승인 정보의 유효 기한/);
    assert.match(driverHubAnswer("driver", "유료 이용권 환불"), /계약 기간과 환불 기준/);
    assert.equal(driverHubAnswer("machinecare", "Driver Hub"), null);
    assert.equal(driverHubAnswer("company", "일반 문의"), null);
    assert.ok(driverHubAnswer("company", "입금할까요?", "Driver Hub").includes("입금 없이"));
    assert.doesNotMatch(html, /docs\.google|forms\.gle|최근 판정|무료 베타 신청|451/);
    for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="' + match[1] + '"'));
    assert.equal(html.split("Google Play 설치·업데이트 · 공개 버전 " + v).length, 3);
    assert.match(html, /광고·제휴 문의/);
    if (v === 449) {
      const current = html.replace(/<aside[^>]*>[\s\S]*?<\/aside>/, "");
      const preview = html.split('<aside')[1].split('</aside>')[0];
      assert.ok(html.indexOf('<aside') < html.indexOf('id="installation"'));
      assert.match(meta.description, /450 심사 중/);
      assert.match(preview, /지금 설치할 수 있는 버전은 449/);
      assert.doesNotMatch(preview, /href=|배포 완료/);
      const answer = driverHubAnswer("company", "450 변경사항", "Driver Hub");
      for (const part of [preview, answer]) {
        assert.match(part, /450은 Google Play에 제출되어 심사 중/);
        assert.ok(part.includes(data.previewSafety450));
        for (const note of data.releaseNotes[450]) assert.ok(part.includes(note));
      }
      assert.doesNotMatch(current + reply, /한 번 눌러|331MB/);
      assert.match(html, /450 · Google Play 심사 중/);
      assert.match(privacy, /450 \(심사 중\)/);
    } else {
      assert.doesNotMatch(html + privacy + reply + meta.description, /심사 중|#preview/);
      assert.match(html, /449 · 이전 공개 버전/);
      for (const part of [html, privacy, reply]) assert.match(part, /한 번 눌러 같은 콜 수락/);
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

for (const v of [449,450]) {
  test("웹 회원 전환 후 공개 경로와 회원 자료를 분리한다 " + v, () => {
    const page = mode => renderToStaticMarkup(load("app/driver-hub/page.tsx", v, mode).default());
    const html = page("members");
    const pilot = page("pilot");
    const { driverHubAnswer } = load("lib/driver-hub-chat.ts", v, "members");
    const faq = driverHubAnswer("company", "Driver Hub 설치 권한과 사용법");
    const privacy = renderToStaticMarkup(load("app/privacy/page.tsx",v,"members").default());
    for (const part of [html,faq]) {
      assert.ok(part.includes(data.playUrl));
      assert.ok(part.includes(data.freeNotice));
      assert.doesNotMatch(part, /불빛 표시 설정|다른 앱 위에 그리기 허용|실행 재개|하차 후 복귀|승인 상태 새로고침/);
    }
    assert.match(html,/회원가입/);
    assert.match(html,/로그인/);
    assert.match(html,/driver-hub\/members/);
    assert.match(privacy,/id="driver-web"/);
    assert.match(pilot,/다른 앱 위에 그리기 허용/);
    assert.match(pilot,/불빛 표시 설정/);
    assert.match(pilot,/driver-hub\/account/);
    assert.equal(driverHubAnswer("machinecare", "Driver Hub"), null);
  });
}
