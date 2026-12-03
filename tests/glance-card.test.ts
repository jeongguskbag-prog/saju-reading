import { createElement as h } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { calculateSaju } from "@/lib/saju/calc";
import ReportView from "@/components/ReportView";
import { LocaleProvider } from "@/components/LocaleProvider";

const chart = calculateSaju(
  { gender: "male", calendar: "solar", year: 1990, month: 5, day: 15, hour: 10, minute: 30, options: { solarTimeCorrection: false } },
  new Date("2026-12-03T00:00:00Z"),
);
const intro = { coverKeywords: ["따뜻한 리더", "깊은 직관", "꾸준함"], summary: "요약", preface: ["발간사"] };
const parts = { intro: { status: "done", result: { part: "intro", intro } } } as never;
const render = (locale: "ko" | "en") =>
  renderToStaticMarkup(
    h(LocaleProvider, { locale, children: h(ReportView, { chart, aiEnabled: true, parts, onRetry: () => {}, include: ["part1"] }) }),
  );

describe("한눈에 보기 카드", () => {
  it("한국어 감정서에 키워드와 좋은 달·살펴볼 달 표를 넣는다", () => {
    const out = render("ko");
    expect(out).toContain("한눈에 보기");
    expect(out).toContain("따뜻한 리더 · 깊은 직관 · 꾸준함");
    expect(out).toContain("좋은 흐름의 달");
    for (const y of chart.analysis.reportYears) expect(out).toContain(`${y}년`);
  });
  it("외국어 감정서에는 넣지 않는다", () => {
    expect(render("en")).not.toContain("한눈에 보기");
  });
});
