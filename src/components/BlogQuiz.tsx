"use client";
// 블로그 퀴즈 화면(네이버 블로그 독자가 글 끝 버튼으로 들어옴): 문제 → 답 고르기 → 맞으면 1회용 쿠폰
import { useEffect, useState } from "react";

type Quiz = { url: string; title: string; question: string; options: string[] };
type Result = { correct: boolean; message: string; explain?: string; code?: string; percent?: number; expires?: string };

export default function BlogQuiz({ query }: { query: string }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // 2026-12-14: 한 번에 너무 오래 걸리면(30초) 끊고 다시 시도, '준비 중'(503)이면 3초 뒤 자동으로 다시 불러옴
    let alive = true;
    const load = async (tries: number): Promise<void> => {
      try {
        const r = await fetch(`/api/quiz?${query}`, { signal: AbortSignal.timeout(30_000) });
        const d = await r.json().catch(() => ({}));
        if (r.status === 503 && tries < 6) {
          await new Promise((ok) => setTimeout(ok, 3000));
          return alive ? load(tries + 1) : undefined;
        }
        if (!r.ok) throw new Error(d.error || "퀴즈를 불러오지 못했습니다.");
        if (alive) setQuiz(d);
      } catch (e) {
        if (tries < 2 && alive) return load(tries + 1);
        if (alive) setError((e as Error).name === "TimeoutError" ? "연결이 느려요. 새로고침해 주세요." : (e as Error).message);
      }
    };
    load(0);
    return () => {
      alive = false;
    };
  }, [query]);

  async function pick(i: number) {
    if (!quiz || busy) return;
    setBusy(true);
    const r = await fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ u: quiz.url, choice: i }) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r || !r.ok) return setError(d.error || "잠시 뒤 다시 시도해 주세요.");
    setResult(d);
  }

  if (error) return <p className="error" style={{ fontSize: 18 }}>{error}</p>;
  if (!quiz) return <p style={{ fontSize: 18 }}>퀴즈를 불러오고 있어요…</p>;
  return (
    <div className="blog-quiz" style={{ fontSize: 18, lineHeight: 1.7 }}>
      <p style={{ color: "#777", fontSize: 15 }}>📖 {quiz.title}</p>
      <h2 style={{ fontSize: 22 }}>Q. {quiz.question}</h2>
      {!result?.correct && (
        <div style={{ display: "grid", gap: 10, margin: "16px 0" }}>
          {quiz.options.map((o, i) => (
            <button key={i} type="button" className="btn" disabled={busy} onClick={() => pick(i)} style={{ fontSize: 18, padding: "14px 16px", textAlign: "left" }}>
              {"①②③"[i]} {o}
            </button>
          ))}
        </div>
      )}
      {result && !result.correct && <p style={{ color: "#c0392b" }}>{result.message}</p>}
      {result?.correct && (
        <div style={{ background: "#fff8e1", border: "2px solid #f5b800", borderRadius: 14, padding: 18, marginTop: 12 }}>
          <p style={{ fontSize: 22, fontWeight: 700 }}>{result.message}</p>
          {result.explain && <p style={{ color: "#555" }}>정답 풀이: {result.explain}</p>}
          {result.code && (
            <>
              <p>
                감정서 <b>{result.percent}% 할인</b> 쿠폰 코드: <b style={{ fontSize: 24, letterSpacing: 2 }}>{result.code}</b>
                <br />
                <span style={{ fontSize: 15, color: "#777" }}>1회용 · {result.expires}까지 · 결제 금액이 1,000원 아래로는 내려가지 않아요</span>
              </p>
              <a
                href={`/?coupon=${encodeURIComponent(result.code)}&src=blogquiz`}
                style={{ display: "inline-block", fontSize: 19, fontWeight: 700, background: "#8e2a9c", color: "#fff", padding: "14px 22px", borderRadius: 12, textDecoration: "none", marginTop: 6 }}
              >
                쿠폰 바로 쓰러 가기 →
              </a>
            </>
          )}
        </div>
      )}
      <p style={{ fontSize: 14, color: "#888", marginTop: 20 }}>
        이벤트 안내: 정답자에게 천기록 감정서 할인 쿠폰(1회용)을 드립니다. 한 기기에서 하루 1장, 이번 달 선착순 수량이 끝나면 종료됩니다. 문제는 블로그 글
        내용으로 AI가 만들었습니다.
      </p>
    </div>
  );
}
