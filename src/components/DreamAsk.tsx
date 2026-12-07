"use client";

import { useEffect, useState } from "react";

const TOPICS = ["이빨이 빠지는 꿈을 꿨어요", "돌아가신 분이 나오는 꿈이에요", "누군가에게 쫓기는 꿈이에요", "돼지나 뱀이 나오는 꿈이에요"];

/** 꿈 풀이(AI): 꾼 꿈을 적으면 풀어 준다. 질문권 1개. */
/** 풀이 일부를 그림 카드로 그린다(카톡 공유용). 앞쪽 몇 문장만 쓴다. */
function makeCard(answer: string): Promise<Blob | null> {
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  if (!g) return Promise.resolve(null);
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1f3b6b"); bg.addColorStop(1, "#0e1c3a");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#e8c36a"; g.lineWidth = 6; g.strokeRect(36, 36, W - 72, H - 72);
  const font = '"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  g.textAlign = "center"; g.fillStyle = "#e8c36a"; g.font = `bold 64px ${font}`;
  g.fillText("🌙 내 꿈 풀이", W / 2, 170);
  const text = answer.replace(/\s+/g, " ").trim();
  let cut = text.slice(0, 190);
  const last = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("요."), cut.lastIndexOf("다."));
  if (text.length > 190 && last > 80) cut = cut.slice(0, last + 1); else if (text.length > 190) cut += "…";
  g.textAlign = "left"; g.fillStyle = "#ffffff"; g.font = `500 50px ${font}`;
  const lines: string[] = []; let cur = "";
  for (const ch of cut) {
    if (g.measureText(cur + ch).width > W - 220) { lines.push(cur); cur = ch; } else cur += ch;
  }
  if (cur) lines.push(cur);
  lines.slice(0, 13).forEach((l, i) => g.fillText(l.trim(), 110, 290 + i * 74));
  g.textAlign = "center"; g.fillStyle = "#e8c36a"; g.font = `bold 44px ${font}`;
  g.fillText("천기록 · 내 꿈도 풀어보세요", W / 2, H - 150);
  g.fillStyle = "#c9d4ea"; g.font = `36px ${font}`;
  g.fillText("chungirok.com/dream", W / 2, H - 92);
  return new Promise((r) => c.toBlob((b) => r(b), "image/png"));
}

export default function DreamAsk() {
  const [member, setMember] = useState<boolean | null>(null);
  const [left, setLeft] = useState(0);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [need, setNeed] = useState(false);
  const [fin, setFin] = useState(false);
  const [note, setNote] = useState("");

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
    setBusy(true); setFin(false); setNote(""); setErr(null); setNeed(false); setText("");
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
          else if (ev.t === "done" && typeof ev.left === "number") { setLeft(ev.left); setFin(true); }
          else if (ev.t === "error") throw new Error(ev.message ?? "답을 받지 못했습니다.");
        }
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    setNote("");
    const url = "https://chungirok.com/dream";
    const blob = await makeCard(text);
    try {
      if (blob) {
        const file = new File([blob], "내-꿈-풀이.png", { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], text: `내 꿈 풀이 — 천기록에서 내 꿈도 풀어보세요 ${url}` });
          return;
        }
      }
      if (navigator.share) { await navigator.share({ text: `내 꿈 풀이 — 천기록에서 내 꿈도 풀어보세요`, url }); return; }
      if (blob) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "내-꿈-풀이.png"; a.click();
        setNote("그림 카드를 저장했어요. 카톡에서 사진으로 보내 보세요.");
      }
    } catch { /* 공유 창을 닫은 경우 */ }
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
      {fin && (
        <div>
          <button type="button" className="btn-secondary" onClick={share}>📤 풀이 그림 카드로 카톡에 보내기</button>
          {note && <p className="muted small">{note}</p>}
        </div>
      )}
      <p className="muted small">풀이는 AI가 전통 해석과 흔한 심리 이야기를 바탕으로 쓴 참고 자료이며 미래를 보장하지 않습니다. 건강·법률·투자 같은 중요한 결정은 전문가와 상의해 주세요.</p>
    </div>
  );
}
