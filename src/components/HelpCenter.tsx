"use client";

import { useState } from "react";
import { HELP, HELP_CATS } from "@/lib/help";

/** 고객센터: 분류 버튼으로 거르고, 질문을 누르면 답이 펼쳐진다. */
export default function HelpCenter() {
  const [cat, setCat] = useState<string>("전체");
  const list = cat === "전체" ? HELP : HELP.filter((h) => h.c === cat);
  return (
    <div className="hc">
      <div className="hc-cats" role="tablist" aria-label="분류">
        {["전체", ...HELP_CATS].map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <ul className="hc-list">
        {list.map((h) => (
          <li key={h.q}>
            <details>
              <summary>{h.q}</summary>
              <p>{h.a}</p>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
