"use client";

import { useState } from "react";
import type { InquiryRow } from "@/lib/inquiry";

interface Opened {
  id: string;
  title: string;
  text: string;
  name: string;
  createdAt: string;
  reply: string | null;
  repliedAt: string | null;
}

const day = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3_600_000).toISOString().slice(0, 10);

/** 문의 게시판: 카카오 로그인한 회원이 글을 쓰고, 내 글과 답변을 열어 본다(결제 여부와 관계없음). */
export default function InquiryBoard({ initial, nickname, loginEnabled }: { initial: InquiryRow[]; nickname: string | null; loginEnabled: boolean }) {
  const [rows, setRows] = useState(initial);
  const [writing, setWriting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [opened, setOpened] = useState<Opened | null>(null);

  async function refresh() {
    const res = await fetch("/api/inquiry", { cache: "no-store" }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { rows?: InquiryRow[] } | null;
    if (data?.rows) setRows(data.rows);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    setError(null);
    const res = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(f.entries())),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { id?: string; error?: string } | null;
    setBusy(false);
    if (res?.ok && data?.id) {
      setDone("글을 남겼습니다. 순서대로 확인하고 답변드릴게요. 답변은 아래 목록에서 내 글을 눌러 확인하실 수 있어요.");
      setWriting(false);
      form.reset();
      await refresh();
    } else {
      setError(data?.error ?? "글을 남기지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
    }
  }

  async function open(id: string) {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/inquiry/open", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { inquiry?: Opened; error?: string } | null;
    setBusy(false);
    if (res?.ok && data?.inquiry) setOpened(data.inquiry);
    else setError(data?.error ?? "열지 못했습니다.");
  }

  async function remove(id: string) {
    if (!window.confirm("이 글을 지울까요? 지운 글은 되돌릴 수 없어요.")) return;
    setBusy(true);
    const res = await fetch("/api/inquiry/open", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setOpened(null);
      setOpenId(null);
      await refresh();
    } else {
      setError("지우지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
    }
  }

  return (
    <div className="inq">
      {done && <p className="coupon-ok" role="status">{done}</p>}
      {!nickname ? (
        <div className="card">
          <p><b>글을 남기려면 카카오로 로그인해 주세요.</b></p>
          <p className="muted">3초면 끝나요. 결제하지 않으셔도 됩니다. 로그인하면 내가 쓴 글과 답변을 언제든 다시 볼 수 있어요.</p>
          {loginEnabled ? (
            <a className="kakao-login" href={`/api/auth/kakao?next=${encodeURIComponent("/inquiry")}`}>카카오로 로그인하고 글 쓰기</a>
          ) : (
            <p className="muted">지금은 로그인을 준비 중이에요. 이메일로 문의해 주세요.</p>
          )}
        </div>
      ) : !writing ? (
        <p>
          <button type="button" className="btn-primary" onClick={() => { setWriting(true); setDone(null); setError(null); }}>
            ✏ 문의 글 남기기
          </button>{" "}
          <span className="muted">{nickname} 님으로 로그인됨</span>
        </p>
      ) : (
        <form className="card form-grid" onSubmit={submit}>
          <h2>문의 글 쓰기</h2>
          <p className="muted">제목은 목록에 보이고, 내용과 답변은 쓰신 분({nickname} 님)만 볼 수 있어요. 제목에는 전화번호 같은 개인정보를 적지 마세요.</p>
          <div className="field">
            <label htmlFor="inq-title">제목</label>
            <input id="inq-title" name="title" type="text" required minLength={2} maxLength={40} placeholder="예: 감정서가 아직 안 왔어요" />
          </div>
          <div className="field">
            <label htmlFor="inq-text">내용</label>
            <textarea id="inq-text" name="text" required minLength={5} maxLength={1000} rows={6} placeholder="주문번호(있다면)와 궁금한 점을 적어 주세요." />
          </div>
          <div className="field">
            <label htmlFor="inq-contact">연락처 (선택)</label>
            <input id="inq-contact" name="contact" type="text" maxLength={60} placeholder="급할 때 연락드릴 전화번호나 이메일. 저희만 볼 수 있어요" />
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <p>
            <button className="btn-primary" type="submit" disabled={busy}>{busy ? "남기는 중…" : "글 남기기"}</button>{" "}
            <button type="button" className="btn-link" onClick={() => setWriting(false)}>취소</button>
          </p>
        </form>
      )}

      <h2 style={{ marginTop: 24 }}>문의 목록</h2>
      {rows.length === 0 ? (
        <p className="muted">아직 올라온 글이 없어요.</p>
      ) : (
        <ul className="inq-list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {rows.map((r) => (
            <li key={r.id} className="card" style={{ marginBottom: 10 }}>
              <b>{r.mine ? "📝" : "🔒"} {r.title}</b>
              <p className="muted" style={{ margin: "4px 0 0" }}>
                {r.mine ? "내가 쓴 글" : r.name} · {day(r.createdAt)} · {r.answered ? "✅ 답변 완료" : "⏳ 답변 대기"}
              </p>
              {r.mine && (
                <p style={{ margin: "8px 0 0" }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={busy}
                    onClick={() => {
                      if (openId === r.id) { setOpenId(null); setOpened(null); return; }
                      setOpenId(r.id);
                      setOpened(null);
                      void open(r.id);
                    }}
                  >
                    {openId === r.id ? "접기" : "내 글·답변 보기"}
                  </button>
                </p>
              )}
              {openId === r.id && opened && opened.id === r.id && (
                <div style={{ marginTop: 12 }}>
                  <p style={{ whiteSpace: "pre-wrap" }}>{opened.text}</p>
                  {opened.reply ? (
                    <div style={{ background: "#f3efe6", borderRadius: 10, padding: "12px 14px", marginTop: 10 }}>
                      <b>천기록 답변</b>
                      <p style={{ whiteSpace: "pre-wrap", margin: "6px 0 0" }}>{opened.reply}</p>
                      {opened.repliedAt && <p className="muted" style={{ margin: "6px 0 0" }}>{day(opened.repliedAt)}</p>}
                    </div>
                  ) : (
                    <p className="muted">아직 답변을 준비 중이에요. 순서대로 확인하고 답변드립니다.</p>
                  )}
                  <p><button type="button" className="btn-link" disabled={busy} onClick={() => remove(r.id)}>이 글 지우기</button></p>
                </div>
              )}
              {openId === r.id && error && <p className="error" role="alert">{error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
