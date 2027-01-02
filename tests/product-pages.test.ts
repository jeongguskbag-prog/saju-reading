import { describe, expect, it } from "vitest";
import { PRODUCTS, sellableProducts, won } from "@/lib/product";
import { PRODUCT_PAGES, productPageHref } from "@/lib/product-pages";
import { STORIES } from "@/lib/stories";
import { releaseMinutes, waitLabel } from "@/lib/release";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { GET } from "@/app/llms.txt/route";

describe("상품 설명 페이지", () => {
  it("파는 상품은 모두 설명 페이지가 있고, 글 속 가격이 실제 가격과 같다", () => {
    for (const p of sellableProducts()) {
      const g = PRODUCT_PAGES[p.id];
      expect(g.qa.length).toBeGreaterThan(1);
      const prices = (g.title + g.h1 + g.desc + g.lead.join()).match(/[\d,]+원/g) ?? [];
      for (const x of prices) expect(x).toBe(won(p.price));
      for (const c of g.compare) expect(PRODUCTS[c].available).toBe(true);
    }
    expect(PRODUCT_PAGES.glance.desc).toContain(`약 ${waitLabel(releaseMinutes("glance"))}`);
  });
  it("신년운세 비교 글의 가격과 시간이 실제와 같다", () => {
    const s = STORIES.find((x) => x.slug === "choose-newyear-fortune")!;
    const t = s.body.join();
    for (const id of ["glance", "newyear", "core"] as const) expect(t).toContain(won(PRODUCTS[id].price));
    expect(t).toContain(`약 ${waitLabel(releaseMinutes("newyear"))}`);
  });
  it("주소 목록과 AI 안내 파일에 모든 상품이 있다", async () => {
    const urls = sitemap().map((x) => x.url);
    expect(new Set(urls).size).toBe(urls.length);
    const txt = await GET().text();
    for (const p of sellableProducts()) {
      expect(urls.some((u) => u.endsWith(productPageHref(p.id)))).toBe(true);
      expect(txt).toContain(productPageHref(p.id));
    }
    for (const k of ["/about", "/reports", "/fortune"]) expect(urls.some((u) => u.endsWith(k))).toBe(true);
  });
  it("주소 목록에 넣은 페이지를 로봇 안내가 막지 않는다", () => {
    const rules = ([] as { disallow?: string | string[] }[]).concat(robots().rules as never);
    const dis = rules.flatMap((r) => r.disallow ?? []);
    const blocked = (path: string) => dis.some((d) => (d.endsWith("$") ? path === d.slice(0, -1) : path.startsWith(d)));
    for (const x of sitemap()) expect([x.url, blocked(new URL(x.url).pathname)]).toEqual([x.url, false]);
    for (const p of ["/my", "/my/p/a", "/app", "/app/x", "/admin", "/order", "/pay/x", "/r/x"]) expect(blocked(p)).toBe(true);
  });
});
