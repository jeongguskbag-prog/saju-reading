"use client";

import { useEffect, useState } from "react";
import { TAROT } from "@/lib/tarot";

const kst = () => new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);

/** 오늘의 타로: 뒤집힌 카드 셋 중 하나를 고르면 오늘의 카드가 나온다(하루 한 장). */
export default function TarotPick() {
  const [slot, setSlot] = useState<number | null>(null);
  const [card, setCard] = useState<number | null>(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("tarot-today") ?? "null");
      if (s && s.d === kst()) {
        setSlot(s.slot);
        setCard(s.card);
      }
    } catch {}
  }, []);

  function pick(i: number) {
    if (card !== null) return;
    const idx = Math.floor(Math.random() * TAROT.length);
    setSlot(i);
    setCard(idx);
    try {
      localStorage.setItem("tarot-today", JSON.stringify({ d: kst(), slot: i, card: idx }));
    } catch {}
  }
  const t = card !== null ? TAROT[card] : null;

  return (
    <div className="tr">
      <p className="tr-hint">{t ? "오늘의 카드가 나왔어요" : "마음이 가는 카드 한 장을 눌러 보세요"}</p>
      <div className="tr-row">
        {[0, 1, 2].map((i) => {
          const open = slot === i && t;
          return (
            <button key={i} type="button" className={`tr-card${open ? " open" : ""}${slot !== null && slot !== i ? " dim" : ""}`} onClick={() => pick(i)} aria-label={open ? t.ko : `카드 ${i + 1} 뒤집기`} disabled={card !== null}>
              <span className="tr-in">
                <img className="tr-face tr-back" src="/tarot/back.jpg" alt="" />
                {open && <img className="tr-face tr-front" src={t.img} alt={`${t.ko} 카드`} />}
              </span>
            </button>
          );
        })}
      </div>
      {t && (
        <div className="tr-result">
          <h2>
            {t.ko} <small>{t.name}</small>
          </h2>
          <p className="tr-kw">{t.keywords.map((k) => `#${k}`).join(" ")}</p>
          <dl>
            <dt>오늘의 한마디</dt>
            <dd>{t.today}</dd>
            <dt>연애·관계</dt>
            <dd>{t.love}</dd>
            <dt>일·재물</dt>
            <dd>{t.work}</dd>
            <dt>오늘의 조언</dt>
            <dd>{t.advice}</dd>
          </dl>
          <p className="tr-note">하루에 한 장만 뽑을 수 있어요. 타로는 재미로 보는 참고 자료입니다. 그림은 AI가 그렸습니다.</p>
          <a className="lp-cta" href="/consult">AI 상담사에게 더 물어보기</a>
        </div>
      )}
    </div>
  );
}
