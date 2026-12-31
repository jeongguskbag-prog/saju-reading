"use client";

import { storedRef } from "@/lib/ref-client";
import { useEffect, useMemo, useRef, useState } from "react";
import { calculateSaju, type BirthInput } from "@/lib/saju/calc";
import { DAY_MASTER_LINE } from "@/lib/saju/day-master";
import { isMobile as isMobilePhone } from "@/lib/phone";
import { trackClient, trafficSource } from "@/lib/track-client";
import { requestTossPayment } from "@/lib/toss-pay";
import { PRODUCT_IMG, PRODUCTS, won, type ProductId } from "@/lib/product";
import { newyearChoices } from "@/lib/extras/requests";
import YearField from "./YearField";
import NamingFields, { emptyNamingForm, toNamingRequest, type NamingForm } from "./NamingFields";
import GunghapFields, { emptyGunghapForm, toGunghapRequest, type GunghapForm } from "./extras/GunghapFields";
import IchingFields, { emptyIchingForm, toIchingRequest, type IchingForm } from "./extras/IchingFields";
import TaekilFields, { emptyTaekilForm, toTaekilRequest, type TaekilForm } from "./extras/TaekilFields";
import { isExtraKind } from "@/lib/extras/kinds";
import { useT } from "./LocaleProvider";
import type { CheckoutInfo } from "./PurchaseBox";

/** 이 화면에서 바로 살 수 있는 상품(추가 입력이 필요 없는 것만). 첫째가 처음 골라 둔 상품이다. */
const QUICK: { id: ProductId; label: string; ask: string; hint: string; more?: boolean }[] = [
  { id: "glance", label: "한 장 운세", ask: "내년, 내 한 해는 어떻게 흘러갈까?", hint: "내년 한 해 흐름·연애·재물·일, 좋은 달과 조심할 달" },
  { id: "newyear", label: "신년 운세록", ask: "어느 달이 좋고, 어느 달을 조심해야 할까?", hint: "열두 달 달별 풀이까지 자세히" },
  { id: "money", label: "재물운", ask: "내 돈은 어디로 들어오고, 어디로 새고 있을까?", hint: "돈이 들어오고 새는 길, 앞으로 3년" },
  { id: "love", label: "연애운", ask: "내 인연은 언제, 어떤 사람일까?", hint: "연애·인연의 흐름과 때" },
  { id: "career", label: "직업운", ask: "나에게 맞는 일의 결, 움직일 때는 언제일까?", hint: "일·직업의 방향과 좋은 때" },
  { id: "core", label: "핵심 명식록", ask: "나는 어떤 기운을 타고난 사람일까?", hint: "내 사주의 뼈대와 타고난 성향", more: true },
  { id: "full", label: "종합 감정서", ask: "내 평생의 큰 흐름, 언제가 전환점일까?", hint: "평생 흐름과 대운까지 자세히", more: true },
  { id: "gunghap", label: "궁합", ask: "우리 두 사람, 어디가 맞고 어디가 부딪힐까?", hint: "두 사람의 기운이 맞는 점·조심할 점", more: true },
  { id: "taekil", label: "택일", ask: "이사·결혼·개업, 어느 날이 좋을까?", hint: "이사·결혼·개업 등 좋은 날 고르기", more: true },
  { id: "iching", label: "주역 점", ask: "마음에 걸린 그 일, 어떤 흐름일까?", hint: "궁금한 일 하나를 물어보는 점", more: true },
  { id: "ziwei", label: "자미두수", ask: "별로 보는 내 명반에는 무엇이 있을까?", hint: "자미두수 명반 풀이(태어난 시각 필요)", more: true },
  { id: "naming", label: "작명·개명", ask: "내 사주에 맞는 이름은 무엇일까?", hint: "사주에 맞는 이름 후보", more: true },
];

/** 생일을 넣으면 보여 주는 '미리 보기' 카드 아래쪽의 잠긴 궁금증(상품별). 내용은 결제 후 감정서에서 풀린다. */
const LOCKED_ASK: Partial<Record<ProductId, string>> = {
  glance: "내게 좋은 달과 조심할 달은 언제일까요?",
  newyear: "열두 달 중 어느 달이 내게 좋고, 어느 달을 살펴야 할까요?",
  money: "내 돈이 들어오는 때와 새는 길은 어디일까요?",
  love: "인연이 닿는 때는 언제일까요?",
  career: "내게 맞는 일의 결과, 움직이기 좋은 때는 언제일까요?",
  core: "이 글자가 내 사주 안에서 어떤 자리에 앉아 있을까요?",
};

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

/** 한 화면 주문: 상품 고르기 → 생년월일시 → 휴대폰 → 결제. 무료 결과를 거치지 않고 바로 토스 결제창을 연다. */
export default function QuickOrder({ checkout, defaultProduct = "glance" }: { checkout: CheckoutInfo; defaultProduct?: ProductId }) {
  const t = useT();
  const items = QUICK.filter((q) => PRODUCTS[q.id]?.available);
  const [productId, setProductId] = useState<ProductId>(items.some((i) => i.id === defaultProduct) ? defaultProduct : items[0].id);
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"" | "female" | "male">("");
  const [calendar, setCalendar] = useState<"solar" | "lunar">("solar");
  const [isLeap, setIsLeap] = useState(false);
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [agree, setAgree] = useState(false);
  const [pay, setPay] = useState<"CARD" | "TRANSFER">("CARD");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errRef = useRef<HTMLParagraphElement>(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; amount: number; label: string; productId: ProductId } | null>(null);
  const [naming, setNaming] = useState<NamingForm>(emptyNamingForm);
  const [gunghap, setGunghap] = useState<GunghapForm>(() => emptyGunghapForm("female"));
  const [taekil, setTaekil] = useState<TaekilForm>(emptyTaekilForm);
  const [iching, setIching] = useState<IchingForm>(emptyIchingForm);
  const isNaming = productId === "naming";

  // 받을 곳: 문자·카톡이 열려 있으면 휴대폰 번호만으로 받는다(이메일은 선택). 닫혀 있으면 이메일이 필요하다.
  const phoneDelivery = Boolean(checkout.kakao || checkout.sms);
  const targets: ("email" | "kakao" | "sms")[] = phoneDelivery
    ? [checkout.kakao ? "kakao" : "sms", ...(email.trim() ? (["email"] as const) : [])]
    : ["email"];

  useEffect(() => {
    trackClient("choose");
    const sp = new URLSearchParams(location.search);
    let c = sp.get("c") || sp.get("coupon");
    if (!c) { try { c = sessionStorage.getItem("chk-coupon"); } catch { /* 무시 */ } }
    if (c) setCouponCode(c.slice(0, 24));
    const q = new URLSearchParams(location.search).get("p");
    if (q && QUICK.some((i) => i.id === q && PRODUCTS[i.id]?.available)) setProductId(q as ProductId);
    else if (c && !q) {
      // 쿠폰 링크로 들어왔고 상품을 따로 정하지 않았다면, 쿠폰이 맞는 신년 운세록을 먼저 골라 둔다.
      const code = c.slice(0, 24);
      fetch("/api/coupon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, productId: "newyear" }) })
        .then((r) => r.ok)
        .then((ok) => { if (ok) setProductId("newyear"); })
        .catch(() => { /* 무시 */ });
    }
  }, []);
  useEffect(() => {
    if (error) {
      errRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      trackClient("qo_error", error);
    }
  }, [error]);
  const sentSteps = useRef(new Set<string>());
  const once = (st: "qo_start" | "qo_birth" | "qo_phone" | "qo_agree") => {
    if (sentSteps.current.has(st)) return;
    sentSteps.current.add(st);
    trackClient(st);
  };
  // 어디까지 하다 나가는지 보는 기록(개인정보 없음, 하루 한 사람 한 번)
  useEffect(() => {
    if (name || gender || year || phone || email) once("qo_start");
  }, [name, gender, year, phone, email]);
  useEffect(() => {
    if (/^\d{4}$/.test(year) && month && day) once("qo_birth");
  }, [year, month, day]);
  useEffect(() => {
    if (isMobilePhone(phone)) once("qo_phone");
  }, [phone]);
  useEffect(() => {
    if (agree) once("qo_agree");
  }, [agree]);

  const product = PRODUCTS[productId];
  // 생년월일을 넣으면 바로, 태어난 날의 글자(일간) 한 줄을 미리 보여 준다. 나머지 풀이는 결제 후 감정서에 담긴다.
  const teaser = useMemo(() => {
    if (!/^\d{4}$/.test(year) || Number(year) < 1900 || !month || !day) return null;
    try {
      const noHour = timeUnknown || hour === "";
      const chart = calculateSaju({
        name: "",
        gender: (gender || "female") as BirthInput["gender"],
        calendar,
        isLeapMonth: calendar === "lunar" ? isLeap : undefined,
        year: Number(year),
        month: Number(month),
        day: Number(day),
        hour: noHour ? null : Number(hour),
        minute: noHour ? null : Number(minute || 0),
        options: { solarTimeCorrection: true, dayBoundary: "at23" },
      });
      const dm = DAY_MASTER_LINE[chart.dayMaster.stem];
      return dm ? { stem: chart.dayMaster.stem, ko: chart.dayMaster.ko, ...dm } : null;
    } catch {
      return null; // 없는 날짜 등은 조용히 넘어간다(주문 때 다시 확인한다)
    }
  }, [year, month, day, calendar, isLeap, gender, hour, minute, timeUnknown]);
  // 링크로 받은 쿠폰은 상품을 고르면 자동으로 확인해 적용한다(안 맞는 상품이면 조용히 무시).
  useEffect(() => {
    if (!couponCode) return;
    let alive = true;
    fetch("/api/coupon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: couponCode, productId }) })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!alive) return;
        setCoupon(ok && d.code ? { code: d.code, discount: d.discount, amount: d.amount, label: d.label, productId } : null);
      })
      .catch(() => alive && setCoupon(null));
    return () => {
      alive = false;
    };
  }, [couponCode, productId]);
  const activeCoupon = coupon && coupon.productId === productId ? coupon : null;

  async function onBuy(e: React.FormEvent) {
    trackClient("qo_click");
    e.preventDefault();
    setError(null);
    const missing = [
      !gender && "성별",
      (!year || !month || !day) && "생년월일",
      !timeUnknown && !hour && "태어난 시",
    ].filter((x): x is string => Boolean(x));
    if (missing.length)
      return setError(
        `아직 빠진 곳이 있어요: ${missing.join(", ")}. ${missing.includes("태어난 시") ? "태어난 시간을 모르시면 '모름'에 체크해 주세요. " : ""}위로 올라가 채워 주세요.`,
      );
    if (!/^\d{4}$/.test(year) || Number(year) < 1900) return setError("태어난 해를 네 자리 숫자로 적어 주세요. (예: 1965)");
    if (calendar === "solar") {
      const now = new Date();
      if (Number(year) * 10000 + Number(month) * 100 + Number(day) > now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate())
        return setError("생년월일이 오늘보다 뒤입니다. 다시 확인해 주세요.");
    }
    let namingReq: unknown;
    let extraReq: unknown;
    if (isNaming) {
      const r = toNamingRequest(naming);
      if (!r.ok) return setError(r.error);
      namingReq = r.value;
    }
    if (productId === "gunghap") {
      const r = toGunghapRequest(gunghap);
      if (!r.ok) return setError(r.error);
      extraReq = r.value;
    }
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
    if (productId === "ziwei" && timeUnknown) return setError("자미두수 명반은 태어난 시각이 있어야 세울 수 있습니다. 태어난 시각을 넣어 주세요.");
    const reportName = isNaming
      ? naming.mode === "rename"
        ? `${naming.surname.trim()}${naming.currentHangul.trim()}`
        : `${naming.surname.trim()}○○`
      : name.trim();
    if (!reportName) return setError("감정서에 들어갈 성함을 적어 주세요.");
    if (!phone.trim()) return setError("휴대폰 번호를 적어 주세요.");
    if (!isMobilePhone(phone)) return setError("휴대폰 번호를 확인해 주세요. (예: 010-1234-5678)");
    if (!phoneDelivery && !email.trim()) return setError("결과를 받을 이메일 주소를 적어 주세요.");
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError("이메일 주소를 확인해 주세요.");
    if (!agree) return setError("주문 내용과 청약철회 안내에 동의해 주세요.");

    const input: BirthInput = {
      name: isNaming ? "" : name.trim(),
      gender: gender as BirthInput["gender"],
      calendar,
      isLeapMonth: calendar === "lunar" ? isLeap : undefined,
      year: Number(year),
      month: Number(month),
      day: Number(day),
      hour: timeUnknown ? null : Number(hour),
      minute: timeUnknown ? null : Number(minute || 0),
      options: { solarTimeCorrection: true, dayBoundary: "at23" },
    };
    const choices = newyearChoices();
    if (productId === "newyear") extraReq = { year: new Date().getMonth() >= 9 ? choices[1] : choices[0] };
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { ...input, name: reportName },
          email: email.trim(),
          phone: phone.trim(),
          targets,
          agree: true,
          productId,
          ...(isNaming ? { naming: namingReq } : {}),
          ...(isExtraKind(productId) ? { extra: extraReq ?? {} } : {}),
          ...(activeCoupon ? { coupon: activeCoupon.code } : {}),
          ...(trafficSource() ? { src: trafficSource() } : {}),
          ...(storedRef() ? { ref: storedRef() } : {}),
        }),
      });
      const order = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(order.error ?? "주문을 만들지 못했습니다.");
      await requestTossPayment(order, pay);
    } catch (err) {
      const code = (err as { code?: string }).code;
      setError(code === "USER_CANCEL" || code === "PAY_PROCESS_CANCELED" ? "결제를 취소했습니다. 다시 눌러 결제하실 수 있습니다." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const renderOpt = (it: (typeof QUICK)[number]) => {
    const p = PRODUCTS[it.id];
    return (
      <label key={it.id} className={`plan-option qo-opt${productId === it.id ? " on" : ""}`}>
        <input type="radio" name="qo-product" checked={productId === it.id} onChange={() => setProductId(it.id)} />
        <span className="qo-thumb" style={{ backgroundImage: `url(${PRODUCT_IMG[it.id]})` }} aria-hidden />
        <span className="plan-name">{it.label}</span>
        <span className="plan-price">{won(p.price)}</span>
        <span className="qo-ask">{it.ask}</span>
        {productId === it.id && <span className="plan-sum">{it.hint}</span>}
      </label>
    );
  };

  if (!checkout.enabled) return <p className="lp-lead">지금은 주문을 받지 않는 시간입니다. 잠시 뒤에 다시 들러 주세요.</p>;

  return (
    <form className="qo card form-grid" onSubmit={onBuy} noValidate>
      <fieldset className="plan-pick qo-pick">
        <legend className="qo-step"><b>1</b> 무엇이 가장 궁금하세요?</legend>
        {items.filter((it) => !it.more || productId === it.id).map((it) => renderOpt(it))}
        {items.some((it) => it.more && productId !== it.id) && (
          <details className="qo-more">
            <summary>다른 감정서도 보기</summary>
            {items.filter((it) => it.more && productId !== it.id).map((it) => renderOpt(it))}
          </details>
        )}
      </fieldset>

      {couponOpen ? (
        <div className="qo-coupon-form">
          <label htmlFor="qo-coupon-code">할인 쿠폰 코드</label>
          <div className="coupon-row">
            <input
              id="qo-coupon-code"
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="예: OPEN50"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={24}
            />
            <button type="button" className="btn-secondary" disabled={!couponInput.trim()} onClick={() => setCouponCode(couponInput.trim().slice(0, 24))}>
              적용
            </button>
          </div>
        </div>
      ) : (
        !couponCode && (
          <button type="button" className="coupon-open-btn qo-coupon-btn" onClick={() => setCouponOpen(true)}>
            🎟 할인 쿠폰 입력하기
          </button>
        )
      )}
      {couponCode && (
        <p className={`qo-coupon${activeCoupon ? "" : " qo-coupon-off"}`} role="status">
          {activeCoupon ? (
            <>🎟 {activeCoupon.label} 적용됨: {won(product.price)} → <b>{won(activeCoupon.amount)}</b></>
          ) : (
            <>🎟 쿠폰 {couponCode.toUpperCase()}은(는) 지금 고른 상품에는 쓸 수 없거나 없는 코드예요. 신년 운세록·종합 감정서·핵심 명식록 등을 고르거나 코드를 다시 확인해 주세요.</>
          )}
        </p>
      )}

      <div className="qo-step"><b>2</b> 태어난 때를 알려 주세요</div>

      {!isNaming && (
      <div className="field">
        <label htmlFor="qo-name">성함</label>
        <input id="qo-name" type="text" autoComplete="name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="예: 홍길동" />
      </div>
      )}

      <div className="field">
        <span className="label">성별</span>
        <div className="segmented" role="group" aria-label="성별">
          <button type="button" aria-pressed={gender === "female"} onClick={() => { setGender("female"); setGunghap((g) => (g.name ? g : { ...g, gender: "male" })); }}>여자</button>
          <button type="button" aria-pressed={gender === "male"} onClick={() => { setGender("male"); setGunghap((g) => (g.name ? g : { ...g, gender: "female" })); }}>남자</button>
        </div>
      </div>

      <div className="field">
        <span className="label">생년월일</span>
        <div className="segmented" role="group" aria-label="양력 음력" style={{ marginBottom: 8 }}>
          <button type="button" aria-pressed={calendar === "solar"} onClick={() => setCalendar("solar")}>양력</button>
          <button type="button" aria-pressed={calendar === "lunar"} onClick={() => setCalendar("lunar")}>음력</button>
        </div>
        <div className="row qo-date">
          <YearField value={year} onChange={setYear} />
          <select aria-label="월" value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="" disabled>월</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}월</option>)}
          </select>
          <select aria-label="일" value={day} onChange={(e) => setDay(e.target.value)}>
            <option value="" disabled>일</option>
            {Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}일</option>)}
          </select>
        </div>
        {calendar === "lunar" && (
          <label className="check" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={isLeap} onChange={(e) => setIsLeap(e.target.checked)} /> 윤달입니다
          </label>
        )}
      </div>

      <div className="field">
        <span className="label">태어난 시각</span>
        <div className="row">
          <select
            aria-label="시"
            value={hour}
            disabled={timeUnknown}
            onChange={(e) => {
              setHour(e.target.value);
              if (!minute) setMinute("0");
            }}
          >
            <option value="" disabled>시</option>
            {HOURS.map((h) => <option key={h} value={h}>{t.hourOption(h)}</option>)}
          </select>
          <select aria-label="분" value={minute} disabled={timeUnknown} onChange={(e) => setMinute(e.target.value)}>
            <option value="" disabled>분</option>
            {MINUTES.map((m) => <option key={m} value={m}>{t.minuteOption(m)}</option>)}
          </select>
          <label className="check">
            <input type="checkbox" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} /> 모름
          </label>
        </div>
      </div>

      {isNaming && <NamingFields value={naming} onChange={setNaming} />}
      {productId === "gunghap" && <GunghapFields value={gunghap} onChange={setGunghap} />}
      {productId === "iching" && <IchingFields value={iching} onChange={setIching} />}
      {productId === "taekil" && <TaekilFields value={taekil} onChange={setTaekil} />}

      {teaser && (
        <aside className="qo-tease" aria-live="polite">
          <div className="qo-tease-top">
            <span className="qo-tease-stem" aria-hidden>{teaser.stem}</span>
            <div>
              <p className="qo-tease-k">입력하신 생일로 먼저 살짝 봤어요</p>
              <p className="qo-tease-h">태어난 날의 글자는 <b>{teaser.ko}({teaser.stem})</b> · {teaser.image}</p>
            </div>
          </div>
          <p className="qo-tease-line">{teaser.line}</p>
          <p className="qo-tease-lock">
            🔒 이 기운이 <b>2027 정미년</b>을 만나면 어떻게 달라질까요?
            <span>{LOCKED_ASK[productId] ?? "내 기운이 앞으로 어떻게 흘러가는지"}</span>
            결제하시면 감정서에서 풀어 드립니다.
          </p>
        </aside>
      )}

      <div className="qo-step"><b>3</b> 받으실 곳</div>

      <div className="field">
        <label htmlFor="qo-phone">휴대폰 번호</label>
        <input id="qo-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="010-1234-5678" />
        <p className="muted">{phoneDelivery ? "결제하시면 이 번호로 감정서 보는 주소를 보내 드립니다." : "주문 확인과 연락에 씁니다."}</p>
      </div>
      <div className="field">
        <label htmlFor="qo-email">이메일 {phoneDelivery && <span className="muted">(선택)</span>}</label>
        <input id="qo-email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="example@naver.com" />
        {!phoneDelivery && <p className="muted">결제하시면 이 주소로 감정서 보는 주소를 보내 드립니다.</p>}
      </div>

      <div className="qo-step"><b>4</b> 결제</div>

      <div className="segmented" role="group" aria-label="결제 방법">
        <button type="button" aria-pressed={pay === "CARD"} onClick={() => setPay("CARD")}>카드·간편결제</button>
        <button type="button" aria-pressed={pay === "TRANSFER"} onClick={() => setPay("TRANSFER")}>계좌이체</button>
      </div>

      <label className="check qo-agree">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>
          주문 내용을 확인했고, 디지털 상품은 결과를 받은 뒤에는 환불이 어렵다는 <a href="/refund" target="_blank" rel="noopener">청약철회 안내</a>와 <a href="/terms" target="_blank" rel="noopener">이용약관</a>에 동의합니다.
        </span>
      </label>

      {error && <p ref={errRef} className="error" role="alert">{error}</p>}

      {activeCoupon && (
        <p className="qo-coupon">✓ {activeCoupon.label} 적용: {won(product.price)} → <b>{won(activeCoupon.amount)}</b></p>
      )}
      <button className="btn-primary qo-buy" type="submit" disabled={busy}>
        {busy ? "결제창을 여는 중…" : `${won(activeCoupon ? activeCoupon.amount : product.price)} 결제하기`}
      </button>
      <p className="muted qo-note">결제 후 약 5분 안에 받아 보실 수 있습니다. 명리학 원리로 풀어 본 참고용 이야기이며, 건강·투자·법률 판단을 대신하지 않습니다.</p>
    </form>
  );
}
