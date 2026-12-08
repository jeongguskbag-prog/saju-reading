// 후기를 남긴 손님께 드리는 1회용 감사 할인 쿠폰(서버 전용).
// 별점·내용과 관계없이 후기를 저장하면 주문마다 한 번만 만든다(후기를 지웠다 다시 써도 같은 쿠폰).
import { randomBytes } from "node:crypto";
import { createCoupon } from "./coupon";
import { REVIEW_COUPON } from "./review-coupon-info";
import { requireStore } from "./store";

export interface ReviewCoupon {
  code: string;
  percent: number;
  expires: string;
}

const kstDay = (d: Date) => new Date(d.getTime() + 9 * 3_600_000).toISOString().slice(0, 10);

export async function grantReviewCoupon(orderId: string, now = new Date()): Promise<ReviewCoupon | null> {
  const store = requireStore();
  const key = `review-coupon:${orderId}`;
  const prev = await store.get<{ code: string; expires: string }>(key);
  if (prev) return { ...prev, percent: REVIEW_COUPON.percent };
  const expires = kstDay(new Date(now.getTime() + REVIEW_COUPON.days * 86_400_000));
  for (let i = 0; i < 3; i++) {
    const code = "R" + randomBytes(5).toString("hex").toUpperCase().slice(0, 7);
    try {
      await createCoupon({ code, percent: REVIEW_COUPON.percent, maxUses: 1, expiresAt: expires, note: `후기 감사 ${orderId}`.slice(0, 60) }, now);
      if (!(await store.setIfAbsent(key, { code, expires }))) {
        // 동시에 다른 요청이 먼저 만들었다면 그 쿠폰을 보여 주고 방금 만든 것은 쓰지 않게 끈다.
        const first = await store.get<{ code: string; expires: string }>(key);
        if (first) return { ...first, percent: REVIEW_COUPON.percent };
      }
      return { code, percent: REVIEW_COUPON.percent, expires };
    } catch {
      // 드물게 코드가 겹치면 다시 만든다
    }
  }
  return null;
}
