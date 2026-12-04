"use client";

import { useEffect, useState } from "react";

const SIZES = [
  { z: "1", label: "보통" },
  { z: "L", label: "크게" },
  { z: "XL", label: "아주 크게" },
] as const;
const KEY = "chungirok-zoom";

/** 감정서 화면의 글씨 크기 버튼(어르신용). 고른 크기는 이 기기에 기억한다. 인쇄에는 나오지 않는다. */
/** '크게'는 PDF와 같은 크기(한 줄 너비 344 기준 2배). 좁은 화면(휴대폰)에서는 최소 1.3배. */
function scaleOf(level: string): number {
  if (level === "1") return 1;
  const base = Math.max(1.3, (Math.min(window.innerWidth, 720) - 32) / 344);
  return level === "XL" ? base * 1.23 : base;
}

export default function TextSize({ targetId }: { targetId: string }) {
  const [z, setZ] = useState<string>("L");
  useEffect(() => {
    try {
      const sv = localStorage.getItem(KEY);
      if (sv === "1") setZ("1");
      else if (sv === "XL" || sv === "1.6") setZ("XL");
    } catch {
      /* 저장소를 못 읽어도 '크게'로 */
    }
  }, []);
  useEffect(() => {
    const apply = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      const s = scaleOf(z);
      (el.style as CSSStyleDeclaration & { zoom: string }).zoom = String(s);
      el.classList.toggle("zoomed", s > 1);
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [z, targetId]);
  const pick = (v: string) => {
    setZ(v);
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* 무시 */
    }
  };
  return (
    <div className="textsize no-print" role="group" aria-label="글씨 크기">
      <span>글씨 크기</span>
      {SIZES.map((s) => (
        <button key={s.z} type="button" className={z === s.z ? "on" : ""} onClick={() => pick(s.z)}>
          {s.label}
        </button>
      ))}
    </div>
  );
}
