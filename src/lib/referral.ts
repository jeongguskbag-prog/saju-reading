// 친구 초대와 추천 보상(서버 전용).
// - 회원마다 초대 코드가 하나 있고, 초대 링크(/?ref=코드&coupon=친구3000)로 들어온 친구가 감정서를 결제하면
//   초대한 회원에게 AI 상담 질문권을 넣어 준다. 친구는 상시 쿠폰(친구3000)으로 3,000원 할인을 받는다.
// - 보상은 '실제 결제가 끝난 주문'에만 준다(5,000원 이상 감정서). 결제를 취소하면 보상도 거둔다.
// - 한 회원이 받을 수 있는 보상은 REFERRAL_MAX_REWARDS건까지다.
import { createHmac } from "node:crypto";
import type { Order } from "./orders";
import { getMember } from "./member";
import { requireStore } from "./store";

/** 친구 한 명이 결제할 때마다 초대한 회원에게 넣는 AI 상담 질문 수 */
export const REFERRAL_REWARD_QUESTIONS = 3;
/** 보상 대상이 되는 최소 결제 금액(990원 한 장 운세는 제외) */
export const REFERRAL_MIN_AMOUNT = 5000;
/** 한 회원이 보상을 받을 수 있는 최대 건수 */
export const REFERRAL_MAX_REWARDS = 10;
/** 초대 링크를 누른 뒤 이 기간 안에 결제해야 보상 대상이 된다(일) */
export const REFERRAL_VALID_DAYS = 30;

const CODE_RE = /^F[0-9A-F]{7}$/;
const codeKey = (code: string) => `ref-code:${code}`;
const rewardKey = (orderId: string) => `ref-reward:${orderId}`;
const logKey = (memberId: string) => `ref-log:${memberId}`;

interface RewardRecord {
  memberId: string;
  questions: number;
  at: string;
  revoked?: boolean;
}

const secret = () => process.env.MEMBER_SESSION_SECRET || "local-referral";

/** 회원번호에서 만드는 초대 코드(같은 회원은 언제나 같은 코드). */
export function referralCodeFor(memberId: string): string {
  return "F" + createHmac("sha256", secret()).update(`ref:${memberId}`).digest("hex").slice(0, 7).toUpperCase();
}

export function normalizeRef(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const c = raw.trim().toUpperCase();
  return CODE_RE.test(c) ? c : null;
}

/** 회원의 초대 코드를 돌려주고, 코드 → 회원 연결을 저장해 둔다. */
export async function ensureReferralCode(memberId: string): Promise<string> {
  const code = referralCodeFor(memberId);
  await requireStore().setIfAbsent(codeKey(code), memberId);
  return code;
}

/** 초대 코드의 주인(회원번호). 없는 코드면 null. */
export async function findReferrer(raw: unknown): Promise<string | null> {
  const code = normalizeRef(raw);
  if (!code) return null;
  return (await requireStore().get<string>(codeKey(code))) ?? null;
}

/** 주문을 만들 때 초대 코드를 확인해 주문에 붙일 값을 돌려준다(스스로 초대한 주문·없는 코드는 붙이지 않는다). */
export async function referralForOrder(raw: unknown, buyerMemberId?: string): Promise<Order["referral"]> {
  const code = normalizeRef(raw);
  if (!code) return undefined;
  const memberId = await findReferrer(code);
  if (!memberId || memberId === buyerMemberId) return undefined;
  return { code, memberId };
}

/** 결제가 끝난 주문에 초대 코드가 붙어 있으면 초대한 회원에게 질문권을 넣어 준다. 이미 준 주문은 다시 주지 않는다. */
export async function rewardReferral(order: Order, now = new Date()): Promise<number> {
  const ref = order.referral;
  if (!ref || order.status !== "paid") return 0;
  if (order.testOrder || order.reviewTest || order.questionPack || order.gift) return 0;
  if (order.amount < REFERRAL_MIN_AMOUNT) return 0;
  const store = requireStore();
  const member = await getMember(ref.memberId);
  if (!member) return 0;
  // 초대 링크를 누른 뒤 기간이 지난 주문은 대상이 아니다(주문 생성 시각 기준).
  const created = new Date(order.createdAt).getTime();
  if (Number.isFinite(created) && now.getTime() - created > REFERRAL_VALID_DAYS * 86_400_000 + 3_600_000) return 0;
  const log = await store.listRange(logKey(member.id), 0, REFERRAL_MAX_REWARDS * 4);
  if (log.length >= REFERRAL_MAX_REWARDS) return 0;
  const record: RewardRecord = { memberId: member.id, questions: REFERRAL_REWARD_QUESTIONS, at: now.toISOString() };
  if (!(await store.setIfAbsent(rewardKey(order.id), record))) return 0;
  const fresh = (await getMember(member.id)) ?? member;
  await store.set(`member:${member.id}`, { ...fresh, paidQuestions: (fresh.paidQuestions ?? 0) + REFERRAL_REWARD_QUESTIONS });
  await store.listPush(logKey(member.id), order.id);
  return REFERRAL_REWARD_QUESTIONS;
}

/** 결제를 취소한 주문이면 넣어 준 질문권을 거둔다(이미 쓴 만큼은 0 아래로 내리지 않는다). */
export async function revokeReferral(orderId: string): Promise<boolean> {
  const store = requireStore();
  const rec = await store.get<RewardRecord>(rewardKey(orderId));
  if (!rec || rec.revoked) return false;
  await store.set(rewardKey(orderId), { ...rec, revoked: true });
  const member = await getMember(rec.memberId);
  if (member) await store.set(`member:${member.id}`, { ...member, paidQuestions: Math.max(0, (member.paidQuestions ?? 0) - rec.questions) });
  return true;
}

export interface ReferralSummary {
  code: string;
  /** 보상을 받은 친구 수(취소된 주문은 뺀다) */
  rewarded: number;
  /** 받은 질문권 합계 */
  questions: number;
}

export async function referralSummary(memberId: string): Promise<ReferralSummary> {
  const store = requireStore();
  const code = await ensureReferralCode(memberId);
  const ids = await store.listRange(logKey(memberId), 0, REFERRAL_MAX_REWARDS * 4);
  const recs = await Promise.all(ids.map((id) => store.get<RewardRecord>(rewardKey(id))));
  const live = recs.filter((r): r is RewardRecord => Boolean(r && !r.revoked));
  return { code, rewarded: live.length, questions: live.reduce((n, r) => n + r.questions, 0) };
}

/** 친구에게 보내는 초대 링크(친구 할인 쿠폰이 함께 들어 있다). */
export const referralUrl = (code: string, origin = "https://www.chungirok.com") => `${origin}/?ref=${code}&coupon=${encodeURIComponent("친구3000")}`;
