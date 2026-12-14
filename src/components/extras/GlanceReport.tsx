"use client";
import type { ReactNode } from "react";
import type { SajuChart } from "@/lib/saju/calc";
import type { GlanceResult } from "@/lib/extras/glance";
import { Cover } from "../ReportView";
import { ExtraFooter, SectionsBody } from "./ExtraReport";
import { LuckyVisual, MonthStrip, ScoreGauge } from "../Visuals";
import { ELEMENT_KO, ELEMENTS, type Element } from "@/lib/saju/constants";

/** 990원 한 장 운세: 해의 간지·점수·좋은 달 카드 + 정해진 문장(AI 없음) */
export default function GlanceReport({ chart, data, pending, notice, title }: { chart: SajuChart; data: GlanceResult | null; pending: ReactNode; notice?: ReactNode; title: string }) {
  const c = data?.computed;
  return (
    <div className="report extra love glance">
      <Cover chart={chart} intro={null} title={title} years={null} tagline={[c ? `${c.year}년` : "한 해를", "한 장으로 보기"]} />
      {notice}
      {c && data ? (
        <>
          <section className="part extra-part">
            <header className="part-head">
              <span>歲</span>
              <h2>
                {c.year}년 {c.ganzhi}({c.reading})년 · {c.animal}의 해
              </h2>
              <p>{data.text.summary}</p>
            </header>
            <section className="card">
              <ScoreGauge score={c.score} caption={`${c.mark} 흐름의 해`} />
              {c.months && c.months.length === 12 && <MonthStrip label="열두 달 흐름" marks={c.months.map((mo) => ({ month: mo.m, mark: mo.mark }))} />}
              {(() => {
                const el = ELEMENTS.find((e) => ELEMENT_KO[e as Element] === c.lucky.element) as Element | undefined;
                return el ? <LuckyVisual element={el} colors={c.lucky.colors} numbers={c.lucky.numbers} direction={c.lucky.direction} /> : null;
              })()}
            </section>
            <section className="card love-facts">
              <dl>
                <div>
                  <dt>한 해의 흐름</dt>
                  <dd>
                    {c.mark} · {c.score}/100
                  </dd>
                </div>
                <div>
                  <dt>좋은 달</dt>
                  <dd>{c.best.map((m) => `${m}월`).join(", ")}</dd>
                </div>
                <div>
                  <dt>살필 달</dt>
                  <dd>{c.care.map((m) => `${m}월`).join(", ")}</dd>
                </div>
                <div>
                  <dt>행운 색</dt>
                  <dd>{c.lucky.colors}</dd>
                </div>
              </dl>
            </section>
          </section>
          <SectionsBody text={{ ...data.text, advice: [] }} />
          {c.months && c.months.length === 12 && (
            <section className="part extra-part glance-months">
              <header className="part-head">
                <span>月</span>
                <h2>열두 달 흐름</h2>
                <p>{c.year}년 월별 기운입니다. 달은 절기(입춘 등)를 기준으로 바뀌므로 양력 날짜가 며칠 어긋날 수 있습니다.</p>
              </header>
              <section className="card">
                <table className="glance-month-table">
                  <thead>
                    <tr>
                      <th>달</th>
                      <th>간지</th>
                      <th>흐름</th>
                      <th>한 줄 풀이</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.months.map((mo) => (
                      <tr key={mo.m} className={`m-${mo.mark === "좋음" ? "good" : mo.mark === "주의" ? "care" : "mid"}`}>
                        <td>{mo.m}월</td>
                        <td>{mo.ganzhi}</td>
                        <td>
                          <b>{mo.mark}</b> <span className="ms">{mo.score}</span>
                        </td>
                        <td>{mo.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </section>
          )}
          <SectionsBody text={{ summary: data.text.summary, sections: [], advice: data.text.advice }} adviceTitle="한 해를 잘 보내는 법" />
          <aside className="glance-upsell no-print" aria-label="더 자세히 보기">
            <p className="gu-kicker">한 장으로 부족하셨다면</p>
            <h3>열두 달을 달마다 풀어 드립니다</h3>
            <p>
              <b>신년 운세록</b>은 {c.year}년 열두 달을 달별로 자세히 풀어 쓴 감정서입니다. 방금 낸 990원은 그대로 인정해 드려,
              <b> 8,910원</b>에 받으실 수 있습니다.
            </p>
            <a className="btn-primary link-btn" href="/daangn?p=newyear&c=HANJANG990">신년 운세록 8,910원에 보기</a>
            <p className="muted">쿠폰은 자동으로 적용됩니다. 6월 말까지 쓰실 수 있습니다.</p>
          </aside>
          <style>{`@media print { .report.glance .part { break-before: auto; break-inside: avoid; margin-top: 8px; } .report.glance .glance-months, .report.glance .glance-months .card { break-inside: auto; } .report.glance .glance-month-table td { padding: 4px 6px; font-size: 13px; line-height: 1.5; } .report.glance .part-head { padding-bottom: 6px; margin-bottom: 8px; } .report.glance .part-head h2 { font-size: 20px; } .report.glance .extra-text p { line-height: 1.55; margin: 0 0 6px; } }`}</style>
        </>
      ) : (
        pending
      )}
      <ExtraFooter chart={chart} />
    </div>
  );
}
