import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { randomBytes } from "node:crypto";
import fs from "node:fs";

test("RAG holds, observation order, cutoff, settlement and Seoul midnight",async t=>{
const db=new PGlite();
t.after(()=>db.close());
for(const name of ["001-members","002-rag","003-rag-safety"]) await db.exec(fs.readFileSync("db/driver-web/"+name+".sql","utf8"));
const one=async(sql,params=[]) => (await db.query(sql,params)).rows[0];
const key=()=>randomBytes(32).toString('hex');
const member=key(),session=key(),rev=key();
await db.query("INSERT INTO driver_web.members(id,revision,state,verified,consent) VALUES($1,$2,'active',true,'driver-web-v1')",[member,rev]);
await db.query("INSERT INTO driver_web.sessions VALUES($1,$2,$3,now()+interval '2 hours')",[session,member,rev]);
await db.exec("UPDATE driver_web.rag_control SET enabled=true");
const reserve=async(ticket)=> (await one("SELECT driver_web.rag_reserve($1,'driver-web-v1',$2,$3) AS code",[session,key(),ticket])).code;
const finish=async(ticket,result,balance=null,unit=null,input=0,output=0)=> (await one("SELECT driver_web.rag_finish($1,$2,$3,$4,$5,$6) AS code",[ticket,result,input,output,balance,unit])).code;
const a=key(),b=key(),c=key();

const set=sql=>db.exec(sql);
const report=()=>one("SELECT * FROM driver_web.rag_report ORDER BY day DESC LIMIT 1");
assert.equal(await reserve(a),200);
assert.equal(await reserve(b),200);
assert.equal(await reserve(c),200);
assert.equal(await reserve(key()),429);
for (const params of [[null],["ok",null,null,null,0],["ok",null,null,0,null],["hold",null,"USD"],["hold",1,null],["hold","NaN","USD"]]){
  assert.equal(await finish(a,...params),400);
}
assert.equal((await report()).unsettled,3);
assert.equal(await finish(a,"hold","0.012","USD"),200);
assert.equal(await finish(a,"hold",1,"USD"),409);
assert.equal(await finish(b,"hold","0.012","USD"),402);
assert.equal(await finish(b,"low"),200);
assert.equal(await finish(c,"hold","0.014","USD"),200);
assert.equal(await finish(c,"ok",1,"USD",100,10),200);
assert.equal(await finish(a,"ok",2,"USD",100,10),200);
assert.equal(await finish(a,"ok"),409);
const row=await report();
assert.equal(+row.balance,0.014);
assert.equal(row.answered,2);
assert.equal(row.unsettled,0);
assert.equal(row.low_balance,1);
assert.equal(row.prompt_tokens,200);
assert.equal(row.completion_tokens,20);
assert.ok(row.balance_checked_at);
await set("TRUNCATE driver_web.rag_day,driver_web.rag_slots");
assert.equal(await reserve(a),200);
assert.equal(await finish(a,"hold","0.11999999999999999999","CNY"),402);
assert.equal(await finish(a,"low"),200);
assert.equal(await reserve(b),200);
assert.equal(await finish(b,"hold","0.12","CNY"),200);
await set("UPDATE driver_web.rag_slots SET day=day-1; UPDATE driver_web.rag_day SET day=day-1");
assert.equal(await reserve(c),200);
assert.equal(await finish(c,"hold","0.12","CNY"),402);
assert.equal(await finish(b,"ok",null,null,4096,480),200);
const old=await one("SELECT * FROM driver_web.rag_report ORDER BY day LIMIT 1");
assert.equal(old.answered,1);
assert.equal(+old.usage_usd_peak,0.0018048);
assert.equal(old.unsettled,0);
assert.equal((await report()).answered,0);
await set("UPDATE driver_web.rag_control SET enabled=false");
assert.equal(await finish(c,"hold",1,"USD"),403);
assert.equal(await reserve(key()),403);
assert.equal(await finish(c,"cancelled"),200);
assert.equal((await report()).unsettled,0);
await set("SET ROLE driver_member_web");
for (const table of ["rag_report","rag_slots","rag_day","rag_control"]) {
  await assert.rejects(db.query("SELECT * FROM driver_web."+table),/permission denied/);
}
});
