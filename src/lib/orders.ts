// 주문 → 결제 승인 → 리포트 토큰 발급(서버 전용).
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { claimCouponUse, CouponError, previewCoupon, releaseCouponUse, type CouponApplied } from "./coupon";
import { computeReleaseAt, isReleased, orderReleaseAt, releaseMinutes } from "./release";
import { calculateSaju, InputError, type BirthInput, type SajuChart } from "./saju/calc";
import { DEFAULT_PRODUCT, PRODUCTS, REPORT_VALID_DAYS, SALES_OPEN, sellableProducts, type Product, type ProductId } from "./product";
import type { ReportPartKey as PartKey, PartResult } from "./report-shared";
import { getStore, requireStore } from "./store";
import type { NamingRequest } from "./naming/engine";
import { isExtraKind, type ExtraKind } from "./extras/kinds";
import { isKakaoEnabled, isSmsEnabled, normalizePhone, type PhoneChannel } from "./sms";
export { phoneChannels, type PhoneChannel } from "./sms";

/** 주문번호·결제 내역을 받을 곳 */
export type NotifyTarget = "email" | "kakao" | "sms";
import { isAiEnabled } from "./reading";

export interface Order {
  id: string;
  /** 토스 결제창에 넘기는 구매자 식별 값(무작위) */
  customerKey: string;
  input: BirthInput;
  email: string;
  /** 상품. 예전 주문(상품 구분 전)은 종합 감정서로 본다. */
  productId?: ProductId;
  amount: number;
  orderName: string;
  status: "pending" | "paid" | "cancelled";
  /** 결제 취소 시각·사유(관리자가 취소한 주문) */
  cancelledAt?: string;
  cancelReason?: string;
  /** 정식 오픈 전 심사용 테스트 결제(승인 직후 자동 취소, 감정서 없음) */
  reviewTest?: boolean;
  createdAt: string;
  paidAt?: string;
  paymentKey?: string;
  method?: string;
  /** 결제 후 발급하는 리포트 열람 토큰 */
  token?: string;
  /** 작명록 신청서(작명록 주문만) */
  naming?: NamingRequest;
  /** 추가 상품 신청서(궁합의 상대 생년월일시 등) */
  extra?: { kind: ExtraKind; request: unknown };
  /** 감정서 링크를 문자로 받을 휴대폰 번호(숫자만). 있으면 완성 때 문자를 보낸다. */
  phone?: string;
  /** 주문번호·결제 내역을 받을 곳(손님이 고른 곳 모두로 보낸다) */
  notify?: NotifyTarget[];
  /** 휴대폰으로 받는 곳(카카오톡 알림톡·문자, 둘 다 가능) */
  channels?: PhoneChannel[];
  /** 토스 결제 영수증 주소 */
  receiptUrl?: string;
  /** 결제 상세(토스 승인 응답에서 필요한 것만: 카드사·가린 카드번호·할부·승인번호, 간편결제) */
  payment?: {
    card?: { company?: string; number?: string; installmentPlanMonths?: number; approveNo?: string };
    easyPay?: string;
    approvedAt?: string;
  };
  /** 예전 주문: 휴대폰으로 받는 방법 하나 */
  channel?: PhoneChannel;
  /** 파일(PDF·HTML)을 보내기로 예약한 시각(ISO). 있으면 완성되어도 바로 보내지 않고 이때 보낸다. */
  deliverAt?: string;
  /** 감정서 본문을 화면에 열고 메일·문자로 보내는 시각(ISO). 결제할 때 상품별 대기 시간으로 정한다. */
  releaseAt?: string;
  /** 회원 보관함에 든 주문이면 회원번호. 보관함의 감정서는 열람 기간 없이 계속 열 수 있다. */
  memberId?: string;
  /** AI 상담 질문권 주문(감정서가 아니다). 결제하면 회원에게 질문권을 넣어 준다. */
  questionPack?: { id: string; count: number };
  /** 선물 주문(감정서가 아니다). 결제하면 받는 분이 생년월일시를 넣어 감정서를 받는 선물 링크가 생긴다. */
  gift?: { productId: ProductId; from: string; to: string; message?: string; code: string; redeemedOrderId?: string; redeemedAt?: string };
  /** 선물로 받은 감정서면 선물 주문번호 */
  giftOrderId?: string;
  /** 쓴 할인 쿠폰(amount는 할인 뒤 금액) */
  coupon?: CouponApplied;
  /** 친구 초대 링크로 들어와 산 주문이면 초대 코드와 초대한 회원(결제가 끝나면 초대한 회원에게 보상) */
  referral?: { code: string; memberId: string };
  /** 시험 주문 표시(관리자가 붙인다). 관리 화면 목록·건수·금액·CSV에서 빠진다. 감정서와 손님 화면에는 영향이 없다. */
  testOrder?: boolean;
}

export class OrderError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

const PENDING_TTL = 60 * 60 * 48; // 결제하지 않은 주문은 이틀 뒤 지운다.
export const orderKey = (id: string) => `order:${id}`;
export const reportKey = (token: string) => `report:${token}`;
const partKey = (token: string, part: PartKey) => `report:${token}:part:${part}`;
const lockKey = (token: string, part: PartKey) => `lock:${token}:${part}`;

/** 결제한 주문번호 목록(최근 것이 앞) */
export const PAID_INDEX = "orders:paid";

/** 최근 결제한 주문들. 시험 주문 표시가 붙은 주문은 기본으로 뺀다(opts.testOnly면 시험 주문만). */
export async function listPaidOrders(limit = 200, offset = 0, opts: { testOnly?: boolean } = {}): Promise<Order[]> {
  const store = requireStore();
  // 시험 주문이 빠지는 만큼 모자라지 않게, 넉넉히 읽어 거른 뒤 limit만큼 자른다.
  const ids = await store.listRange(PAID_INDEX, offset, offset + limit * 2 + 49);
  const orders = (await Promise.all(ids.map((id) => getOrder(id)))).filter((o): o is Order => Boolean(o));
  return orders.filter((o) => Boolean(o.testOrder) === Boolean(opts.testOnly)).slice(0, limit);
}

/** 시험 주문 쿠폰 코드: 이 쿠폰으로 낸 주문은 한꺼번에 시험 주문으로 표시할 수 있다. */
export const TEST_COUPON_CODE = "TEST1204";

/** 주문 하나를 시험 주문으로 표시하거나 되돌린다. */
export async function setTestOrder(orderId: string, flag: boolean): Promise<boolean> {
  const order = await getOrder(orderId);
  if (!order) return false;
  const next: Order = { ...order };
  if (flag) next.testOrder = true;
  else delete next.testOrder;
  await requireStore().set(orderKey(order.id), next);
  return true;
}

/** 시험 쿠폰으로 낸 주문·심사용 시험 결제를 한꺼번에 시험 주문으로 표시한다. 새로 표시한 건수를 돌려준다. */
export async function markTestOrdersInBulk(scan = 2000): Promise<number> {
  const store = requireStore();
  const ids = await store.listRange(PAID_INDEX, 0, scan - 1);
  let n = 0;
  for (const id of ids) {
    const o = await getOrder(id);
    if (!o || o.testOrder) continue;
    if (o.coupon?.code === TEST_COUPON_CODE || o.reviewTest) {
      await store.set(orderKey(o.id), { ...o, testOrder: true });
      n++;
    }
  }
  return n;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return email.length <= 100 && EMAIL_RE.test(email);
}

/** 토스 결제창·승인 키와 저장소, AI 키가 모두 있어야 결제를 연다. */
export function checkoutConfig(opts: { admin?: boolean } = {}): {
  enabled: boolean;
  clientKey: string | null;
  testMode: boolean;
  /** 정식 오픈 전(테스트 키) 손님 결제: 결제창·카드 인증까지 그대로 거치고, 승인 직후 자동 취소하며 감정서는 만들지 않는다(토스 심사용). */
  reviewOnly: boolean;
  mobilePhone: boolean;
  sms: boolean;
  kakao: boolean;
  release: Record<ProductId, number>;
} {
  const clientKey = process.env.TOSS_CLIENT_KEY || null;
  const secret = process.env.TOSS_SECRET_KEY;
  const testKey = Boolean(clientKey?.startsWith("test_"));
  // 테스트 키는 돈이 나가지 않는 결제라, 그대로 열면 누구나 감정서를 받아 갈 수 있다. 그래서 실제 사이트(production)에서
  // 관리자가 아닌 손님의 테스트 결제는 '심사용'으로만 연다: 결제창과 카드 결제 과정은 똑같이 보이고(토스페이먼츠 심사),
  // 승인되면 바로 자동 취소하고 감정서는 만들지 않는다. 관리 화면에 로그인한 브라우저(관리자)는 테스트 결제로 감정서까지 받는다.
  // 손님에게도 테스트 결제로 감정서를 주려면 Vercel에 ALLOW_PUBLIC_TEST_PAYMENTS=1. live_ 키로 바꾸면 누구나 실제 결제를 한다.
  const reviewOnly =
    testKey && process.env.VERCEL_ENV === "production" && process.env.ALLOW_PUBLIC_TEST_PAYMENTS !== "1" && !opts.admin;
  const enabled = SALES_OPEN && Boolean(clientKey && secret && getStore() && isAiEnabled());
  return {
    enabled,
    clientKey: enabled ? clientKey : null,
    testMode: testKey,
    reviewOnly: enabled && reviewOnly,
    // 휴대폰 결제는 토스페이먼츠와 별도 계약이 필요해, 계약 후 TOSS_MOBILE_PHONE=1로 켠다.
    mobilePhone: enabled && process.env.TOSS_MOBILE_PHONE === "1",
    // 감정서 링크를 문자로 받기(솔라피 키·발신번호가 있을 때)
    sms: enabled && isSmsEnabled(),
    // 감정서 링크를 카카오톡 알림톡으로 받기(솔라피 + 카카오 채널·템플릿)
    kakao: enabled && isKakaoEnabled(),
    // 상품별 공개(발송)까지 대기 시간(분). 화면 안내에 쓴다.
    release: Object.fromEntries(Object.keys(PRODUCTS).map((id) => [id, releaseMinutes(id as ProductId)])) as Record<ProductId, number>,
  };
}

export const productOf = (order: Pick<Order, "productId">): Product => PRODUCTS[order.productId ?? DEFAULT_PRODUCT] ?? PRODUCTS[DEFAULT_PRODUCT];

export async function createOrder(
  input: BirthInput,
  email: string,
  productId: ProductId = DEFAULT_PRODUCT,
  now = new Date(),
  naming?: NamingRequest,
  phone?: string,
  targets: NotifyTarget[] = [...(email ? (["email"] as const) : []), ...(phone ? (["sms"] as const) : [])],
  extraRequest?: unknown,
  memberId?: string,
  couponCode?: unknown,
  referralCode?: unknown,
): Promise<Order> {
  const product = sellableProducts().find((p) => p.id === productId);
  if (!product) throw new OrderError("지금은 신청할 수 없는 상품입니다.");
  if (!input.name?.trim()) throw new OrderError("감정서에 들어갈 성함을 적어 주세요.");
  // 연락처: 이메일·휴대폰 번호를 받고, 주문번호·결제 내역을 받을 곳(이메일·카카오톡·문자)을 고른 곳 모두로 보낸다.
  // 연락처는 주문 조회(주문번호 + 연락처)에도 쓴다.
  const notify = [...new Set(targets)].filter((t): t is NotifyTarget => t === "email" || t === "kakao" || t === "sms");
  const picked = notify.filter((t): t is PhoneChannel => t !== "email");
  const mobile = phone ? normalizePhone(phone) : null;
  if (!notify.length) throw new OrderError("주문번호와 결제 내역을 받을 곳(이메일·카카오톡·문자)을 하나 이상 골라 주세요.");
  if (phone && !mobile) throw new OrderError("휴대폰 번호를 확인해 주세요. (예: 010-1234-5678)");
  if (picked.length && !mobile) throw new OrderError("카카오톡·문자로 받을 휴대폰 번호를 적어 주세요.");
  if (email && !isValidEmail(email)) throw new OrderError("이메일 주소를 확인해 주세요.");
  if (notify.includes("email") && !email) throw new OrderError("이메일로 받을 이메일 주소를 적어 주세요.");
  if (picked.includes("sms") && !isSmsEnabled()) throw new OrderError("지금은 문자로 받을 수 없습니다. 다른 곳으로 받아 주세요.");
  if (picked.includes("kakao") && !isKakaoEnabled()) throw new OrderError("지금은 카카오톡으로 받을 수 없습니다. 다른 곳으로 받아 주세요.");
  const chart = calculateSaju(input, now); // 입력 오류(InputError)는 호출한 쪽에서 메시지로 돌려준다.
  if (product.parts.includes("naming")) {
    if (!naming) throw new OrderError("작명 신청 내용을 적어 주세요.");
    // 결제 전에 이름 후보를 실제로 뽑아 보아, 조건이 맞지 않는 신청은 결제 전에 알려 준다.
    const { computeNaming, NamingError } = await import("./naming/engine");
    try {
      computeNaming(chart, naming);
    } catch (error) {
      if (error instanceof NamingError) throw new OrderError(error.message);
      throw error;
    }
  }
  let extra: Order["extra"];
  if (isExtraKind(product.id)) {
    const { parseExtraRequest } = await import("./extras/requests");
    const parsedExtra = parseExtraRequest(product.id, extraRequest);
    if (!parsedExtra.ok) throw new OrderError(parsedExtra.error);
    const { checkExtra, ExtraError } = await import("./extras/generate");
    try {
      await checkExtra(chart, product.id, parsedExtra.value, now);
    } catch (error) {
      if (error instanceof ExtraError) throw new OrderError(error.message);
      if (error instanceof InputError) throw new OrderError(`상대 분의 생년월일시를 확인해 주세요. (${error.message})`);
      throw error;
    }
    extra = { kind: product.id, request: parsedExtra.value };
  }
  let coupon: CouponApplied | undefined;
  if (couponCode) {
    try {
      const { label: _label, ...applied } = await previewCoupon(couponCode, product.id, product.price, now);
      coupon = applied;
    } catch (error) {
      if (error instanceof CouponError) throw new OrderError(error.message);
      throw error;
    }
  }
  const referral = referralCode ? await (await import("./referral")).referralForOrder(referralCode, memberId).catch(() => undefined) : undefined;
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
  const order: Order = {
    id: `CGR-${ymd}-${randomBytes(8).toString("hex")}`,
    customerKey: randomUUID(),
    input,
    email,
    productId: product.id,
    amount: product.price - (coupon?.discount ?? 0),
    orderName: product.name,
    ...(coupon ? { coupon } : {}),
    ...(product.parts.includes("naming") && naming ? { naming } : {}),
    ...(extra ? { extra } : {}),
    notify,
    ...(mobile ? { phone: mobile, channels: picked } : {}),
    status: "pending",
    createdAt: now.toISOString(),
    ...(memberId ? { memberId } : {}),
    ...(referral ? { referral } : {}),
  };
  await requireStore().set(orderKey(order.id), order, PENDING_TTL);
  return order;
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[A-Za-z0-9_=-]{6,64}$/.test(id)) return null;
  return requireStore().get<Order>(orderKey(id));
}

interface TossPayment {
  orderId: string;
  status: string;
  totalAmount: number;
  method?: string;
  approvedAt?: string;
  receipt?: { url?: string };
  /** 카드사·간편결제 등 결제 상세(관리용으로 남긴다) */
  card?: { company?: string; issuerCode?: string; number?: string; installmentPlanMonths?: number; approveNo?: string };
  easyPay?: { provider?: string };
}

async function tossConfirm(paymentKey: string, orderId: string, amount: number): Promise<TossPayment> {
  const secret = process.env.TOSS_SECRET_KEY;
  if (!secret) throw new OrderError("결제 설정이 없습니다.", 503);
  const base = (process.env.TOSS_API_BASE || "https://api.tosspayments.com").replace(/\/$/, "");
  const res = await fetch(`${base}/v1/payments/confirm`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${secret}:`).toString("base64")}`,
      "Content-Type": "application/json",
      // 같은 주문을 두 번 승인 요청해도 한 번만 처리되도록.
      "Idempotency-Key": `confirm-${orderId}`,
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as TossPayment & { code?: string; message?: string };
  if (!res.ok) {
    // 토스 오류 코드를 남겨 둔다(Vercel 로그·주문 조회 때 원인을 바로 알 수 있도록). 손님 화면에는 코드도 함께 보여 준다.
    console.error("토스 결제 승인 실패", { orderId, status: res.status, code: data.code, message: data.message });
    const msg = data.message || "결제 승인에 실패했습니다.";
    throw new OrderError(data.code ? `${msg} (오류 코드: ${data.code})` : msg, res.status >= 500 ? 502 : 400);
  }
  return data;
}

/**
 * 결제창에서 돌아온 값으로 결제를 승인하고 리포트 토큰을 발급한다.
 * 새로고침 등으로 다시 불려도 이미 승인된 주문이면 같은 토큰을 돌려준다.
 */
export async function confirmOrder(
  params: { paymentKey: string; orderId: string; amount: number },
  now = new Date(),
  opts: { reviewOnly?: boolean } = {},
): Promise<{ order: Order; justPaid: boolean; reviewOnly?: boolean }> {
  const store = requireStore();
  const order = await getOrder(params.orderId);
  if (!order) throw new OrderError("주문을 찾을 수 없습니다. 결제 시간이 오래 지났다면 다시 주문해 주세요.", 404);
  if (order.status === "paid") {
    if (order.paymentKey !== params.paymentKey) throw new OrderError("이미 결제가 끝난 주문입니다.", 409);
    return { order, justPaid: false };
  }
  // 심사용 테스트 결제를 새로고침한 경우: 이미 자동 취소한 주문
  if (order.status === "cancelled" && order.reviewTest && order.paymentKey === params.paymentKey) return { order, justPaid: false, reviewOnly: true };
  // 결제창을 거치며 금액이 바뀌지 않았는지 서버에 저장한 금액과 비교한다.
  if (params.amount !== order.amount) throw new OrderError("결제 금액이 주문 금액과 다릅니다.");

  // 쿠폰 사용 횟수는 결제 승인 직전에 센다(한도를 넘으면 결제하지 않는다). 승인이 실패하면 되돌린다.
  if (order.coupon) {
    try {
      await claimCouponUse(order.coupon.code);
    } catch (error) {
      if (error instanceof CouponError) throw new OrderError(error.message, 409);
      throw error;
    }
  }
  // 100% 쿠폰으로 0원이 된 주문: 결제창·토스 승인 없이 끝낸다(쿠폰은 서버에 저장된 100% 쿠폰만 해당).
  const free = order.amount === 0 && order.coupon !== undefined && params.paymentKey === `FREE-${order.id}`;
  if (order.amount === 0 && !free) throw new OrderError("결제 정보를 확인하지 못했습니다.", 400);
  let payment: TossPayment;
  try {
    payment = free
      ? { orderId: order.id, status: "DONE", totalAmount: 0, method: "무료 쿠폰", approvedAt: now.toISOString() }
      : await tossConfirm(params.paymentKey, order.id, order.amount);
  } catch (error) {
    if (order.coupon) await releaseCouponUse(order.coupon.code).catch(() => undefined);
    throw error;
  }
  if (payment.status !== "DONE" || payment.totalAmount !== order.amount || payment.orderId !== order.id) {
    throw new OrderError("결제 승인 결과가 주문과 맞지 않습니다. 고객센터로 문의해 주세요.", 502);
  }
  if (opts.reviewOnly && !free) {
    // 심사용 테스트 결제: 승인까지 확인한 뒤 바로 취소하고, 감정서·선물·질문권은 만들지 않는다.
    await tossCancel(params.paymentKey, order.id, "정식 오픈 전 테스트 결제 자동 취소");
    if (order.coupon) await releaseCouponUse(order.coupon.code).catch(() => undefined);
    const cancelled: Order = {
      ...order,
      status: "cancelled",
      paymentKey: params.paymentKey,
      method: payment.method,
      cancelledAt: now.toISOString(),
      cancelReason: "정식 오픈 전 테스트 결제 자동 취소",
      reviewTest: true,
    };
    await store.set(orderKey(order.id), cancelled);
    return { order: cancelled, justPaid: false, reviewOnly: true };
  }
  const paid: Order = {
    ...order,
    status: "paid",
    paidAt: payment.approvedAt ? new Date(payment.approvedAt).toISOString() : now.toISOString(),
    paymentKey: params.paymentKey,
    method: payment.method,
    ...(payment.receipt?.url ? { receiptUrl: payment.receipt.url } : {}),
    payment: {
      ...(payment.card
        ? { card: { company: payment.card.company ?? payment.card.issuerCode, number: payment.card.number, installmentPlanMonths: payment.card.installmentPlanMonths, approveNo: payment.card.approveNo } }
        : {}),
      ...(payment.easyPay?.provider ? { easyPay: payment.easyPay.provider } : {}),
      approvedAt: payment.approvedAt,
    },
    token: randomBytes(24).toString("base64url"),
  };
  if (!paid.questionPack && !paid.gift) paid.releaseAt = computeReleaseAt(productOf(paid).id, new Date(paid.paidAt!)).toISOString();
  await store.set(orderKey(order.id), paid);
  await store.set(reportKey(paid.token!), order.id);
  // 결제한 주문 목록(관리 화면·내보내기). 주문 내용(결제 정보·사주 입력·연락처)은 order:주문번호에 그대로 남는다.
  await store.listPush(PAID_INDEX, order.id);
  // 로그인한 회원이 산 감정서는 그 회원의 보관함에 넣는다(회원 모듈이 주문 모듈을 쓰므로 여기서는 필요할 때 불러온다).
  if (paid.gift) {
    // 선물 링크를 연다(선물 코드 → 선물 주문).
    await store.set(`gift-code:${paid.gift.code}`, paid.id);
  }
  if (paid.memberId && !paid.questionPack && !paid.gift) {
    const { linkOrder } = await import("./member");
    await linkOrder(paid.memberId, paid.id).catch((error) => console.error("보관함에 넣지 못했습니다", error));
  }
  // 친구 초대 링크로 산 주문이면 초대한 회원에게 AI 상담 질문권을 넣어 준다(실패해도 결제는 그대로 끝낸다).
  if (paid.referral) {
    const { rewardReferral } = await import("./referral");
    await rewardReferral(paid, now).catch((error) => console.error("추천 보상을 넣지 못했습니다", error));
  }
  return { order: paid, justPaid: true };
}

export { isReleased, orderReleaseAt };

/** 공개 시각을 바꾼다(관리자 '지금 보내기'). */
export async function setReleaseAt(orderId: string, at: Date): Promise<Order | null> {
  const order = await getOrder(orderId);
  if (!order) return null;
  const next: Order = { ...order, releaseAt: at.toISOString() };
  await requireStore().set(orderKey(orderId), next);
  return next;
}

/** 토스에 전액 취소를 요청한다. 이미 취소된 결제(ALREADY_CANCELED_PAYMENT)는 성공으로 본다. */
async function tossCancel(paymentKey: string, orderId: string, reason: string): Promise<void> {
  const secret = process.env.TOSS_SECRET_KEY;
  if (!secret) throw new OrderError("결제 설정이 없습니다.", 503);
  const base = (process.env.TOSS_API_BASE || "https://api.tosspayments.com").replace(/\/$/, "");
  const res = await fetch(`${base}/v1/payments/${encodeURIComponent(paymentKey)}/cancel`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${secret}:`).toString("base64")}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `cancel-${orderId}`,
    },
    body: JSON.stringify({ cancelReason: reason.slice(0, 200) || "고객 요청" }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as { status?: string; code?: string; message?: string };
  if (!res.ok && data.code !== "ALREADY_CANCELED_PAYMENT") throw new OrderError(data.message || "결제를 취소하지 못했습니다.", res.status >= 500 ? 502 : 400);
}

/**
 * 관리자 결제 취소: 토스에 전액 취소를 요청하고 주문을 '취소'로 바꾼다. 취소한 주문의 감정서는 열리지 않고 보내지 않는다.
 * 감정서 공개(발송) 전 취소 요청은 전액 환불한다(환불 규정).
 */
export async function cancelOrder(orderId: string, reason: string, now = new Date()): Promise<Order> {
  const order = await getOrder(orderId);
  if (!order) throw new OrderError("주문을 찾지 못했습니다.", 404);
  if (order.status === "cancelled") return order;
  if (order.status !== "paid" || !order.paymentKey) throw new OrderError("결제가 끝난 주문만 취소할 수 있습니다.");
  if (order.gift?.redeemedOrderId) throw new OrderError("받는 분이 이미 사용한 선물은 취소할 수 없습니다. 받은 감정서(주문번호 " + order.gift.redeemedOrderId + ")를 확인해 주세요.");
  // 선물: 받는 중이거나 받은 선물은 취소하지 않는다(받기와 같은 잠금을 잡는다. 취소되면 상태가 바뀌어 다시 받을 수 없다).
  if (order.gift && !order.gift.redeemedOrderId && !(await requireStore().setIfAbsent(`gift-redeem:${order.gift.code}`, now.toISOString(), 600))) {
    throw new OrderError("받는 분이 지금 선물을 받는 중입니다. 잠시 뒤 다시 확인해 주세요.", 409);
  }
  if (order.amount > 0) await tossCancel(order.paymentKey, order.id, reason);
  const cancelled: Order = { ...order, status: "cancelled", cancelledAt: now.toISOString(), cancelReason: reason.slice(0, 200) };
  if (order.coupon) await releaseCouponUse(order.coupon.code).catch(() => undefined);
  await requireStore().set(orderKey(order.id), cancelled);
  if (order.referral) {
    const { revokeReferral } = await import("./referral");
    await revokeReferral(order.id).catch((error) => console.error("추천 보상을 거두지 못했습니다", error));
  }
  return cancelled;
}

/** PDF를 만드는 서버 브라우저만 공개 전 감정서를 열 수 있게 하는 서명 */
export function renderSignature(token: string): string {
  const secret = process.env.RENDER_SECRET || process.env.TOSS_SECRET_KEY || process.env.MEMBER_SESSION_SECRET || "local-render";
  return createHmac("sha256", secret).update(`render:${token}`).digest("base64url").slice(0, 32);
}

export interface Report {
  order: Order;
  product: Product;
  chart: SajuChart;
  /** 열람 마감 시각(ISO) */
  expiresAt: string;
  expired: boolean;
  /** 회원 보관함의 감정서: 열람 기간 없이 계속 열 수 있고 풀이도 지우지 않는다. */
  kept: boolean;
}

const DAY = 86_400_000;

/**
 * 결제한 리포트. 감정 연도가 바뀌지 않도록 결제 시점 기준으로 명식을 계산한다.
 * 결제 후 REPORT_VALID_DAYS일이 지나면 expired로 돌려준다(풀이는 열지 않는다). 회원 보관함의 감정서는 기간이 없다.
 */
export async function getReport(token: string, now = new Date()): Promise<Report | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const store = requireStore();
  const orderId = await store.get<string>(reportKey(token));
  if (!orderId) return null;
  const order = await getOrder(orderId);
  if (!order || order.status !== "paid" || order.token !== token) return null;
  // 질문권·선물 주문에는 감정서가 없다.
  if (order.questionPack || order.gift) return null;
  const paidAt = new Date(order.paidAt ?? order.createdAt);
  const expiresAt = new Date(paidAt.getTime() + REPORT_VALID_DAYS * DAY);
  return {
    order,
    product: productOf(order),
    chart: calculateSaju(order.input, paidAt),
    expiresAt: expiresAt.toISOString(),
    expired: !order.memberId && now.getTime() > expiresAt.getTime(),
    kept: Boolean(order.memberId),
  };
}

export async function getSavedPart(token: string, part: PartKey): Promise<PartResult | null> {
  return requireStore().get<PartResult>(partKey(token, part));
}

export async function getSavedParts(token: string, parts: readonly PartKey[]): Promise<Partial<Record<PartKey, PartResult>>> {
  const out: Partial<Record<PartKey, PartResult>> = {};
  await Promise.all(
    parts.map(async (p) => {
      const r = await getSavedPart(token, p);
      if (r) out[p] = r;
    }),
  );
  return out;
}

/** 풀이는 열람 기간이 끝나고 하루 뒤 저장소에서 지운다. expiresAt이 없으면(회원 보관함) 지우지 않는다. */
export async function savePart(token: string, part: PartKey, result: PartResult, expiresAt?: string, now = new Date()): Promise<void> {
  const ttl = expiresAt ? Math.max(3600, Math.ceil((new Date(expiresAt).getTime() + DAY - now.getTime()) / 1000)) : undefined;
  await requireStore().set(partKey(token, part), result, ttl);
}

/** 발송 예약 시각을 적거나(null이면) 지운다. */
export async function setDeliverAt(orderId: string, deliverAt: string | null): Promise<void> {
  const store = requireStore();
  const order = await getOrder(orderId);
  if (!order) return;
  const { deliverAt: _old, ...rest } = order;
  void _old;
  await store.set(orderKey(orderId), deliverAt ? { ...rest, deliverAt } : rest);
}

/** 손님이 감정서 파일을 내려받았다고 적는다(파일 받기 주소가 파일을 내줄 때). */
export async function markSaved(orderId: string, ext: "pdf" | "html"): Promise<void> {
  await requireStore().set(`saved:${orderId}:${ext}`, new Date().toISOString(), 60 * 60 * 24 * 40);
}

/** 손님이 PDF·HTML 두 파일을 모두 내려받았는지 */
export async function savedBoth(orderId: string): Promise<boolean> {
  const store = requireStore();
  const [pdf, html] = await Promise.all([store.get(`saved:${orderId}:pdf`), store.get(`saved:${orderId}:html`)]);
  return Boolean(pdf && html);
}

/** 완성 메일을 한 번만 보내기 위한 표시. 처음 표시하면 true. */
export async function markMailed(orderId: string): Promise<boolean> {
  return requireStore().setIfAbsent(`mailed:${orderId}`, new Date().toISOString());
}

export async function unmarkMailed(orderId: string): Promise<void> {
  await requireStore().del(`mailed:${orderId}`);
}

/** 같은 파트를 두 곳에서 동시에 쓰지 않도록 5분짜리 잠금. 잠금을 얻으면 true. */
export async function lockPart(token: string, part: PartKey): Promise<boolean> {
  return requireStore().setIfAbsent(lockKey(token, part), 1, 300);
}

export async function unlockPart(token: string, part: PartKey): Promise<void> {
  await requireStore().del(lockKey(token, part));
}

/** 감정서 링크(토큰)로 주문을 찾는다. 취소된 주문도 돌려준다(취소 안내 화면용). */
export async function orderByToken(token: string): Promise<Order | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const orderId = await requireStore().get<string>(reportKey(token));
  const order = orderId ? await getOrder(orderId) : null;
  return order && order.token === token ? order : null;
}

/** 손님이 감정서 발송 전에 직접 취소할 수 있는 주문인지(선물로 받은 0원 감정서는 보낸 분이 고객센터로 취소). */
export function canCustomerCancel(order: Order, now = new Date()): boolean {
  return order.status === "paid" && !order.gift && !order.questionPack && !order.giftOrderId && order.amount > 0 && !isReleased(order, now);
}

/**
 * 손님의 발송 전 취소: 감정서 링크를 가진 사람(주문한 손님)이 공개·발송 시각 전에 신청을 취소하면 결제를 전액 취소한다.
 * 발송과 동시에 일어나지 않도록 발송 표시(mailed)를 먼저 잡는다. 결제 취소가 실패하면 표시를 풀어 정상 발송되게 한다.
 */
export async function customerCancel(token: string, now = new Date()): Promise<Order> {
  const order = await orderByToken(token);
  if (!order) throw new OrderError("주문을 찾지 못했습니다.", 404);
  if (order.status === "cancelled") return order;
  if (!canCustomerCancel(order, now)) {
    throw new OrderError(
      order.giftOrderId || order.gift
        ? "선물 감정서는 보내신 분이 고객센터로 취소를 요청해 주세요."
        : "이미 감정서를 보내 드린 주문은 취소·환불할 수 없습니다.",
      409,
    );
  }
  if (!(await markMailed(order.id))) throw new OrderError("이미 감정서를 보내 드린 주문은 취소·환불할 수 없습니다.", 409);
  try {
    return await cancelOrder(order.id, "고객 직접 취소(발송 전)", now);
  } catch (error) {
    await unmarkMailed(order.id).catch(() => undefined);
    throw error;
  }
}
