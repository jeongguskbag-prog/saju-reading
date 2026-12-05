"use client";

import { useEffect, useState } from "react";
import { TAROT } from "@/lib/tarot";

const POS = ["과거", "현재", "미래"];
const TOPICS = ["연애·관계가 궁금해요", "일·진로가 고민이에요", "돈 문제가 걱정이에요", "마음이 복잡해요"];

/** 타로 상담(AI): 고민을 적으면 카드 3장(과거·현재·미래)을 뽑아 풀어 준다. 질문권 1개. */
export default function TarotReading() {
  const [member, setMember] = useState<boolean | null>(null);
  const [left, setLeft] = useState(0);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [cards, setCards] = useState<number[]>([]);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [need, setNeed] = useState(false);

  useEffect(() => {
    fetch("/api/tarot", { cache: "no-store" })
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
    setBusy(true); setErr(null); setNeed(false); setCards([]); setText("");
    let got = "";
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const k = window.AndroidBridge?.appKey?.();
      if (k) headers["x-app-key"] = k;
      const res = await fetch("/api/tarot", { method: "POST", headers, body: JSON.stringify({ question: q.trim() }) });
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
          const ev = JSON.parse(line) as { t: string; v?: string; cards?: number[]; left?: number; message?: string };
          if (ev.t === "cards" && ev.cards) setCards(ev.cards);
          else if (ev.t === "d" && ev.v) { got += ev.v; setText(got); }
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
          <p>타로 상담은 회원 전용이에요. 카카오로 가입하면 <b>무료 질문 3회</b>를 드려요.</p>
          <a className="kakao-login" href={`/api/auth/kakao?next=${encodeURIComponent("/tarot/ai")}`}>카카오로 시작하기</a>
        </div>
      ) : (
        <>
          <p className="trd-lead">고민을 적고 카드를 뽑으면, <b>과거·현재·미래</b> 세 장을 AI 타로 상담사 <b>별빛 아람</b>이 풀어 드려요. 질문 1개에 질문권 1회가 쓰여요.</p>
          <div className="chip-row">
            {TOPICS.map((t) => <button key={t} type="button" className="chip" onClick={() => setQ(t)}>{t}</button>)}
          </div>
          <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={3} maxLength={500} placeholder="예: 요즘 일이 잘 풀리지 않아요. 앞으로 어떻게 될까요?" aria-label="고민" disabled={busy} />
          <div className="consult-form-row">
            <small className="muted">{member ? `남은 질문 ${left}회` : "확인 중…"}</small>
            <button type="button" className="btn-primary" onClick={go} disabled={busy || q.trim().length < 2 || member === null}>{busy ? "카드를 읽는 중…" : "카드 3장 뽑기"}</button>
          </div>
        </>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      {need && <a className="lp-cta-ghost" href="/consult">질문권 구매하러 가기</a>}
      {cards.length === 3 && (
        <div className="trd-cards">
          {cards.map((c, i) => (
            <figure key={i} className="trd-card">
              <img src={TAROT[c].img} alt={`${TAROT[c].ko} 카드`} width={200} height={300} />
              <figcaption><b>{POS[i]}</b><span>{TAROT[c].ko}</span></figcaption>
            </figure>
          ))}
        </div>
      )}
      {(text || (busy && cards.length === 3)) && (
        <div className="trd-answer">
          {text ? text.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>) : <p className="muted">카드를 읽고 있어요…</p>}
        </div>
      )}
      <p className="muted small">답변은 AI가 카드 뜻을 바탕으로 쓴 참고 자료이며 미래를 보장하지 않습니다. 사람이 아닌 AI가 작성하며 카드 그림도 AI가 그렸습니다. 건강·법률·투자 같은 중요한 결정은 전문가와 상의해 주세요.</p>
    </div>
  );
}
