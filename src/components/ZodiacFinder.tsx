"use client";

import { useState } from "react";
import { ZODIAC, zodiacOf } from "@/lib/zodiac";

/** 생일로 내 별자리 찾기 + 열두 별자리 둘러보기 */
export default function ZodiacFinder() {
  const [m, setM] = useState(0);
  const [d, setD] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const find = () => m && d && setSel(zodiacOf(m, d));
  const z = sel !== null ? ZODIAC[sel] : null;

  return (
    <div className="zd">
      <div className="zd-form">
        <label>
          <span>태어난 달</span>
          <select value={m} onChange={(e) => setM(Number(e.target.value))}>
            <option value={0}>월</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}월</option>)}
          </select>
        </label>
        <label>
          <span>태어난 날</span>
          <select value={d} onChange={(e) => setD(Number(e.target.value))}>
            <option value={0}>일</option>
            {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}일</option>)}
          </select>
        </label>
        <button type="button" className="btn-primary" onClick={find} disabled={!m || !d}>내 별자리 보기</button>
      </div>
      <p className="muted small">양력 생일 기준이에요. 음력 생일이라면 양력으로 바꿔서 골라 주세요.</p>

      {z && (
        <article className="zd-result" aria-live="polite">
          <img src={`/zodiac/${String(z.id).padStart(2, "0")}.jpg`} alt={`${z.ko} 그림`} width={480} height={480} />
          <h2>{z.ko} <small>{z.en} · {z.range}</small></h2>
          <p className="zd-trait">{z.trait} · {z.element}의 별자리</p>
          <dl>
            <dt>타고난 장점</dt><dd>{z.good}</dd>
            <dt>조심할 점</dt><dd>{z.care}</dd>
            <dt>사랑에서는</dt><dd>{z.love}</dd>
            <dt>일에서는</dt><dd>{z.work}</dd>
            <dt>잘 맞는 별자리</dt><dd>{z.match.join(" · ")}</dd>
          </dl>
          <p className="zd-note">별자리는 태어난 날의 태양 자리만 보는 가벼운 풀이예요. 사주는 태어난 해·달·날·시 네 기둥을 모두 보기 때문에 훨씬 깊이 볼 수 있어요.</p>
          <a className="lp-cta" href="/#saju-form">내 사주 무료로 확인하기</a>
        </article>
      )}

      <h2 className="zd-h">열두 별자리 둘러보기</h2>
      <div className="zd-grid">
        {ZODIAC.map((x) => (
          <button key={x.id} type="button" className={`zd-tile${sel === x.id ? " on" : ""}`} onClick={() => { setSel(x.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <img src={`/zodiac/${String(x.id).padStart(2, "0")}.jpg`} alt="" width={240} height={240} loading="lazy" />
            <b>{x.ko}</b>
            <small>{x.range}</small>
          </button>
        ))}
      </div>
      <p className="muted small">그림은 AI가 그렸어요. 별자리 풀이는 재미로 보는 참고 자료입니다.</p>
    </div>
  );
}
