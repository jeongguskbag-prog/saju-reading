"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 화면 맨 위에서 아래로 당기면 새로고침한다(관리자 화면용).
 * 휴대폰 앱(웹뷰)에는 당겨서 새로고침이 기본으로 없어서 직접 만든다.
 * 맨 위에서 시작한 아래 방향 당김만 세고, 표를 옆으로 밀거나 위아래로 스크롤하는 동작은 건드리지 않는다.
 */
const TRIGGER = 90; // 이만큼(px) 이상 당기면 새로고침

export default function PullToRefresh() {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const startY = useRef<number | null>(null);
  const startX = useRef(0);
  const pulling = useRef(false);

  useEffect(() => {
    const atTop = () => (window.scrollY || document.documentElement.scrollTop || 0) <= 0;

    const onStart = (e: TouchEvent) => {
      if (busy || e.touches.length !== 1 || !atTop()) {
        startY.current = null;
        return;
      }
      // 옆으로 스크롤되는 표 안에서 시작한 당김은 무시한다.
      const el = e.target as HTMLElement | null;
      if (el?.closest?.(".admin-table-wrap") && (el.closest(".admin-table-wrap") as HTMLElement).scrollLeft > 0) {
        startY.current = null;
        return;
      }
      startY.current = e.touches[0].clientY;
      startX.current = e.touches[0].clientX;
      pulling.current = false;
    };

    const onMove = (e: TouchEvent) => {
      if (startY.current === null || busy) return;
      const dy = e.touches[0].clientY - startY.current;
      const dx = Math.abs(e.touches[0].clientX - startX.current);
      if (dy <= 0 || dx > dy || !atTop()) {
        if (pulling.current) setPull(0);
        pulling.current = false;
        return;
      }
      pulling.current = true;
      setPull(Math.min(dy * 0.5, 120)); // 저항감을 주려고 절반만 따라온다
    };

    const onEnd = () => {
      if (startY.current === null) return;
      startY.current = null;
      if (pulling.current && pull >= TRIGGER * 0.5) {
        setBusy(true);
        setPull(50);
        window.location.reload();
      } else {
        setPull(0);
      }
      pulling.current = false;
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    window.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [busy, pull]);

  if (pull <= 0 && !busy) return null;
  const ready = pull >= TRIGGER * 0.5;
  return (
    <div className="ptr" style={{ transform: `translate(-50%, ${pull - 44}px)` }} role="status" aria-live="polite">
      {busy ? "새로고침 중…" : ready ? "놓으면 새로고침" : "아래로 당겨 새로고침"}
    </div>
  );
}
