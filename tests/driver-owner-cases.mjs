// Called only from the PGlite + loopback integration harness.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

export async function checkOwnerStats({db, rows, sign, call, signup, login, sessionName, account, setOutage}) {
  const path = "/driver-hub/admin";
  const owner = await sign({...signup, email:"owner@example.invalid"});
  const member = await sign(signup);
  const digest = createHmac("sha256", process.env.DRIVER_MEMBER_SECRET).update(owner.split("=")[1]).digest("hex");
  const [{member_id:id, revision}] = await rows("SELECT member_id,revision FROM driver_web.sessions WHERE digest=$1",[digest]);
  const hidden = async (cookie, status=404, headers={}) => {
    const {text,res} = await call(path,status,cookie,undefined,headers);
    assert.doesNotMatch(text,/조회 기준|최근 28일 가입|오너 계정 포함|owner-report|member_stats|stats_owner|@example.invalid/);
    assert.match(res.headers.get("cache-control"),/no-store/);
    if (headers.RSC) assert.match(text,/NEXT_HTTP_ERROR_FALLBACK;404/);
    if (status===307) assert.match(res.headers.get("location"),/account\?mode=stats/);
  };
  await hidden("",307);
  await hidden(owner); // no designation
  await db.query("INSERT INTO driver_web.stats_owner(member_id,revision) VALUES($1,$2)",[id,revision]);
  await db.exec("SET ROLE driver_member_web");
  await assert.rejects(db.exec("DELETE FROM driver_web.stats_owner"),/permission denied/);
  await assert.rejects(db.exec("INSERT INTO driver_web.stats_owner SELECT true,id,revision FROM driver_web.members"),/permission denied/);
  const query = "SELECT driver_web.member_stats($1,'driver-web-v1') AS report";
  assert.deepEqual((await rows(query,["invalid"]))[0].report,{status:401});
  await db.exec("RESET ROLE");
  await hidden(member);
  await hidden(sessionName+"="+"b".repeat(64)+"; owner=true",307,{authorization:"Bearer fake"});
  await hidden(owner,404,{origin:"https://elsewhere.invalid"});
  await hidden(owner,404,{"sec-fetch-site":"cross-site"});
  await hidden(member,200,{RSC:"1"});
  await call("/api/admin/driver-hub/member-stats",404,member);
  await call(account,403,owner,{action:"logout"},{origin:"https://elsewhere.invalid"});
  setOutage(true);
  await hidden(owner,200);
  setOutage(false);
  const allowed = await call(path,200,owner);
  assert.match(allowed.res.headers.get("cache-control"),/private.*no-store/);
  assert.match(allowed.res.headers.get("x-robots-tag"),/noindex/);
  assert.match(allowed.res.headers.get("content-security-policy"),/frame-ancestors 'none'/);
  assert.match(allowed.text,/최근 28일 가입/);
  assert.match(allowed.text,/오너 계정 포함/);
  const rsc = await call(path,200,owner,undefined,{RSC:"1"});
  for (const payload of [allowed.text,rsc.text]) {
    for (const marker of [id,revision,digest,owner.split("=")[1],process.env.DRIVER_MEMBER_SECRET,"@example.invalid"]) {
      assert.ok(!payload.includes(marker),"identity or credential in response");
    }
  }
  await hidden(member);
  // Pin KST midnight on both sides of all three reporting windows.
  await db.exec(`WITH clock AS (
      SELECT (date_trunc('day',now() AT TIME ZONE 'Asia/Seoul') AT TIME ZONE 'Asia/Seoul') AS k
    )
    INSERT INTO driver_web.members(id,revision,joined_at,state,verified,consent,expires)
    SELECT lpad(n::text,64,'0'),repeat('c',64),k+offset_time,kind,checked,agreement,expiry
    FROM clock CROSS JOIN (VALUES
      (1,interval '0','active',true,'driver-web-v1',NULL::timestamptz),
      (2,interval '-1 microsecond','pending',true,'driver-web-v1',NULL),
      (3,interval '-144 hours','suspended',true,'driver-web-v1',NULL),
      (4,interval '-144 hours -1 microsecond','active',true,'driver-web-v1',now()),
      (5,interval '-648 hours','active',true,'old',NULL),
      (6,interval '-648 hours -1 microsecond','active',true,'driver-web-v1',NULL),
      (7,interval '0','pending',false,'driver-web-v1',NULL),
      (8,interval '0','withdrawn',true,'driver-web-v1',NULL),
      (9,interval '24 hours','active',true,'driver-web-v1',NULL),
      (10,interval '-720 hours','suspended',true,'driver-web-v1',now())
    ) AS fixture(n,offset_time,kind,checked,agreement,expiry)`);
  const {asOf,...actual} = (await rows(query,[digest]))[0].report;
  assert.ok(Number.isSafeInteger(asOf));
  assert.deepEqual(actual,{status:200,total:9,today:3,days7:5,days28:7,active:4,pending:1,suspended:1,expired:2,consent:1});
  await db.exec("DELETE FROM driver_web.members WHERE id=lpad('1',64,'0')");
  assert.equal((await rows(query,[digest]))[0].report.today,2);
  for (const patch of ["state='pending'","state='suspended'","state='withdrawn'","verified=false","consent='old'","expires=now()"]) {
    await db.query("UPDATE driver_web.members SET "+patch+" WHERE id=$1",[id]);
    await hidden(owner);
    await db.query("UPDATE driver_web.members SET state='active',verified=true,expires=NULL,consent='driver-web-v1' WHERE id=$1",[id]);
  }
  await db.query("UPDATE driver_web.sessions SET deadline=now() WHERE digest=$1",[digest]);
  await hidden(owner,307);
  const fresh = await sign({...login,email:"owner@example.invalid"});
  await call(path,200,fresh);
  await call(account,200,fresh,{action:"logout"});
  await hidden(fresh,307);
  await db.query("UPDATE driver_web.members SET revision=repeat('f',64) WHERE id=$1",[id]);
  await hidden(await sign({...login,email:"owner@example.invalid"}));
  await db.query("DELETE FROM driver_web.members WHERE id=$1",[id]);
  assert.equal((await rows("SELECT * FROM driver_web.stats_owner")).length,0);
  await hidden(await sign({...signup,email:"owner@example.invalid"}));
  await db.exec("TRUNCATE driver_web.members,driver_web.sessions,driver_web.stats_owner,driver_web.quotas,driver_web.challenges");
  console.log("PASS owner-only statistics, KST boundaries, status totals, isolation, expiry, outage, logout, rejoin");
}
