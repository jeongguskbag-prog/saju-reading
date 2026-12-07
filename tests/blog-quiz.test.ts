import { beforeEach, describe, expect, it } from "vitest";
import { answerQuiz, normalizeBlogUrl, textOf, type Quiz } from "@/lib/blog-quiz";
import { getCoupon } from "@/lib/coupon";
import { createHash } from "node:crypto";
import { createMemoryStore, requireStore, setStoreForTest } from "@/lib/store";

const NOW = new Date("2026-12-07T03:00:00Z");
const URL1 = "https://pjk6322.blogspot.com/2026/12/blog-post_07.html";
const put = async (url: string) => {
  const quiz: Quiz = { url, title: "t", question: "q?", options: ["a", "b", "c"], answer: 1, explain: "e", createdAt: NOW.toISOString() };
  await requireStore().set(`quiz:${createHash("sha256").update(url).digest("hex").slice(0, 32)}`, quiz);
};

beforeEach(() => setStoreForTest(createMemoryStore()));

describe("블로그 퀴즈", () => {
  it("주소를 한 모양으로 맞추고, 정해진 블로그만 받는다", () => {
    expect(normalizeBlogUrl(URL1 + "?m=1#x")).toBe(URL1);
    expect(normalizeBlogUrl("https://m.blog.naver.com/pjk6322ko/224425682446")).toBe("https://blog.naver.com/pjk6322ko/224425682446");
    expect(normalizeBlogUrl("https://blog.naver.com/someone/224425682446")).toBeNull();
    expect(normalizeBlogUrl("https://evil.com/2026/12/a.html")).toBeNull();
    expect(textOf("<p>안녕&nbsp;하세요</p><script>x</script>")).toBe("안녕 하세요");
  });

  it("틀리면 쿠폰 없음, 맞으면 1회용 쿠폰, 같은 기기는 하루 1장", async () => {
    await put(URL1);
    expect((await answerQuiz(URL1, 0, "1.1.1.1", NOW)).correct).toBe(false);
    const r = await answerQuiz(URL1, 1, "1.1.1.1", NOW);
    expect(r.correct && r.code).toBeTruthy();
    const code = r.correct ? r.code! : "";
    const c = await getCoupon(code);
    expect(c?.maxUses).toBe(1);
    expect(c?.percent).toBe(20);
    const again = await answerQuiz(URL1, 1, "1.1.1.1", NOW);
    expect(again.correct && again.code).toBe(code);
  });

  it("같은 기기는 하루 5번까지만 도전", async () => {
    await put(URL1);
    for (let i = 0; i < 5; i++) await answerQuiz(URL1, 0, "2.2.2.2", NOW);
    await expect(answerQuiz(URL1, 1, "2.2.2.2", NOW)).rejects.toThrow();
  });
});

import { funnelBySource, normalizeSrc, trackStep } from "@/lib/funnel";
describe("유입 꼬리표", () => {
  it("꼬리표별로 단계를 센다", async () => {
    expect(normalizeSrc("Danggeun")).toBe("danggeun");
    expect(normalizeSrc("나쁜 값!")).toBeUndefined();
    await trackStep("visit", "abcdefgh12", NOW, "danggeun");
    await trackStep("checkout", undefined, NOW, "danggeun");
    await trackStep("paid", undefined, NOW, "danggeun");
    await trackStep("visit", "zzzzzzzz12", NOW, "blog");
    const rows = await funnelBySource(3, NOW);
    expect(rows[0]).toMatchObject({ src: "danggeun", counts: { visit: 1, checkout: 1, paid: 1 } });
    expect(rows.find((r) => r.src === "blog")?.counts.visit).toBe(1);
  });
});
