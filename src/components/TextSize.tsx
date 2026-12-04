"use client";

import { useEffect, useState } from "react";

const SIZES = [
  { z: "1", label: "보통" },
  { z: "1.3", label: "크게" },
  { z: "1.6", label: "아주 크게" },
] as const;
const KEY = "chungirok-zoom";

/** 감정서 화면의 글씨 크기 버튼(어르신용). 고른 크기는 이 기기에 기억한다. 인쇄에는 나오지 않는다. */
export default function TextSize({ targetId }: { targetId: string }) {
  const [z, setZ] = useState<string>("1");
  useEffect(() => {
    let saved = "1";
    try {
      saved = localStorage.getItem(KEY) || "1";
    } catch {
      /* 저장소를 못 읽어도 보통 크기로 */
    }
    setZ(saved);
  }, []);
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (el) {
      (el.style as CSSStyleDeclaration & { zoom: string }).zoom = z;
      el.classList.toggle("zoomed", z !== "1");
    }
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
