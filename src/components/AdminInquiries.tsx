"use client";

import { useState } from "react";

export interface AdminInquiryRow {
  id: string;
  title: string;
  text: string;
  name: string;
  contact?: string;
  createdAt: string;
  reply?: string;
}

const kst = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3_600_000).toISOString().slice(0, 16).replace("T", " ");

/** 관리 화면: 문의 게시판 글 보기·답변·삭제 */
export default function AdminInquiries({ rows }: { rows: AdminInquiryRow[] }) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const waiting = rows.filter((r) => !r.reply).length;

  async function post(body: Record<string, unknown>) {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const data = ((await res?.json().catch(() => null)) ?? {}) as { error?: string };
    setBusy(false);
    if (res?.ok) return true;
    setMsg(data.error ?? "저장하지 못했습니다.");
    return false;
  }

  return (
    <section className="card admin-orders">
      <h2>문의 게시판 {waiting > 0 ? `· 답변 대기 ${waiting}건` : ""}</h2>
      <p className="muted">손님이 /inquiry 에 카카오 로그인 후 남긴 글입니다. 답변을 적고 저장하면 쓴 손님이 로그인해서 내 글을 열었을 때 답변이 보입니다.</p>
      {msg && <p className="error">{msg}</p>}
      {rows.length === 0 && <p className="muted">아직 글이 없습니다.</p>}
      {rows.map((r) => (
        <div key={r.id} style={{ borderTop: "1px solid #ddd", padding: "12px 0" }}>
          <b>{r.reply ? "✅" : "⏳"} {r.title}</b>
          <p className="muted" style={{ margin: "4px 0" }}>
            {r.name || "손님"} · {kst(r.createdAt)}{r.contact ? ` · 연락처 ${r.contact}` : ""} · 글번호 {r.id}
          </p>
          <p style={{ whiteSpace: "pre-wrap" }}>{r.text}</p>
          <textarea
            rows={3}
            style={{ width: "100%" }}
            placeholder="답변을 적어 주세요"
            value={drafts[r.id] ?? r.reply ?? ""}
            onChange={(e) => setDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
          />
          <p>
            <button type="button" className="btn-primary" disabled={busy} onClick={async () => { if (await post({ id: r.id, reply: drafts[r.id] ?? r.reply ?? "" })) location.reload(); }}>
              답변 저장
            </button>{" "}
            <button type="button" className="btn-link" disabled={busy} onClick={async () => { if (window.confirm("이 글을 지울까요?") && (await post({ id: r.id, remove: true }))) location.reload(); }}>
              글 지우기
            </button>
          </p>
        </div>
      ))}
    </section>
  );
}
