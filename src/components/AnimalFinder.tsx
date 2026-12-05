"use client";

import { useState } from "react";
import { ANIMAL_IMG, ANIMAL_TEXT } from "@/lib/animals";
import { friendShareUrl } from "@/lib/friend";
import { BRANCH_ANIMAL, type Branch } from "@/lib/saju/constants";

type Found = { outer: string; inner: string };
const YEARS = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i);

/** 내 동물 찾기: 생년월일만 넣으면 띠(겉)와 일주 동물(속)을 보여 준다. 이름·연락처는 받지 않는다. */
export default function AnimalFinder() {
  const [y, setY] = useState(1970);
  const [m, setM] = useState(1);
  const [d, setD] = useState(1);
  const [found, setFound] = useState<Found | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(friendShareUrl()).then(() => setCopied(true)).catch(() => setErr(`아래 주소를 친구에게 보내 주세요: ${friendShareUrl()}`));
  const [err, setErr] = useState<string | null>(null);

  async function find() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gender: "male", calendar: "solar", year: y, month: m, day: d, hour: null }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "계산하지 못했어요");
      setFound({ outer: BRANCH_ANIMAL[j.chart.pillars.year.branch as Branch], inner: BRANCH_ANIMAL[j.chart.pillars.day.branch as Branch] });
    } catch (e) {
      setErr((e as Error).message || "잠시 뒤 다시 해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="an">
      <div className="an-form">
        <label>년<select aria-label="태어난 해" value={y} onChange={(e) => setY(+e.target.value)}>{YEARS.map((v) => <option key={v}>{v}</option>)}</select></label>
        <label>월<select aria-label="태어난 달" value={m} onChange={(e) => setM(+e.target.value)}>{Array.from({ length: 12 }, (_, i) => i + 1).map((v) => <option key={v}>{v}</option>)}</select></label>
        <label>일<select aria-label="태어난 날" value={d} onChange={(e) => setD(+e.target.value)}>{Array.from({ length: 31 }, (_, i) => i + 1).map((v) => <option key={v}>{v}</option>)}</select></label>
      </div>
      <button type="button" className="lp-cta" onClick={find} disabled={busy}>{busy ? "찾는 중…" : "내 동물 찾기 (양력 기준)"}</button>
      {err && <p className="an-err" role="alert">{err}</p>}
      {found && ANIMAL_TEXT[found.outer] && ANIMAL_TEXT[found.inner] && (
        <div className="an-result">
          <div className="an-pair">
            <figure><img src={`/animal/${ANIMAL_IMG[found.outer]}.jpg`} alt={`겉모습 ${found.outer}`} width={260} height={260} /><figcaption>겉모습 · <b>{found.outer}</b></figcaption></figure>
            <figure><img src={`/animal/${ANIMAL_IMG[found.inner]}.jpg`} alt={`속마음 ${found.inner}`} width={260} height={260} /><figcaption>속마음 · <b>{found.inner}</b></figcaption></figure>
          </div>
          <p><b>{found.outer}띠</b>인 당신은 {ANIMAL_TEXT[found.outer].outer}</p>
          <p>태어난 날로 보면 <b>{found.inner}</b>의 기운이 있어서, {ANIMAL_TEXT[found.inner].inner}</p>
          <p className="an-note">재미있게 참고하는 이야기예요. 정확한 사주는 태어난 시각까지 넣고 보시면 더 자세해요.</p>
          <a className="lp-cta" href="/#saju-form">내 사주 유형 무료로 확인하기</a>
          <button type="button" className="lp-cta-ghost" onClick={copy}>친구에게 링크 보내기 (3,000원 할인)</button>
          {copied && <p className="an-note" role="status">링크를 복사했어요. 친구에게 붙여 넣어 보내 주세요.</p>}
        </div>
      )}
    </div>
  );
}

