import { beforeEach, describe, expect, it } from "vitest";
import { grantReviewCoupon } from "@/lib/review-coupon";
import { getCoupon, previewCoupon } from "@/lib/coupon";
import { createMemoryStore, setStoreForTest } from "@/lib/store";

beforeEach(() => setStoreForTest(createMemoryStore()));

describe("후기 감사 쿠폰", () => {
  it("주문마다 한 번만 만들고, 다시 불러도 같은 쿠폰을 준다", async () => {
    const a = await grantReviewCoupon("ord-1");
    const b = await grantReviewCoupon("ord-1");
    expect(a?.code).toBeTruthy();
    expect(b?.code).toBe(a?.code);
    expect(a?.percent).toBe(30);
    const other = await grantReviewCoupon("ord-2");
    expect(other?.code).not.toBe(a?.code);
  });
  it("1회용이고 기한이 있다", async () => {
    const a = await grantReviewCoupon("ord-3");
    const c = await getCoupon(a!.code);
    expect(c?.maxUses).toBe(1);
    expect(c?.percent).toBe(30);
    expect(c?.expiresAt).toBeTruthy();
    const p = await previewCoupon(a!.code, "core", 10000);
    expect(p.discount).toBe(3000);
  });
});
