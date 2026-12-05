import { describe, expect, it } from "vitest";
import { zodiacOf } from "@/lib/zodiac";

describe("별자리 찾기", () => {
  it("경계 날짜", () => {
    const cases: [number, number, number][] = [[3, 21, 0], [4, 19, 0], [4, 20, 1], [6, 21, 2], [6, 22, 3], [8, 22, 4], [8, 23, 5], [10, 22, 6], [10, 23, 7], [11, 22, 7], [11, 23, 8], [12, 21, 8], [12, 22, 9], [1, 19, 9], [1, 1, 9], [1, 20, 10], [2, 18, 10], [2, 19, 11], [3, 20, 11]];
    for (const [m, d, i] of cases) expect(zodiacOf(m, d), `${m}/${d}`).toBe(i);
  });
});
