"use client";

/** 꿈해몽 목록: 그림 카드를 누르면 풀이가 펼쳐지고, 다른 카드를 열면 앞의 카드는 접힌다. */
import { useRef } from "react";
import { DREAMS } from "@/lib/dream";

export default function DreamList() {
  const list = useRef<HTMLUListElement>(null);
  /** 하나를 열면 나머지는 접고, 열린 카드가 화면 위쪽에 오도록 스크롤한다. */
  function onToggle(e: React.SyntheticEvent<HTMLDetailsElement>) {
    const el = e.currentTarget;
    if (!el.open) return;
    list.current?.querySelectorAll("details[open]").forEach((d) => { if (d !== el) (d as HTMLDetailsElement).open = false; });
    requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
  }
  return (
    <ul className="dr-list" ref={list}>
      {DREAMS.map((d, i) => (
        <li key={d.id}>
          <details className="dr-card" onToggle={onToggle}>
            <summary>
              <img src={`/dream/${String(i + 1).padStart(2, "0")}.jpg`} alt="" width={640} height={640} loading="lazy" />
              <span className="dr-t">
                <em className={`dr-tag t-${d.tag === "길몽" ? "g" : d.tag === "보통" ? "n" : "m"}`}>{d.tag}</em>
                <b>{d.title}</b>
                <span>{d.one}</span>
              </span>
            </summary>
            <dl className="dr-body">
              <dt>전통 풀이</dt><dd>{d.trad}</dd>
              <dt>마음으로 보면</dt><dd>{d.mind}</dd>
              <dt>오늘의 한마디</dt><dd>{d.tip}</dd>
            </dl>
          </details>
        </li>
      ))}
    </ul>
  );
}
