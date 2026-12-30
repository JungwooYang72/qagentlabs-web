"use client";

import { useState } from "react";
import { privateQuestion } from "@/lib/driver-question";

type Answer = { kind: string; title: string; scope: string; reviewed: string; answer: string; evidence: { url: string; source: string; scope: string }[] };

export default function MemberSearch({ topics }: { topics: string[][] }) {
  const [filter, setFilter] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<(Answer & { sections?: Answer[]; intro?: string }) | null>(null);
  const [previous, setPrevious] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function search(text: string, fromTopic = false) {
    if (busy) return;
    setAnswer(null);
    if (!text.trim() || privateQuestion(text)) {
      setStatus("개인정보 없이 주제만 입력하세요.");
      return;
    }
    setBusy(true);
    setStatus("공식 자료를 확인하고 있습니다.");
    try {
      const result = await fetch("/api/driver-hub/members/rag", {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text, previous: fromTopic ? undefined : previous || undefined }),
      });
      if ([401,403].includes(result.status)) { location.replace("/driver-hub/account"); return; }
      if (result.status === 400) { setStatus("개인정보 없이 주제만 입력하세요."); return; }
      if (!result.ok) throw Error();
      const data = await result.json();
      setAnswer(data.answer ? data : null);
      if (data.answer) { setPrevious(topics.some(([title])=>title===data.title)?data.title:""); setQuestion(""); }
      setStatus(data.answer ? "" : "어떤 앱에서 어떤 문제가 생겼나요? 확인할 수 있는 주제를 아래에서 선택해 주세요.");
    } catch { setStatus("자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."); }
    finally { setBusy(false); }
  }
  return <section id="driver-info" className="scroll-mt-20 my-8 space-y-4">
    <h2 className="text-white text-2xl font-bold">대리기사 정보 · 회원 전용 챗봇</h2>
    <p>공식 자료의 확인 날짜와 적용 범위를 살펴보세요. 개인 경험, 실시간 조회, 개별 사고·보험 판단은 제공하지 않습니다.</p>
    <p className="text-sm text-slate-300">여러 안내를 함께 볼 때는 공식 자료만 DeepSeek로 정리할 수 있습니다. 입력한 질문과 회원 정보는 보내지 않습니다.</p>
    {previous && <p className="text-sm text-blue-200">이전 주제 · {previous} <button type="button" className="underline ml-2" onClick={()=>{setPrevious("");setAnswer(null);setQuestion("");setStatus("");}} disabled={busy}>새 대화</button></p>}
    <form className="space-y-3" onSubmit={e => {e.preventDefault(); void search(question);}}>
      <label htmlFor="driver-question">이름·전화번호·주소·차량번호를 빼고 질문하세요. 이어서 물을 땐 ‘그럼’으로 시작하세요.</label>
      <div className="flex flex-wrap gap-2">
        <input id="driver-question" className="min-w-0 grow rounded-lg p-3 bg-slate-900 border border-slate-500 text-white" maxLength={180}
          autoComplete="off" value={question} onChange={e => setQuestion(e.target.value)} required placeholder="어떤 정보가 필요하세요?" />
        <button className="rounded-lg px-5 py-3 bg-blue-600 text-white" disabled={busy}>질문하기</button>
      </div>
    </form>
    <div role="status" aria-live="polite">
      {status}
      {answer && <article className="p-5 rounded-xl bg-blue-950 space-y-3">
        {answer.intro && <p><span className="block text-sm text-blue-200">AI 편집 · 공식 자료</span>{answer.intro}</p>}
        {(answer.sections ?? [answer]).map(item => <div className="space-y-2" key={item.title}>
        <h3 className="font-bold text-white">{item.title}</h3>
        <p>{item.answer}</p>
        <p className="text-sm text-blue-200">{item.kind} · {item.scope} · {item.reviewed} 확인</p>
        {item.evidence.map(item => <a key={item.url} className="block underline" href={item.url} target="_blank" rel="noopener noreferrer">{item.source} · {item.scope} ↗</a>)}
        </div>)}
      </article>}
    </div>
    <h3 className="font-bold">공식 자료로 답할 수 있는 주제</h3>
    <label className="block">주제 찾기
      <input className="mt-2 w-full rounded-lg border border-slate-500 bg-slate-900 p-3" type="search"
        placeholder="예시  카카오, 통행료, 쉼터" value={filter} onChange={e => setFilter(e.target.value)} />
    </label>
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {topics.filter(t => t.join(' ').toLowerCase().includes(filter.trim().toLowerCase())).map(([title, scope]) => <button key={title} disabled={busy} onClick={() => { setQuestion(title); void search(title,true); document.getElementById("driver-info")?.scrollIntoView(); }}
        className="text-left border rounded-xl p-3 border-slate-700 hover:border-blue-300">
        <span className="block text-white">{title}</span><span className="text-sm text-slate-400">{scope}</span>
      </button>)}
    </div>
  </section>;
}
