"use client";

import { useEffect, useState } from "react";

const LINKS: { href: string; t: string; sep?: boolean }[] = [
  { href: "/", t: "홈" },
  { href: "/reports", t: "감정서 보기" },
  { href: "/fortune", t: "운세" },
  { href: "/tarot", t: "타로" },
  { href: "/dream", t: "꿈해몽" },
  { href: "/consult", t: "AI 상담" },
  { href: "/gift", t: "선물하기" },
  { href: "/?p=newyear#saju-form", t: "🎉 이벤트 · 2027 신년운세", sep: true },
  { href: "/order", t: "주문 조회" },
  { href: "/help", t: "고객센터" },
  { href: "/terms", t: "이용약관", sep: true },
  { href: "/privacy", t: "개인정보처리방침" },
  { href: "/refund", t: "환불 규정" },
];

/** 위쪽 오른쪽 ☰ 메뉴: 누르면 오른쪽에서 목록이 열린다. 바깥을 누르거나 ✕로 닫는다. */
export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<boolean | null>(null);
  useEffect(() => {
    if (!open || user !== null) return;
    fetch("/api/tarot", { cache: "no-store" }).then((r) => setUser(r.status !== 401)).catch(() => setUser(false));
  }, [open, user]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open]);
  return (
    <>
      <button type="button" className="sm-btn" aria-label="메뉴 열기" aria-expanded={open} onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
      </button>
      {open && (
        <div className="sm-wrap" role="dialog" aria-modal="true" aria-label="메뉴">
          <div className="sm-back" onClick={() => setOpen(false)} />
          <nav className="sm-panel">
            <button type="button" className="sm-close" aria-label="메뉴 닫기" onClick={() => setOpen(false)}>✕</button>
            <a className="sm-user" href="/my">{user ? "👤 마이 (내 사주·질문권)" : "👤 로그인 · 가입하면 무료 상담 3회"}</a>
            <ul>
              {LINKS.map((l) => (
                <li key={l.href} className={l.sep ? "sep" : ""}><a href={l.href} onClick={() => setOpen(false)}>{l.t}</a></li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
