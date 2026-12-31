import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BirthInput } from "@/lib/saju/calc";
import { cancelOrder, confirmOrder, createOrder } from "@/lib/orders";
import { findOrCreateMember, getMember } from "@/lib/member";
import {
  ensureReferralCode,
  normalizeRef,
  referralCodeFor,
  referralForOrder,
  referralSummary,
  referralUrl,
  REFERRAL_MAX_REWARDS,
  REFERRAL_REWARD_QUESTIONS,
} from "@/lib/referral";
import { createMemoryStore, setStoreForTest } from "@/lib/store";

const input: BirthInput = { name: "홍길동", gender: "female", calendar: "solar", year: 1978, month: 8, day: 8, hour: 10, minute: 0 };
const now = new Date("2026-12-31T03:00:00Z");
const toss = (body: object) => vi.fn(async () => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } }));

beforeEach(() => {
  setStoreForTest(createMemoryStore());
  vi.stubEnv("TOSS_SECRET_KEY", "test_sk_dummy");
  vi.stubEnv("MEMBER_SESSION_SECRET", "x".repeat(40));
  vi.stubEnv("KAKAO_REST_API_KEY", "kakao-test-key");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function member(providerId: string) {
  return (await findOrCreateMember("kakao", providerId, "닉네임", now)).member;
}
async function friendPays(code: string, productId: "core" | "glance" = "core", buyerMemberId?: string) {
  const o = await createOrder(input, "a@b.co", productId, now, undefined, "010-1234-5678", ["email"], productId === "glance" ? { year: 2027 } : undefined, buyerMemberId, undefined, code);
  vi.stubGlobal("fetch", toss({ orderId: o.id, status: "DONE", totalAmount: o.amount, approvedAt: "2026-12-31T12:00:00+09:00" }));
  return (await confirmOrder({ paymentKey: `pk_${o.id}`, orderId: o.id, amount: o.amount }, now)).order;
}

describe("초대 코드", () => {
  it("회원마다 늘 같은 코드이고, 형식이 맞는 코드만 받는다", () => {
    const a = referralCodeFor("member_abc123456");
    expect(a).toBe(referralCodeFor("member_abc123456"));
    expect(a).toMatch(/^F[0-9A-F]{7}$/);
    expect(a).not.toBe(referralCodeFor("member_zzz123456"));
    expect(normalizeRef(a.toLowerCase())).toBe(a);
    expect(normalizeRef("abc")).toBeNull();
    expect(normalizeRef(undefined)).toBeNull();
  });

  it("초대 링크에 친구 할인 쿠폰이 함께 들어 있다", () => {
    expect(referralUrl("F1234ABC")).toBe("https://www.chungirok.com/?ref=F1234ABC&coupon=%EC%B9%9C%EA%B5%AC3000");
  });

  it("없는 코드와 스스로 초대한 주문은 붙이지 않는다", async () => {
    const m = await member("k1");
    const code = await ensureReferralCode(m.id);
    expect(await referralForOrder(code)).toEqual({ code, memberId: m.id });
    expect(await referralForOrder(code, m.id)).toBeUndefined();
    expect(await referralForOrder("F0000000")).toBeUndefined();
    expect(await referralForOrder("엉터리")).toBeUndefined();
  });
});

describe("추천 보상", () => {
  it("친구가 5,000원 이상 감정서를 결제하면 초대한 회원에게 질문권을 넣어 준다", async () => {
    const m = await member("k1");
    const code = await ensureReferralCode(m.id);
    const paid = await friendPays(code);
    expect(paid.referral).toEqual({ code, memberId: m.id });
    expect((await getMember(m.id))?.paidQuestions).toBe(REFERRAL_REWARD_QUESTIONS);
    const sum = await referralSummary(m.id);
    expect(sum.rewarded).toBe(1);
    expect(sum.questions).toBe(REFERRAL_REWARD_QUESTIONS);
  });

  it("990원 한 장 운세는 보상 대상이 아니다", async () => {
    const m = await member("k1");
    const code = await ensureReferralCode(m.id);
    await friendPays(code, "glance");
    expect((await getMember(m.id))?.paidQuestions ?? 0).toBe(0);
  });

  it("같은 주문을 다시 확인해도 보상은 한 번만 준다", async () => {
    const m = await member("k1");
    const code = await ensureReferralCode(m.id);
    const paid = await friendPays(code);
    await confirmOrder({ paymentKey: paid.paymentKey!, orderId: paid.id, amount: paid.amount }, now);
    expect((await getMember(m.id))?.paidQuestions).toBe(REFERRAL_REWARD_QUESTIONS);
  });

  it("결제를 취소하면 질문권을 거두고, 이미 쓴 만큼은 0 아래로 내리지 않는다", async () => {
    const m = await member("k1");
    const code = await ensureReferralCode(m.id);
    const paid = await friendPays(code);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ status: "CANCELED" }), { status: 200 })));
    await cancelOrder(paid.id, "고객 요청", now);
    expect((await getMember(m.id))?.paidQuestions).toBe(0);
    expect((await referralSummary(m.id)).rewarded).toBe(0);
  });

  it(`한 회원이 받는 보상은 ${REFERRAL_MAX_REWARDS}건까지다`, async () => {
    const m = await member("k1");
    const code = await ensureReferralCode(m.id);
    for (let i = 0; i < REFERRAL_MAX_REWARDS + 2; i++) await friendPays(code);
    expect((await getMember(m.id))?.paidQuestions).toBe(REFERRAL_MAX_REWARDS * REFERRAL_REWARD_QUESTIONS);
  });

  it("초대 코드 없이 산 주문은 아무에게도 보상하지 않는다", async () => {
    const m = await member("k1");
    await ensureReferralCode(m.id);
    const paid = await friendPays("F0000000");
    expect(paid.referral).toBeUndefined();
    expect((await getMember(m.id))?.paidQuestions ?? 0).toBe(0);
  });
});
