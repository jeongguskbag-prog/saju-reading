import type { MetadataRoute } from "next";
import { CANONICAL_ORIGIN } from "@/lib/canonical";
import { STORIES } from "@/lib/stories";
import { sellableProducts } from "@/lib/product";
import { productPageHref } from "@/lib/product-pages";

/** 검색 엔진에 알릴 공개 페이지 목록 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly") => ({
    url: `${CANONICAL_ORIGIN}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "weekly"),
    page("/about", 0.9, "weekly"),
    page("/reports", 0.9, "weekly"),
    page("/fortune", 0.8, "weekly"),
    ...sellableProducts().map((p) => page(productPageHref(p.id), 0.9, "monthly")),
    page("/today", 0.8, "daily"),
    page("/guide", 0.7, "monthly"),
    page("/gift", 0.6, "monthly"),
    page("/story", 0.7, "weekly"),
    page("/animal", 0.6, "monthly"),
    page("/tarot", 0.6, "monthly"),
    page("/zodiac", 0.6, "monthly"),
    page("/tarot/ai", 0.5, "monthly"),
    page("/dream", 0.7, "monthly"),
    page("/myeongri", 0.7, "monthly"),
    page("/manseryeok", 0.8, "monthly"),
    page("/son-eopneun-nal", 0.8, "monthly"),
    page("/help", 0.6, "monthly"),
    page("/dream/ask", 0.5, "monthly"),
    ...STORIES.map((s) => page(`/story/${s.slug}`, 0.6, "monthly")),
    page("/zh-tw", 0.5, "weekly"),
    page("/zh-hk", 0.5, "weekly"),
    page("/en", 0.5, "weekly"),
    page("/terms", 0.2, "monthly"),
    page("/privacy", 0.2, "monthly"),
    page("/refund", 0.2, "monthly"),
  ];
}
