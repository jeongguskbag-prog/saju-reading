"use client";

import { useEffect, useState } from "react";

const TOPICS = ["이빨이 빠지는 꿈을 꿨어요", "돌아가신 분이 나오는 꿈이에요", "누군가에게 쫓기는 꿈이에요", "돼지나 뱀이 나오는 꿈이에요"];

/** 꿈 풀이(AI): 꾼 꿈을 적으면 풀어 준다. 질문권 1개. */
export default function DreamAsk() {
  const [member, setMember] = useState<boolean | null>(null);
  const [left, setLeft] = useState(0);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [need, setNeed] = useState(false);

  useEffect(() => {
    fetch("/api/dream", { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) return setMember(false);
        const d = await r.json();
        setMember(true);
        setLeft(d.left ?? 0);
      })
      .catch(() => setMember(false));
  }, []);

  async function go() {
    if (busy || q.trim().length < 2) return;
    setBusy(true); setErr(null); setNeed(false); setText("");
    let got = "";
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const k = window.AndroidBridge?.appKey?.();
      if (k) headers["x-app-key"] = k;
      const res = await fetch("/api/dream", { method: "POST", headers, body: JSON.stringify({ question: q.trim() }) });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        if (d.needPurchase) setNeed(true);
        throw new Error(d.error ?? "상담을 시작하지 못했습니다.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
          if (!line.trim()) continue;
          const ev = JSON.parse(line) as { t: string; v?: string; left?: number; message?: string };
          if (ev.t === "d" && ev.v) { got += ev.v; setText(got); }
          else if (ev.t === "done" && typeof ev.left === "number") setLeft(ev.left);
          else if (ev.t === "error") throw new Error(ev.message ?? "답을 받지 못했습니다.");
        }
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="trd">
      {member === false ? (
        <div className="trd-login">
          <p>꿈 풀이는 회원 전용이에요. 카카오로 가입하면 <b>무료 질문 3회</b>를 드려요.</p>
          <a className="kakao-login" href={`/api/auth/kakao?next=${encodeURIComponent("/dream/ask")}`}>카카오로 시작하기</a>
        </div>
      ) : (
        <>
          <p className="trd-lead">어젯밤 꾼 꿈을 적으면 AI 꿈해몽 상담사 <b>별빛 아람</b>이 쉽게 풀어 드려요. 질문 1개에 질문권 1회가 쓰여요.</p>
          <div className="chip-row">
            {TOPICS.map((t) => <button key={t} type="button" className="chip" onClick={() => setQ(t)}>{t}</button>)}
          </div>
          <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={4} maxLength={500} placeholder="예: 큰 돼지가 집으로 들어오는 꿈을 꿨어요." aria-label="꾼 꿈" disabled={busy} />
          <div className="consult-form-row">
            <small className="muted">{member ? `남은 질문 ${left}회` : "확인 중…"}</small>
            <button type="button" className="btn-primary" onClick={go} disabled={busy || q.trim().length < 2 || member === null}>{busy ? "꿈을 읽는 중…" : "내 꿈 풀어보기"}</button>
          </div>
        </>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      {need && <a className="lp-cta-ghost" href="/consult">질문권 구매하러 가기</a>}
      {(text || busy) && (
        <div className="trd-answer">
          {text ? text.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>) : <p className="muted">꿈을 읽고 있어요…</p>}
        </div>
      )}
      <p className="muted small">풀이는 AI가 전통 해석과 흔한 심리 이야기를 바탕으로 쓴 참고 자료이며 미래를 보장하지 않습니다. 건강·법률·투자 같은 중요한 결정은 전문가와 상의해 주세요.</p>
    </div>
  );
}
