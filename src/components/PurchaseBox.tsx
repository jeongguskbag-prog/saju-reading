"use client";

import { storedRef } from "@/lib/ref-client";
import { DEFAULT_RELEASE_MINUTES, waitLabel } from "@/lib/release";
import { useEffect, useRef, useState } from "react";
import { topicFrom } from "@/lib/topic";
import { isMobile as isMobilePhone } from "@/lib/phone";
import { trackClient, trafficSource } from "@/lib/track-client";
import type { BirthInput } from "@/lib/saju/calc";
import { SupportBox } from "./SupportLinks";
import SamplePreview from "./SamplePreview";
import NamingFields, { emptyNamingForm, toNamingRequest, type NamingForm } from "./NamingFields";
import GunghapFields, { emptyGunghapForm, toGunghapRequest, type GunghapForm } from "./extras/GunghapFields";
import { isExtraKind } from "@/lib/extras/kinds";
import { newyearChoices } from "@/lib/extras/requests";
import IchingFields, { emptyIchingForm, toIchingRequest, type IchingForm } from "./extras/IchingFields";
import TaekilFields, { emptyTaekilForm, toTaekilRequest, type TaekilForm } from "./extras/TaekilFields";
import { DEFAULT_PRODUCT, PAGE_HINT, PRODUCTS, REPORT_VALID_DAYS, sellableProducts, withProductYears, won, type ProductId } from "@/lib/product";
import OpeningSoon from "./OpeningSoon";
import { requestTossPayment } from "@/lib/toss-pay";

export interface CheckoutInfo {
  enabled: boolean;
  testMode: boolean;
  /** 정식 오픈 전 손님 테스트 결제(승인 직후 자동 취소, 감정서 없음) */
  reviewOnly?: boolean;
  /** 휴대폰 결제를 열었는지(토스 계약 후 TOSS_MOBILE_PHONE=1) */
  mobilePhone: boolean;
  /** 감정서 링크를 문자로 받을 수 있는지(솔라피 설정) */
  sms?: boolean;
  /** 카카오톡 알림톡으로 받을 수 있는지(솔라피 + 카카오 채널·템플릿) */
  kakao?: boolean;
  /** 상품별 공개(발송)까지 대기 시간(분) */
  release?: Partial<Record<ProductId, number>>;
}

type PayMethod = "CARD" | "TRANSFER" | "MOBILE_PHONE";
type Target = "email" | "kakao" | "sms";
const TARGET_LABEL: Record<Target, string> = { email: "이메일", kakao: "카카오톡", sms: "문자" };

export { loadSdk } from "@/lib/toss-pay";

/** 무료 결과의 등급 카드 아래: 감정서를 고르고, 성함을 받아 토스 결제창을 연다. */
export default function PurchaseBox({
  input,
  checkout,
  years,
  pick,
}: {
  input: BirthInput;
  checkout: CheckoutInfo;
  years: [number, number];
  /** 맞춤 추천에서 고른 감정서(n은 같은 상품을 다시 눌러도 반응하게 하는 번호) */
  pick?: { id: ProductId; n: number } | null;
}) {
  const products = sellableProducts();
  const [productId, setProductId] = useState<ProductId>(DEFAULT_PRODUCT);
  const boxRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!pick || !products.some((p) => p.id === pick.id)) return;
    setProductId(pick.id);
    boxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pick?.n]);
  const [name, setName] = useState(input.name ?? "");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  // 주문번호·결제 내역과 감정서 파일(PDF·HTML)을 받을 곳. 여러 곳을 고르면 모두 보낸다.
  const offered: Target[] = ["email", ...(checkout.kakao ? (["kakao"] as const) : []), ...(checkout.sms ? (["sms"] as const) : [])];
  const [targets, setTargets] = useState<Target[]>(["email"]);
  const picked = targets.filter((t) => offered.includes(t));
  const toggleTarget = (t: Target) => setTargets((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  const [agree, setAgree] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>("CARD");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 할인 쿠폰: 주소의 ?coupon=코드 로 미리 채울 수 있다.
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; amount: number; label: string; productId: ProductId } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("coupon");
    if (q) {
      try { sessionStorage.setItem("chk-coupon", q.slice(0, 24)); } catch { /* 무시 */ }
      setCouponCode(q.slice(0, 24));
      setCouponOpen(true);
    }
  }, []);
  const errorRef = useRef<HTMLParagraphElement>(null);
  // 손님이 칸을 고치면 이전 안내는 지운다(고친 뒤에도 옛 안내가 남아 헷갈리지 않게).
  useEffect(() => {
    setError(null);
  }, [name, email, phone, agree]);
  // 빠진 항목 안내가 나오면 그 안내가 보이게 화면을 옮기고, 해당 입력 칸에 커서를 둔다.
  useEffect(() => {
    if (!error) return;
    const field = /휴대폰/.test(error) ? "buy-phone" : /이메일/.test(error) ? "buy-email" : /성함/.test(error) ? "buy-name" : null;
    const el = field ? document.getElementById(field) : null;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    } else errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error]);
  const [naming, setNaming] = useState<NamingForm>(emptyNamingForm);
  // 첫 화면 배너 등에서 ?p=상품으로 들어오면 그 상품을 골라 둔다.
  useEffect(() => {
    if (!window.AndroidBridge) trackClient("choose");
    const q = new URLSearchParams(location.search);
    // ?p=상품 이 먼저, 없으면 ?topic=주제(유튜브·블로그 링크)의 감정서
    const want = q.get("p") ?? topicFrom(q.get("topic"))?.product ?? null;
    if (want && sellableProducts().some((p) => p.id === want)) setProductId(want as ProductId);
  }, []);
  const product = PRODUCTS[productId];
  const wait = waitLabel(checkout.release?.[productId] ?? DEFAULT_RELEASE_MINUTES[productId]);
  const isNaming = productId === "naming";
  const [gunghap, setGunghap] = useState<GunghapForm>(() => emptyGunghapForm(input.gender));
  const isExtra = isExtraKind(productId);
  const yearChoices = newyearChoices();
  const [taekil, setTaekil] = useState<TaekilForm>(emptyTaekilForm);
  const [iching, setIching] = useState<IchingForm>(emptyIchingForm);
  // 10월부터는 내년을 먼저 고른다.
  const [newyearYear, setNewyearYear] = useState(() => (new Date().getMonth() >= 9 ? yearChoices[1] : yearChoices[0]));
  const coreProducts = products.filter((p) => !isExtraKind(p.id));
  const extraProducts = products.filter((p) => isExtraKind(p.id));

  async function onBuy(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    let namingReq: unknown;
    if (isNaming) {
      const r = toNamingRequest(naming);
      if (!r.ok) return setError(r.error);
      namingReq = r.value;
    }
    let extraReq: unknown;
    if (productId === "gunghap") {
      const r = toGunghapRequest(gunghap);
      if (!r.ok) return setError(r.error);
      extraReq = r.value;
    }
    if (productId === "newyear") extraReq = { year: newyearYear };
    if (productId === "ziwei" && (input.hour === null || input.hour === undefined))
      return setError("자미두수 명반은 태어난 시각이 있어야 세울 수 있습니다. 위 입력 칸에서 시각을 넣고 다시 확인해 주세요.");
    if (productId === "iching") {
      const r = toIchingRequest(iching);
      if (!r.ok) return setError(r.error);
      extraReq = r.value;
    }
    if (productId === "taekil") {
      const r = toTaekilRequest(taekil);
      if (!r.ok) return setError(r.error);
      extraReq = r.value;
    }
    // 작명록은 아기 이름이 아직 없으니 "김○○", 개명은 지금 이름으로 표지에 적는다.
    const reportName = isNaming
      ? naming.mode === "rename"
        ? `${naming.surname.trim()}${naming.currentHangul.trim()}`
        : `${naming.surname.trim()}○○`
      : name.trim();
    if (!reportName) return setError("감정서에 들어갈 성함을 적어 주세요.");
    const phoneOk = isMobilePhone(phone);
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    if (email.trim() && !emailOk) return setError("이메일 주소를 확인해 주세요.");
    if (!phone.trim()) return setError("휴대폰 번호를 적어 주세요. (필수)");
    if (!phoneOk) return setError("휴대폰 번호를 확인해 주세요. (예: 010-1234-5678)");
    if (!picked.length) return setError("주문 내역과 감정서 파일을 받을 곳을 하나 이상 골라 주세요.");
    if (picked.includes("email") && !email.trim()) return setError("이메일로 받으시려면 이메일 주소를 적어 주세요.");
    if (picked.some((t) => t !== "email") && !phone.trim()) return setError("카카오톡·문자로 받으시려면 휴대폰 번호를 적어 주세요.");
    if (couponOpen && couponCode.trim() && !activeCoupon) return setError("쿠폰 코드 옆의 '적용'을 눌러 할인을 확인해 주세요. 쓰지 않으시려면 코드를 지워 주세요.");
    if (!agree) return setError("주문 내용과 청약철회 안내에 동의해 주세요.");
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { ...input, name: reportName },
          email: email.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          targets: picked,
          agree,
          productId,
          ...(isNaming ? { naming: namingReq } : {}),
          ...(isExtra ? { extra: extraReq ?? {} } : {}),
          ...(activeCoupon ? { coupon: activeCoupon.code } : {}),
          ...(trafficSource() ? { src: trafficSource() } : {}),
          ...(storedRef() ? { ref: storedRef() } : {}),
        }),
      });
      const order = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(order.error ?? "주문을 만들지 못했습니다.");
      await requestTossPayment(order, payMethod === "MOBILE_PHONE" && !checkout.mobilePhone ? "CARD" : payMethod);
    } catch (err) {
      // 결제창을 닫은 경우 등. 화면에 남아 다시 시도할 수 있게 한다.
      const code = (err as { code?: string }).code;
      setError(code === "USER_CANCEL" || code === "PAY_PROCESS_CANCELED" ? "결제를 취소했습니다." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const [couponBusy, setCouponBusy] = useState(false);
  // 상품을 바꾸면 그 상품에 다시 적용해야 한다.
  const activeCoupon = coupon && coupon.productId === productId ? coupon : null;
  async function applyCoupon() {
    setCouponBusy(true);
    setCouponMsg(null);
    try {
      const res = await fetch("/api/coupon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: couponCode, productId }) });
      const data = ((await res.json().catch(() => null)) ?? {}) as { error?: string; code?: string; discount?: number; amount?: number; label?: string };
      if (!res.ok || !data.code) {
        setCoupon(null);
        setCouponMsg(data.error ?? "쿠폰을 확인하지 못했습니다.");
      } else setCoupon({ code: data.code, discount: data.discount!, amount: data.amount!, label: data.label!, productId });
    } catch {
      setCouponMsg("쿠폰을 확인하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
    } finally {
      setCouponBusy(false);
    }
  }

  // 고른 감정서의 '발송' 줄을 누르면 아래 입력 칸으로 바로 내려가 첫 칸에 커서를 둔다(목록이 길어 입력 칸을 찾기 어렵다는 의견).
  const fillRef = useRef<HTMLDivElement>(null);
  const goFill = (e: React.MouseEvent) => {
    e.preventDefault();
    const box = fillRef.current;
    if (!box) return;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
    // 기준점(빈 div) 뒤에 이어지는 칸들 중 아직 비어 있는 첫 칸(없으면 첫 칸)에 커서를 둔다.
    const fields: HTMLInputElement[] = [];
    for (let el = box.nextElementSibling; el; el = el.nextElementSibling) {
      fields.push(...el.querySelectorAll<HTMLInputElement>("input:not([type=hidden]):not([type=radio]):not([type=checkbox]), select, textarea"));
    }
    const target = fields.find((f) => !f.value) ?? fields[0];
    target?.focus({ preventScroll: true });
  };
  const waitLine = (id: ProductId) => {
    const text = `⏳ 약 ${waitLabel(checkout.release?.[id] ?? DEFAULT_RELEASE_MINUTES[id])} 뒤 발송`;
    if (productId !== id) return <span className="plan-wait">{text}</span>;
    return (
      <button type="button" className="plan-wait plan-go" onClick={goFill}>
        {text} · <b>바로 입력하기 ↓</b>
      </button>
    );
  };

  return (
    <section ref={boxRef} className="card purchase no-print" aria-labelledby="purchase-h">
      <h2 id="purchase-h">1:1 맞춤 감정서 신청</h2>
      <p className="purchase-lead">
        이 명식을 바탕으로 의뢰인 한 분만을 위한 감정서를 써서 책자로 엮어 드립니다. 결제하면 명식 미리보기를 바로 보여 드리고, 감정서
        본문은 작성·검수를 거쳐 <b>약 {wait} 뒤</b> 고르신 곳(이메일·문자 등)으로 보내 드립니다. 그때부터 화면에서도 열리며 PDF 파일과 HTML
        문서로 저장하실 수 있습니다.
      </p>
      <p className="purchase-gift">
        🎁 부모님·가족께 드리고 싶으세요? 생년월일시를 몰라도 <a href="/gift">감정서 선물하기</a>로 링크를 보내 드릴 수 있습니다.
      </p>
      <p className="purchase-basis">
        ✓ 감정서는 무작위로 쓰지 않습니다. 입력하신 생년월일시로 만세력과 명리 계산값을 정확히 구한 뒤, 그 데이터만을 근거로 작성합니다.
      </p>
      {checkout.enabled ? (
        <form className="form-grid" onSubmit={onBuy} noValidate>
          <fieldset className="plan-pick">
            <legend className="label">감정서 고르기</legend>
            {coreProducts.map((p) => (
              <label key={p.id} className={`plan-option${productId === p.id ? " on" : ""}`}>
                <input type="radio" name="product" value={p.id} checked={productId === p.id} onChange={() => setProductId(p.id)} />
                <span className="plan-name">{p.name}</span>
                <span className="plan-price">{won(p.price)}</span>
                <span className="plan-sum">{withProductYears(p.summary, years)}{PAGE_HINT[p.id] && <b className="plan-pages"> · {PAGE_HINT[p.id]}</b>}</span>
                {waitLine(p.id)}
              </label>
            ))}
            {extraProducts.length > 0 && (
              <>
                <p className="plan-group">함께 보는 감정서</p>
                {extraProducts.map((p) => (
                  <label key={p.id} className={`plan-option${productId === p.id ? " on" : ""}`}>
                    <input type="radio" name="product" value={p.id} checked={productId === p.id} onChange={() => setProductId(p.id)} />
                    <span className="plan-name">{p.name}</span>
                    <span className="plan-price">{won(p.price)}</span>
                    <span className="plan-sum">{withProductYears(p.summary, years)}{PAGE_HINT[p.id] && <b className="plan-pages"> · {PAGE_HINT[p.id]}</b>}</span>
                    {waitLine(p.id)}
                  </label>
                ))}
              </>
            )}
          </fieldset>
          <SamplePreview productId={productId} />
          <div ref={fillRef} className="fill-anchor" aria-hidden="true" />
          {isNaming ? (
            <NamingFields value={naming} onChange={setNaming} />
          ) : (
            <div className="field">
              <label htmlFor="buy-name">{productId === "gunghap" ? "의뢰인(본인) 성함" : "의뢰인 성함"}</label>
              <input id="buy-name" type="text" autoComplete="name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="홍길동" />
            </div>
          )}
          {productId === "gunghap" && <GunghapFields value={gunghap} onChange={setGunghap} />}
          {productId === "ziwei" && (input.hour === null || input.hour === undefined) && (
            <p className="error" role="alert">
              자미두수 명반은 태어난 시각이 있어야 세울 수 있습니다. 위 입력 칸에서 태어난 시각을 넣고 다시 확인해 주세요.
            </p>
          )}
          {productId === "iching" && <IchingFields value={iching} onChange={setIching} />}
          {productId === "taekil" && <TaekilFields value={taekil} onChange={setTaekil} />}
          {productId === "newyear" && (
            <div className="field">
              <span className="label">볼 해</span>
              <div className="segmented" role="group" aria-label="볼 해">
                {yearChoices.map((y) => (
                  <button key={y} type="button" aria-pressed={newyearYear === y} onClick={() => setNewyearYear(y)}>
                    {y}년
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="field">
            <label htmlFor="buy-email">이메일 (선택)</label>
            <input id="buy-email" type="email" inputMode="email" autoComplete="email" value={email} maxLength={100} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
          </div>
          <div className="field">
            <label htmlFor="buy-phone">
              휴대폰 번호 <span className="req">(필수)</span>
            </label>
            <input id="buy-phone" type="tel" inputMode="tel" autoComplete="tel" required aria-required="true" value={phone} maxLength={20} onChange={(e) => setPhone(e.target.value)} placeholder="010-1234-5678" />
            <p className="muted">적어 주신 이메일·휴대폰 번호와 주문번호로 나중에 감정서를 다시 찾을 수 있습니다(주문 조회).</p>
          </div>
          <div className="field">
            <span className="label">주문 내역과 감정서 파일 받을 곳 (여러 곳 가능)</span>
            <div className="chip-row" role="group" aria-label="주문 내역과 감정서 파일 받을 곳">
              {offered.map((t) => (
                <button key={t} type="button" className="chip" aria-pressed={picked.includes(t)} onClick={() => toggleTarget(t)}>
                  {picked.includes(t) ? "✓ " : ""}
                  {TARGET_LABEL[t]}
                </button>
              ))}
            </div>
            <p className="muted">
              결제가 끝나면 주문번호와 결제 내역을 바로 보내 드리고, 약 {wait} 뒤 감정서 PDF 파일과 HTML 문서도 같은 곳으로 보내 드립니다.
            </p>
          </div>
          <div className="field">
            <span className="label">결제 수단</span>
            <div className="segmented" role="group" aria-label="결제 수단">
              <button type="button" aria-pressed={payMethod === "CARD"} onClick={() => setPayMethod("CARD")}>
                카드
              </button>
              <button type="button" aria-pressed={payMethod === "TRANSFER"} onClick={() => setPayMethod("TRANSFER")}>
                계좌이체
              </button>
              {checkout.mobilePhone && (
                <button type="button" aria-pressed={payMethod === "MOBILE_PHONE"} onClick={() => setPayMethod("MOBILE_PHONE")}>
                  휴대폰 결제
                </button>
              )}
            </div>
          </div>
          <div className="field coupon-field">
            {couponOpen ? (
              <>
                <label className="label" htmlFor="coupon-code">
                  할인 쿠폰 코드
                </label>
                <div className="coupon-row">
                  <input
                    id="coupon-code"
                    type="text"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      setCoupon(null);
                      setCouponMsg(null);
                    }}
                    placeholder="예: WELCOME10"
                    autoCapitalize="characters"
                    autoComplete="off"
                    maxLength={24}
                  />
                  <button type="button" className="btn-secondary" onClick={applyCoupon} disabled={!couponCode.trim() || couponBusy}>
                    {couponBusy ? "확인 중…" : "적용"}
                  </button>
                </div>
                {activeCoupon ? (
                  <p className="coupon-ok" role="status">
                    ✓ {activeCoupon.label} 적용: {won(product.price)} → <b>{won(activeCoupon.amount)}</b> ({won(activeCoupon.discount)} 할인)
                  </p>
                ) : (
                  couponMsg && (
                    <p className="error" role="alert">
                      {couponMsg}
                    </p>
                  )
                )}
              </>
            ) : (
              <button type="button" className="coupon-open-btn" onClick={() => setCouponOpen(true)}>
                🎟 할인 쿠폰 입력하기
              </button>
            )}
            {!couponOpen && (
              <p className="muted small" style={{ marginTop: 6 }}>
                가족·지인과 함께 보신다면, 두 번째 분부터 코드 <b>가족함께</b>를 넣으면 2,000원 할인돼요.
              </p>
            )}
          </div>
          <label className="check purchase-agree">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>
              위 생년월일시로 감정서를 만드는 데 동의하고,{" "}
              <a href="/terms" target="_blank" rel="noopener">이용약관</a>·<a href="/refund" target="_blank" rel="noopener">환불 규정</a>·
              <a href="/privacy" target="_blank" rel="noopener">개인정보처리방침</a>을 확인했습니다. 감정서를 보내 드리기 전에는
              취소를 요청하면 전액 환불되며, <b>이메일·문자·카카오톡으로 감정서를 보내 드린 뒤에는 디지털 콘텐츠 제공이 끝난 것으로 보아 환불되지
              않는다</b>는 데 동의합니다.
            </span>
          </label>
          {error && (
            <p ref={errorRef} className="error purchase-error" role="alert">
              ⚠ {error}
            </p>
          )}
          <button className="btn-primary" type="submit" disabled={busy}>
            {busy ? "결제창을 여는 중…" : `${won(activeCoupon ? activeCoupon.amount : product.price)} 결제하고 감정서 신청`}
          </button>
          <p className="purchase-time">
            ⏳ 결제 직후 <b>명식 미리보기</b>를 보여 드리고, 감정서 본문은 작성·검수를 거쳐 <b>약 {wait} 뒤</b> 고르신 곳으로 PDF 파일과
            HTML 문서를 보내 드립니다. 그때부터 화면에서도 열립니다.
            <span className="purchase-why">
              기다리시는 동안 절기·출생지 경도(진태양시)·서머타임을 보정해 명식과 대운·세운을 계산하고, 그 값을 근거로 장마다 풀이를 쓴 뒤
              검수합니다. 접수 순서대로 보내 드리니 결제 직후 바로 오지 않아도 정상입니다.
            </span>
          </p>
          <p className="muted">감정서 링크는 결제일로부터 {REPORT_VALID_DAYS}일 동안 열 수 있습니다. 기간 안에 PDF로 저장해 두세요.</p>
          {checkout.testMode && <p className="muted">{checkout.reviewOnly ? "정식 오픈 준비 중이라 토스페이먼츠 테스트 결제로 연결됩니다. 실제로 돈이 빠져나가지 않으며, 결제는 승인 직후 자동 취소되고 감정서는 발급되지 않습니다." : "테스트 결제 모드입니다. 실제로 돈이 빠져나가지 않습니다."}</p>}
          <SupportBox compact />
        </form>
      ) : (
        <>
          <OpeningSoon />
          {/* 결제가 닫혀 있어도 견본은 먼저 볼 수 있게 한다. */}
          <SamplePreview />
          <SupportBox compact />
        </>
      )}
    </section>
  );
}
