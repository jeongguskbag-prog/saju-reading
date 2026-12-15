import { describe, expect, it } from "vitest";
import { reviewAskTime } from "@/lib/delivery";

const kst = (d: Date) => new Date(d.getTime() + 9 * 3600_000).toISOString().slice(0, 16);
describe("reviewAskTime", () => {
  it("이틀 뒤 낮이면 그대로", () => expect(kst(reviewAskTime(new Date("2026-12-15T05:00:00Z")))).toBe("2026-12-17T14:00"));
  it("새벽이면 그날 오전 10시", () => expect(kst(reviewAskTime(new Date("2026-12-15T17:00:00Z")))).toBe("2026-12-18T10:00"));
  it("밤 8시 넘으면 다음 날 오전 10시", () => expect(kst(reviewAskTime(new Date("2026-12-15T12:30:00Z")))).toBe("2026-12-18T10:00"));
});
