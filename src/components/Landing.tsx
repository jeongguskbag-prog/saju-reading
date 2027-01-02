import StoryStrip from "./StoryStrip";
import PlayGrid from "./PlayGrid";
import JoinBanner from "./JoinBanner";
import TopicGrid from "./TopicGrid";
import type { ReactNode } from "react";
import ExtraProducts from "./extras/ExtraProducts";
import SeasonBanner from "./SeasonBanner";
import TasteBanner from "./TasteBanner";
import TrackVisit from "./TrackVisit";
import { releaseMinutes, waitLabel } from "@/lib/release";
import { productPageHref } from "@/lib/product-pages";
import ConsultIntro from "./ConsultIntro";
import { BRAND, kakaoFriendUrl, orderHref, PAGE_HINT, planImgStyle, PRODUCT_ORDER, PRODUCTS, QUICK_ORDER_IDS, withProductYears, won } from "@/lib/product";
import { CHAPTER_KEYS, withYears } from "@/lib/report-shared";
import { chaptersFor } from "@/lib/report-shared";
import { gradeTiers } from "@/lib/saju/grade";
import { siteCopy, SITES, type SiteLocale } from "@/lib/site-copy";
import { GRADE_TIERS } from "@/lib/saju/grade";
import stats from "@/lib/saju/grade-stats.json";
import Seal from "./Seal";
import SamplePreview from "./SamplePreview";
import BrandSeal from "./BrandSeal";
import SiteFooter from "./SiteFooter";
import LangSwitch from "./LangSwitch";
import SiteMenu from "./SiteMenu";
import OwnerLinks from "./OwnerLinks";
import ReviewsSection from "./ReviewsSection";
import TopicCards from "./TopicCards";
import { Basis, Compare, Excerpt, FlowBand, ForWhom, HowWeRead, PART_QUESTIONS, Receive } from "./LandingStory";
import StickyCta from "./StickyCta";
import Showcase from "./Showcase";
import FoldHashOpener from "./FoldHashOpener";
import TopicBanner from "./TopicBanner";
import BottomNav from "./BottomNav";
import HashRedirect from "./HashRedirect";
import ReportsTeaser from "./ReportsTeaser";
import type { Review } from "@/lib/reviews";
import { FloatingKakao, SupportBox } from "./SupportLinks";

const FOLD = {
  ko: { title: "천기록을 더 깊이 알아보기", lead: "계산 순서와 근거, 감정서 구성이 궁금하시면 펼쳐 보세요." },
  zh: { title: "深入了解天機錄", lead: "想了解推算順序、依據與報告結構，請點開查看。" },
  en: { title: "Learn more about Chungirok", lead: "Open any section to see how we calculate, what we base it on, and what the report contains." },
} as const;

/** 접기 상자: 펼치면 원래 섹션을 그대로 보여 준다(섹션 안 제목은 접기 제목과 겹쳐 CSS로 숨긴다). */
function Fold({ label, hint, children, id }: { label: string; hint?: string; children: ReactNode; id?: string }) {
  return (
    <details className="lp-fold" id={id}>
      <summary>
        <b>{label}</b>
        {hint && <span>{hint}</span>}
      </summary>
      <div className="lp-fold-body">{children}</div>
    </details>
  );
}

const SAMPLE_THUMB: Partial<Record<string, string>> = {
  full: "/samples/full-sample-p1.jpg",
  core: "/samples/core-sample-p1.jpg",
  naming: "/samples/naming-sample-p1.jpg",
};

const HANJA_NUM = ["一", "二", "三", "四", "五"];

/** 오른쪽 가장자리를 다섯 바늘로 꿰맨 제본(오침안정법). 첫 화면 전체가 쪽빛 고서 표지가 된다. */
function Binding() {
  return (
    <svg className="lp-binding" viewBox="0 0 44 500" preserveAspectRatio="none" aria-hidden>
      <line x1="16" y1="0" x2="16" y2="500" className="crease" />
      {[50, 150, 250, 350, 450].map((y) => (
        <g key={y}>
          <line x1="16" y1={y} x2="44" y2={y} className="thread" />
          <circle cx="16" cy={y} r="2.2" className="hole" />
        </g>
      ))}
      <line x1="16" y1="0" x2="16" y2="500" className="thread faint" />
    </svg>
  );
}

function Section({ id, title, lead, children, tone }: { id?: string; title: string; lead?: string; children: ReactNode; tone?: "plain" | "sunk" }) {
  return (
    <section id={id} className={`lp-section${tone === "sunk" ? " sunk" : ""}`} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="lp-inner">
        <h2 id={id ? `${id}-h` : undefined}>{title}</h2>
        {lead && <p className="lp-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export default function Landing({ form, checkoutOpen = false, site = "ko", reviews = [] }: { form: ReactNode; checkoutOpen?: boolean; site?: SiteLocale; reviews?: Review[] }) {
  const t = siteCopy(site);
  const L = t.landing;
  const cfg = SITES[site];
  const sales = cfg.sales;
  const tiers = gradeTiers(cfg.locale);
  const chapters = chaptersFor(cfg.locale);
  const fmt = (n: number) => n.toLocaleString(t.numberLocale);
  const [from, to] = stats.range.split("-");
  const year = new Date().getFullYear();
  const years: [number, number] = [year, year + 1];
  return (
    <div className="lp">
      {site === "ko" && checkoutOpen && (
        <a className="lp-quick" href="/daangn">
          <span>2027년 내 운세 <b>한 장 990원</b></span>
          <em>바로 주문 ›</em>
        </a>
      )}
      <header className="lp-hero">
        {site === "ko" && (
          <video className="lp-hero-video" autoPlay muted loop playsInline preload="metadata" poster="/hero/night.jpg" aria-hidden tabIndex={-1}>
            <source src="/hero/night.mp4" type="video/mp4" />
          </video>
        )}
        <Binding />
        <LangSwitch site={site} shift={site === "ko"} />
        {site === "ko" && <SiteMenu />}
        <OwnerLinks mode="home" />
        <div className="lp-hero-inner">
          <div className="lp-slip" aria-hidden>
            {/* 세로쓰기: 글꼴마다 세로 조판 지원이 달라 글자를 한 자씩 쌓는다 */}
            <span className="slip-title">{[...BRAND.hanja].map((c, i) => <span key={i}>{c}</span>)}</span>
            <span className="slip-sub">{[...L.slipSub].map((c, i) => <span key={i}>{c}</span>)}</span>
          </div>
          <div className="lp-hero-text">
            <p className="lp-brand">
              <BrandSeal size={40} title="" />
              {t.brand.name} <span>{t.brand.tagline}</span>
            </p>
            {site === "ko" && <p className="lp-hero-ask">내 사주는 다섯 유형 중 어디일까?</p>}
            <h1>{L.h1}</h1>
            <p className="lp-hero-sub">{L.heroSub}</p>
            <div className="lp-cta-row">
              {site === "ko" && checkoutOpen ? (
                <>
                  <a className="lp-cta" href="/daangn">내년 운세 한 장 990원 · 바로 주문</a>
                  <a className="lp-cta-ghost on-cover" href="#saju-form">{L.ctaGrade}</a>
                </>
              ) : (
                <>
                  <a className="lp-cta" href="#saju-form">{L.ctaGrade}</a>
                  <a className="lp-cta-ghost on-cover" href={site === "ko" ? "/reports" : "#price"}>{L.ctaPrice}</a>
                </>
              )}
            </div>
            {site === "ko" && (
              <div className="lp-worry" aria-label="요즘 고민">
                <p>요즘 이런 마음이신가요?</p>
                <div>
                  {["일이 잘 안 풀려요", "이직·사업, 움직여도 될까", "그 사람과 계속 가도 될까", "돈은 언제 들어올까", "가족·아이가 걱정돼요"].map((w) => (
                    <a key={w} href="#saju-form">{w}</a>
                  ))}
                </div>
              </div>
            )}
            {site === "ko" && (
              <div className="lp-dosa" aria-label="도사의 한마디">
                <img src="/story/dosa.jpg" alt="" width={72} height={72} />
                <p>어서 오게. 생년월일만 알려 주면 올해 흐름부터 짚어 보세나.</p>
              </div>
            )}
          </div>
        </div>
      </header>

      {site === "ko" && <JoinBanner />}
      {site === "ko" && <PlayGrid />}
      {site === "ko" && <TopicGrid />}
      {site === "ko" && <Showcase />}
      {site === "ko" && <ReviewsSection reviews={reviews} />}
      {site === "ko" && <TopicBanner />}
      {site === "ko" && <TasteBanner />}
      {site === "ko" && <SeasonBanner />}
      {site === "ko" && <StoryStrip />}
      <TrackVisit />

      {/* 재미로 보는 운세와 다른 점: 계산 자료와 명리학 근거를 첫 화면 바로 아래에서 강조한다. */}
      <section id="trust" className="lp-section lp-trust" aria-labelledby="trust-h">
        <div className="lp-inner">
          <p className="lp-trust-eyebrow">{L.trustEyebrow}</p>
          <h2 id="trust-h">{L.trustTitle}</h2>
          <p className="lp-lead">{L.trustLead}</p>
          <ul className="lp-trust-grid">
            {L.trust(from, to, fmt(stats.total)).map((x) => (
              <li key={x.n}>
                <p className="lp-trust-head">
                  <b>{x.n}</b>
                  {x.t}
                </p>
                <p>{x.d}</p>
              </li>
            ))}
          </ul>
          <div className="lp-pledge">
            <p className="lp-pledge-title">{L.pledgeTitle}</p>
            <ul>
              {L.pledge.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Section
        id="grade"
        title={L.gradeTitle}
        lead={L.gradeLead(from, to, fmt(stats.total))}
      >
        <div className="lp-grade">
          <ol className="lp-tiers">
            {GRADE_TIERS.map((tier) => (
              <li key={tier.level}>
                <Seal level={tier.level} label={(tiers.find((x) => x.level === tier.level) ?? tier).type} />
                <div>
                  <b>{(tiers.find((x) => x.level === tier.level) ?? tier).type}</b>
                  <p>
                    {(tiers.find((x) => x.level === tier.level) ?? tier).name}
                    {cfg.locale === "zh-Hant" ? "。" : ". "}
                    {(tiers.find((x) => x.level === tier.level) ?? tier).desc}
                  </p>
                </div>
                <span className="lp-share">{tier.share}%</span>
              </li>
            ))}
          </ol>
          <p className="lp-note">{L.gradeNote}</p>
        </div>
      </Section>

      <section id="saju-form" className="lp-section lp-form" aria-labelledby="saju-form-h">
        <div className="lp-inner narrow">
          <h2 id="saju-form-h">{L.formTitle}</h2>
          <p className="lp-lead">{L.formLead}</p>
          {form}
        </div>
      </section>

      {site === "ko" ? <ReportsTeaser /> : <ReportsList site={site} checkoutOpen={checkoutOpen} />}

      {/* 깊은 설명(계산 순서·근거·5부 구성·비교표 등)은 접어 두고, 궁금한 분만 펼쳐 본다(모바일 스크롤 이탈 줄이기). */}
      <section id="more" className="lp-section lp-more" aria-labelledby="more-h">
        <div className="lp-inner">
          <h2 id="more-h">{FOLD[cfg.locale === "zh-Hant" ? "zh" : cfg.locale === "en" ? "en" : "ko"].title}</h2>
          <p className="lp-lead">{FOLD[cfg.locale === "zh-Hant" ? "zh" : cfg.locale === "en" ? "en" : "ko"].lead}</p>
          <div className="lp-folds">
            {site === "ko" && <Fold label="대운은 10년마다 바뀝니다" hint="다섯 유형과 대운 이야기"><FlowBand /></Fold>}
            {site === "ko" && <Fold label="이런 분께 권합니다" hint="큰 결정 앞, 흐름이 궁금할 때"><ForWhom /></Fold>}
            {site === "ko" && <Fold label="감정서에서 이렇게 풀어 드립니다" hint="재물·직업·관계·건강·시기"><TopicCards years={years} /></Fold>}
            {site === "ko" && <Fold label="천기록은 이렇게 읽습니다" hint="01~05 계산 순서"><HowWeRead /></Fold>}
            {site === "ko" && <Fold label="풀이의 근거" hint="고전 명리 이론과 계산값"><Basis /></Fold>}
            <Fold label={L.contentsTitle} hint={site === "ko" ? "제1부~제5부 구성" : ""} id="contents-fold">
      <Section id="contents" tone="sunk" title={L.contentsTitle} lead={L.contentsLead}>
        <ol className="lp-toc">
          {CHAPTER_KEYS.map((k, i) => {
            const c = chapters[k];
            return (
              <li key={k}>
                <span className="lp-toc-num" aria-label={c.label}>第{HANJA_NUM[i]}部</span>
                <div>
                  {site === "ko" && PART_QUESTIONS[k] && <span className="lp-toc-q">{PART_QUESTIONS[k]}</span>}
                  <b>{withYears(c.title, years)}</b>
                  <p>{c.sections.map((s) => withYears(s, years)).join(", ")}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Section>
            </Fold>
            {site === "ko" && <Fold label="이런 문장으로 쓰여 있습니다" hint="감정서 본문 발췌"><Excerpt /></Fold>}
            {site === "ko" && <Fold label="무엇이 담기는지 한눈에 비교" hint="감정서별 비교표"><Compare /></Fold>}
            {site === "ko" && <Fold label="결제 후 받으시는 것" hint="PDF·HTML·명식 미리보기"><Receive /></Fold>}
            <Fold label={L.methodTitle} hint={site === "ko" ? "절기·진태양시·서머타임 보정" : ""}>
      <Section id="method" tone="sunk" title={L.methodTitle}>
        <dl className="lp-method">
          {L.method.map((m) => (
            <div key={m.dt}>
              <dt>{m.dt}</dt>
              <dd>{m.dd}</dd>
            </div>
          ))}
        </dl>
      </Section>
            </Fold>
            {site === "ko" && <Fold label="AI 사주 상담" hint="내 명식으로 묻고 답하기"><ConsultIntro /></Fold>}
          </div>
        </div>
      </section>
      <FoldHashOpener />
      <HashRedirect />

      <Section id="help" tone="sunk" title={L.helpTitle}>
        <SupportBox site={site} />
      </Section>

      <Section id="faq" title={L.faqTitle}>
        <div className="lp-faq">
          {L.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {site === "ko" && (
        <section className="lp-section">
          <div className="lp-inner">
            {kakaoFriendUrl() && (
              <a className="coupon-open-btn" href={kakaoFriendUrl() as string} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", marginBottom: 12 }}>
                💬 카카오톡 채널 친구 추가 (소식·이벤트 받기)
              </a>
            )}
            <a className="coupon-open-btn" href="/quiz" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", marginBottom: 12 }}>
              🎁 블로그 퀴즈 맞히고 할인 쿠폰 받기
            </a>
            <a className="coupon-open-btn" href="/myeongri" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", marginBottom: 12 }}>
              📖 사주는 어떤 학문인가요? 쉽게 알아보기
            </a>
            <a className="coupon-open-btn" href="/help" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
              ❓ 고객센터 · 자주 묻는 질문 보기
            </a>
          </div>
        </section>
      )}

      <SiteFooter site={site} />
      <FloatingKakao site={site} />
      {site === "ko" && <StickyCta />}
      {site === "ko" && <BottomNav />}
    </div>
  );
}

/** 감정서 상품 목록. 한국어 /reports 화면이 쓰고, 영어·중국어 첫 화면은 예전처럼 첫 화면 안에서 보여 준다. */
export function ReportsList({ site = "ko", checkoutOpen, formHref = "#saju-form", extras = true }: { site?: SiteLocale; checkoutOpen: boolean; formHref?: string; extras?: boolean }) {
  const t = siteCopy(site);
  const L = t.landing;
  const sales = SITES[site].sales;
  const year = new Date().getFullYear();
  const years: [number, number] = [year, year + 1];
  return (
    <>
      <Section
        id="price"
        title={L.priceTitle}
        lead={L.priceLead}
      >
        <div className="lp-products">
          {PRODUCT_ORDER.map((id) => {
            const p = PRODUCTS[id];
            const text = t.products[id];
            const featured = id === "full";
            // 작명록은 한국 이름(한글·인명용 한자) 기준이라 한국어 화면에서만 판다.
            const available = p.available && (site === "ko" || id !== "naming");
            return (
              <div key={id} className={`lp-plan${featured ? " paid" : ""}${available ? "" : " soon"}`} style={planImgStyle(id)}>
                <div className="lp-plan-img" aria-hidden />
                {featured && <span className="lp-pick">{L.pick}</span>}
                {site === "ko" && SAMPLE_THUMB[id] && <img className="lp-plan-thumb" src={SAMPLE_THUMB[id]} alt={`${text.name} 표지`} width={300} loading="lazy" />}
                <h3>{text.name}</h3>
                {/* 해외 화면은 현지 화폐 가격이 정해질 때까지 가격을 적지 않는다 */}
                {sales && <p className="lp-price">{won(p.price)}</p>}
                {site === "ko" && available && <p className="lp-wait">⏳ 결제 후 약 {waitLabel(releaseMinutes(id))} 뒤 발송 · 명식 미리보기는 바로</p>}
                <p className="lp-plan-sum">{withProductYears(text.summary, years)}{site === "ko" && PAGE_HINT[id] && <b className="plan-pages"> · {PAGE_HINT[id]}</b>}</p>
                {available ? (
                  <p className="lp-plan-parts">
                    {p.id === "naming" ? L.partsNaming : `${p.parts.length - 1 === 5 ? L.partsAll : L.partsCore} · ${L.partsExtra}`}
                  </p>
                ) : (
                  <p className="lp-soon">{L.productSoon}</p>
                )}
                {site === "ko" && available && <a className="lp-more" href={productPageHref(id)}>{text.name} 자세히 보기 ›</a>}
                {available &&
                  (checkoutOpen && sales ? (
                    <a className={featured ? "lp-cta" : "lp-cta-ghost"} href={formHref.startsWith("/") || QUICK_ORDER_IDS.includes(id) ? orderHref(id) : formHref}>
                      {site === "ko" ? "신청하기" : L.applyCta}
                    </a>
                  ) : (
                    <p className="lp-soon">{L.payPending}</p>
                  ))}
              </div>
            );
          })}
        </div>
        {extras && <ExtraProducts years={years} checkoutOpen={checkoutOpen && sales} />}
        {site === "ko" && (
          <div className="lp-sample">
            <SamplePreview />
          </div>
        )}
        <ol className="lp-steps">
          {L.steps.map((st) => (
            <li key={st.b}><b>{st.b}</b> {st.t}</li>
          ))}
        </ol>
      </Section>

    </>
  );
}
