"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

type Tab = "home" | "reports" | "fortune" | "tarot" | "consult" | "my";

const ICON: Record<Tab, ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  reports: (
    <>
      <path d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <path d="M14 3v5h5M8.5 12h7M8.5 16h7" />
    </>
  ),
  fortune: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a4.5 4.5 0 0 1 0 9 4.5 4.5 0 0 0 0 9" />
      <circle cx="12" cy="7.5" r="1" />
      <circle cx="12" cy="16.5" r="1" />
    </>
  ),
  tarot: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <path d="M12 8l1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 14.2 9.5 15.6l.6-2.8L8 10.9l2.8-.3z" />
    </>
  ),
  consult: <path d="M4 5h16v11H9l-5 4z M8 9.5h8M8 12.5h5" />,
  my: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" />
    </>
  ),
};

/**
 * 휴대폰 화면 맨 아래에 고정되는 메뉴(홈·감정서·운세·상담·마이). 한국어 사이트에서만 쓴다.
 * - AI 상담: 저장한 사주로 묻고 답을 받는 화면(카카오톡 상담 안내도 그 아래에 있다).
 * - 마이: 회원(카카오 로그인)·저장한 사주·감정서 보관함. 비회원은 주문 조회로 이어진다.
 */
export default function BottomNav({ current }: { current?: Tab }) {
  // 감정서·운세도 별도 화면이라, 보고 있는 화면의 칸에 불이 들어온다(첫 화면은 홈).
  const pathname = usePathname();
  const active: Tab | undefined = current ?? (pathname === "/" ? "home" : undefined);

  const items: { tab: Tab; label: string; href: string; external?: boolean }[] = [
    { tab: "home", label: "홈", href: "/" },
    { tab: "reports", label: "감정서", href: "/reports" },
    { tab: "fortune", label: "운세", href: "/fortune" },
    { tab: "tarot", label: "타로", href: "/tarot" },
    // AI 상담(회원 전용). 사람이 답하는 카카오톡 상담은 AI 상담 화면 아래에 함께 있다.
    { tab: "consult", label: "AI 상담", href: "/consult" },
    { tab: "my", label: "마이", href: "/my" },
  ];

  return (
    <nav className="bottom-nav no-print" aria-label="메뉴">
      {items.map((it) => (
        <a
          key={it.tab}
          href={it.href}
          aria-current={active === it.tab ? "page" : undefined}
          {...(it.external ? { target: "_blank", rel: "noopener" } : {})}
          onClick={(e) => {
            // 첫 화면에서 '홈'은 맨 위로 부드럽게 올린다.
            if (it.tab === "home" && location.pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
            {ICON[it.tab]}
          </svg>
          <span>{it.label}</span>
        </a>
      ))}
    </nav>
  );
}
