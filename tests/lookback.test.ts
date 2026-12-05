import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { calculateSaju } from "@/lib/saju/calc";
import LookBack from "@/components/LookBack";

const NOW = new Date("2026-12-05T12:00:00+09:00");
const make = (year: number) => calculateSaju({ year, month: 5, day: 14, hour: 9, minute: 0, gender: "F", calendar: "solar" } as never, NOW);
const html = (year: number) => renderToStaticMarkup(createElement(LookBack, { chart: make(year), now: NOW }));

describe("맞춰보기", () => {
  it("지난 해를 묻는 말투로 짚고 단정하지 않는다", () => {
    const h = html(1968);
    expect(h).toContain("맞춰보기");
    expect(h).toMatch(/\d{4}년/);
    expect(h).toContain("있으셨나요");
    expect(h).toContain("맞지 않을 수도");
  });
  it("태어난 지 얼마 안 된 해는 건너뛴다", () => {
    expect(html(2025)).toBe("");
  });
});
