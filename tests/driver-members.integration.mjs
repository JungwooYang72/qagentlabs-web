// Run with node tests/driver-members.integration.mjs after next build.
// Only the loopback server receives requests. No mail or KV traffic leaves this process.
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import { randomBytes } from "node:crypto";
const originalFetch = global.fetch;
const db = new Map();
const mail = [];
const unexpected = [];
const origin = "https://members.example.invalid";
const redisUrl = "https://example-test.upstash.io";
const sessionName = "__Host-driver-session";
const challengeName = "__Host-driver-challenge";
const details = ["불빛 표시 설정", "다른 앱 위에 그리기 허용", "고용보험 경력 누락"];
let outage = false;
Object.assign(process.env, {
  NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1", DRIVER_MEMBER_ORIGIN: origin,
  DRIVER_MEMBER_MODE: "members",
  DRIVER_MEMBER_SECRET: randomBytes(32).toString("hex"), DRIVER_MEMBER_KV_URL: redisUrl,
  DRIVER_MEMBER_KV_TOKEN: "test", DRIVER_MEMBER_MAIL_KEY: "test",
  DRIVER_MEMBER_FROM: "test@example.invalid", DEEPSEEK_API_KEY: "",
});
global.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" ? input : input.url ?? input);
  if (url.hostname === "127.0.0.1") return originalFetch(input, init);
  if (url.origin === redisUrl) {
    if (outage) return new Response("", { status: 503 });
    const [cmd, k, v, ...args] = JSON.parse(init.body);
    let result;
    if (cmd === "EVAL") {
      result = (db.get(args[0]) ?? 0) + 1;
      db.set(args[0], result);
    } else if (cmd === "SET") {
      result = args.includes("NX") && db.has(k) ? null : "OK";
      if (result) db.set(k, v);
    } else if (cmd === "DEL") result = +db.delete(k);
    else {
      assert.ok(["GET","GETDEL"].includes(cmd));
      result = db.get(k) ?? null;
      if (cmd === "GETDEL") db.delete(k);
    }
    return Response.json({ result });
  }
  if (url.href === "https://api.resend.com/emails") {
    const msg = JSON.parse(init.body);
    assert.ok(msg.to[0].endsWith("@example.invalid"));
    mail.push(msg.text.match(/[0-9]{8}/)[0]);
    return Response.json({ id: "simulated" });
  }
  unexpected.push(url.origin);
  throw Error("External request blocked");
};

const { default: next } = await import("next");
const app = next({ dev: false, hostname: "127.0.0.1" });
const server = http.createServer(app.getRequestHandler());
const api = "/api/driver-hub/members/";
const account = "/api/driver-hub/account";
const page = "/driver-hub/members";
const signup = { action: "signup", consent: "driver-web-v1", email: "new@example.invalid" };
const login = { action: "login", email: signup.email };
let base;
function clean(text, source) {
  for (const marker of details) {
    assert.ok(!text.includes(marker) && !text.toLowerCase().includes(encodeURIComponent(marker).toLowerCase()) &&
      !text.toLowerCase().includes(marker.replace(/[^\x00-\x7F]/g, ch => "\\u" + ch.charCodeAt(0).toString(16))), source);
  }
}
async function call(path, status, cookie = "", data, extra = {}) {
  const res = await originalFetch(base + path, {
    redirect: "manual", headers: { cookie, origin, "content-type": "application/json", ...extra },
    method: data ? "POST" : "GET", body: data && JSON.stringify(data),
  });
  const text = await res.text();
  assert.equal(res.status, status, path + " status " + res.status);
  if (path.startsWith(api) || path === account || path === page) assert.match(res.headers.get("cache-control"), /no-store/);
  return { text, res };
}
function cookieFor(r, name) {
  const line = r.res.headers.getSetCookie().find(s => s.startsWith(name + "="));
  assert.ok(line);
  for (const attr of [/HttpOnly/i, /Secure/i, /SameSite=Lax/i, /Path=\//]) assert.match(line, attr);
  assert.doesNotMatch(line, /Domain=/i);
  return line.split(";")[0];
}
async function sign(body, status = 200) {
  const challenge = cookieFor(await call(account, 200, "", body), challengeName);
  const verify = { action: "verify", code: mail.at(-1) };
  await call(account, 403, "", verify);
  const result = await call(account, status, challenge, verify);
  await call(account, 403, challenge, verify);
  if (status === 200) return cookieFor(result, sessionName);
  assert.ok(!result.res.headers.getSetCookie().some(x => x.startsWith(sessionName + "=")));
}
async function denied(cookie, status) {
  for (const resource of ["installation", "usage", "driver-info", "rag"]) {
    clean((await call(api + resource, status, cookie, resource === "rag" ? { query: "문의" } : undefined)).text, resource);
  }
  await call("/api/chat", status, cookie, { service: "driver", messages: [{role:"user",content:"설치 안내"}] });
  const response = await call(page, status === 401 ? 307 : 200, cookie);
  clean(response.text, "member page");
  if (status === 401) assert.match(response.res.headers.get("location"), /driver-hub\/account/);
}
function row(type, emailIndex = 0) {
  return [...db.keys()].filter(k => k.includes(":" + type + ":"))[emailIndex];
}
async function run() {
  await app.prepare();
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  base = "http://127.0.0.1:" + server.address().port;
  const publicPage = (await call("/driver-hub", 200)).text;
  clean(publicPage,"public");
  for (const label of ["play.google.com/store/apps/details", "회원가입", "로그인", "현재 무료", "심사 중"]) assert.ok(publicPage.includes(label));
  for (const url of ["/driver-hub/account", "/driver-hub/account?mode=signup", "/privacy", "/terms"]) clean((await call(url, 200)).text, url);
  clean((await call("/driver-hub", 200, "", undefined, { RSC: "1" })).text, "RSC");
  const rsc = await originalFetch(base + page,{headers:{RSC:"1"},redirect:"manual"});
  assert.ok([200,307].includes(rsc.status));
  clean(await rsc.text(),"direct members RSC");
  assert.match((await call("/driver-hub/account?mode=signup",200)).text,/자동 승인/);
  clean((await call("/api/chat", 200, "", {service:"company",messages:[{role:"user",content:"Driver Hub 사용법 설치"}]})).text, "public FAQ");
  await denied("", 401);
  await denied(sessionName + "=" + "a".repeat(64) + "; approved=true; plan=PRO_PLUS", 401);
  await call(account, 403, "", signup, { origin: "https://untrusted.invalid" });
  await call(account, 400, "", { ...signup, consent: "" });
  await sign(login, 403);
  assert.equal(row("member"), undefined);
  const first = await sign(signup);
  const key = row("member");
  const member = JSON.parse(db.get(key));
  assert.equal(member.state, "active");
  assert.ok(!JSON.stringify([...db]).includes(signup.email));
  const content = (await call(page, 200, first)).text;
  for (const marker of details) assert.ok(content.includes(marker));
  for (const resource of ["installation", "usage", "driver-info"]) {
    const r = await call(api + resource, 200, first);
    assert.ok(JSON.parse(r.text).items.length > 1);
  }
  const topics = JSON.parse((await call(api + "driver-info",200,first)).text).items;
  assert.equal(topics.length,15);
  for (const [title, scope] of topics) {
    const r = JSON.parse((await call(api+"rag",200,first,{query:title})).text);
    assert.equal(r.title,title);
    assert.ok(r.answer && r.source && scope.includes(r.scope) && r.reviewed === "2026-12-30");
    assert.match(r.url,/^https:\/\//);
    assert.doesNotMatch(JSON.stringify(r),/cafe\.|카페|source-map|jsonl|댓글|@|내부용/);
  }
  for (const query of ["서울 쉼터 010-0000-0000","a@example.invalid","김가상 기사님","12가3456","승인코드","주소 테스트로 77","카톡 아이디","옛 닉네임","x".repeat(181)]) {
    const r = await call(api+"rag",400,first,{query});
    assert.ok(!r.text.includes(query));
  }
  for (const query of ["카페 원문","450 수락","451","보험금 지급 여부","실시간 경기 막차","미확인 자료","전체 목록","현장 경험","공차 수익","내부자료"]) {
    assert.equal(JSON.parse((await call(api+"rag",200,first,{query})).text).answer,null);
  }
  await call(api+"rag",403,first,{query:"449"},{origin:"https://bad.invalid"});
  for (const [query,part] of [["449 콜 선택은?", "449"],["고속도로에서 견인하려면", "견인"],["아이폰에서 다른 앱을 보면", "아이폰"],["일곱 시 넘어서 환승하면","환승"]]) {
    assert.ok(JSON.parse((await call(api+"rag",200,first,{query})).text).title.includes(part));
  }
  console.log("PASS 15 source-backed answers, 9 privacy/input checks, 10 abstentions, 4 conversational queries");
  await call(account, 200, first, { action: "logout" });
  await denied(first,401);
  const session = await sign(login);
  await call(api + "usage", 200, session);
  console.log("PASS anonymous, direct access, consent, CSRF, email proof, one-time codes, new + returning member, logout, RAG isolated");
  for (const patch of [{state:"pending"},{state:"withdrawn"},{state:"suspended"},{verified:false},{expires:Date.now()-1},{expires:"invalid"},{revision:"b".repeat(64)}]) {
    db.set(key, JSON.stringify({ ...member, ...patch }));
    await denied(session,403);
    if (patch.state === "withdrawn") {
      await sign(signup, 403);
      assert.equal(JSON.parse(db.get(key)).state, "withdrawn");
    }
  }
  db.delete(key);
  await denied(session,403);
  db.set(key,JSON.stringify(member));
  outage = true;
  await denied(session,503);
  outage = false;
  const sk = row("session");
  db.set(sk,JSON.stringify({...JSON.parse(db.get(sk)),until:Date.now()-1}));
  await denied(session,401);
  const pending = { ...signup, email: "pending@example.invalid" };
  await sign(pending);
  const pendingKey = row("member",1);
  db.set(pendingKey, JSON.stringify({...JSON.parse(db.get(pendingKey)),state:"pending"}));
  await sign(pending,403);
  assert.equal(JSON.parse(db.get(pendingKey)).state,"pending");
  const bad = cookieFor(await call(account,200,"",login),challengeName);
  await call(account,403,bad,{action:"verify",code:"00000000"});
  await call(account,403,bad,{action:"verify",code:mail.at(-1)});
  await call(account,429,"",login);
  console.log("PASS approval, withdrawal, expiry, missing account, outage, revocation, wrong code, throttling");
  let count = 0;
  for (const dir of [".next/static","public"]) {
    for (const name of fs.readdirSync(dir,{recursive:true})) {
      if (/\.(js|map|json|html|txt|csv|md|rsc|jsonl)$/i.test(name)) {
        const file = dir + "/" + name;
        clean(fs.readFileSync(file,"utf8"), file);
        count++;
      }
    }
  }
  assert.ok(count > 0);
  const answers = fs.readFileSync("src/lib/driver-answers.ts","utf8");
  for(const name of fs.readdirSync(".next/static",{recursive:true}).filter(n=>n.endsWith(".js"))) {
    const text = fs.readFileSync(".next/static/"+name,"utf8");
    for(const match of answers.matchAll(/"answer": "([^"]+)"/g)) assert.ok(!text.includes(match[1]),name);
  }
  assert.deepEqual(unexpected,[]);
  console.log("PASS static file scan", count, "files, no external requests");
}
run().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
