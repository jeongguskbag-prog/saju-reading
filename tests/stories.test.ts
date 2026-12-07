import { describe, it, expect } from "vitest";
import { STORIES, getStory } from "@/lib/stories";
import { PRODUCTS } from "@/lib/product";

describe("둘러보기 이야기", () => {
  it("주소(slug)가 겹치지 않는다", () => {
    expect(new Set(STORIES.map((s) => s.slug)).size).toBe(STORIES.length);
  });
  it("모든 이야기는 네 컷 이상과 본문, 버튼이 있다", () => {
    for (const s of STORIES) {
      expect(s.panels.length).toBeGreaterThanOrEqual(4);
      expect(s.body.length).toBeGreaterThan(0);
      expect(s.cta.href.startsWith("/")).toBe(true);
    }
  });
  it("버튼에 걸린 상품은 실제 상품이다", () => {
    for (const s of STORIES) if (s.cta.product) expect(PRODUCTS[s.cta.product]).toBeTruthy();
  });
  it("세 종류가 모두 있다", () => {
    for (const k of ["reason", "product", "curious"]) expect(STORIES.some((s) => s.kind === k)).toBe(true);
    expect(getStory("nope")).toBeUndefined();
  });
});
