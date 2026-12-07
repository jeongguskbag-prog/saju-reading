"use client";

import { useEffect, useState } from "react";

const LINKS: { href: string; i: string; c: string; t: string }[] = [
  { href: "/", i: "🏠", c: "#e0603f", t: "홈" },
  { href: "/reports", i: "📜", c: "#b3262e", t: "감정서 보기" },
  { href: "/fortune", i: "☀️", c: "#e8a21a", t: "운세" },
  { href: "/tarot", i: "🃏", c: "#9a5bd6", t: "타로" },
  { href: "/dream", i: "🌙", c: "#2a78d6", t: "꿈해몽" },
  { href: "/consult", i: "💬", c: "#1baf7a", t: "AI 상담" },
  { href: "/gift", i: "🎁", c: "#e87ba4", t: "선물하기" },
  { href: "/?p=newyear#saju-form", i: "🎉", c: "#d94a2b", t: "신년운세 이벤트" },
  { href: "/order", i: "🔎", c: "#5c7a99", t: "주문 조회" },
  { href: "/quiz", i: "🎁", c: "#c2410c", t: "블로그 퀴즈 쿠폰" },
  { href: "/myeongri", i: "📖", c: "#8a6d3b", t: "명리학이란?" },
  { href: "/help", i: "❓", c: "#3a9ab0", t: "고객센터" },
];
const LEGAL = [
  { href: "/terms", t: "이용약관" },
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
            <p className="sm-title">天機錄 <small>메뉴</small></p>
            <button type="button" className="sm-close" aria-label="메뉴 닫기" onClick={() => setOpen(false)}>✕</button>
            <ul className="sm-main">
              {LINKS.map((l) => (
                <li key={l.href}><a href={l.href} onClick={() => setOpen(false)}><i aria-hidden style={{ background: l.c }}>{l.i}</i><span>{l.t}</span></a></li>
              ))}
            </ul>
            <p className="sm-legal">
              {LEGAL.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.t}</a>)}
            </p>
            <a className="sm-login" href="/my" onClick={() => setOpen(false)}>
              {user ? "👤 마이 (내 사주·질문권)" : "카카오 로그인 · 무료 상담 3회"}
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
