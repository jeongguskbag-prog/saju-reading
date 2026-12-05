import { PRODUCTS, won } from "@/lib/product";

/** 첫 화면의 "감정서·운세" 안내: 상품 목록은 따로 떼어 낸 화면으로 이어 준다. */
export default function ReportsTeaser() {
  return (
    <section className="lp-section" aria-labelledby="rt-h">
      <div className="lp-inner">
        <h2 id="rt-h">감정서와 운세 보기</h2>
        <div className="rt-grid">
          <a className="rt-card" href="/reports" style={{ backgroundImage: "url(/story/core-1.jpg)" }}>
            <b>사주 감정서</b>
            <span>핵심 {won(PRODUCTS.core.price)} · 종합 {won(PRODUCTS.full.price)} · 작명록</span>
            <em>감정서 모두 보기 ›</em>
          </a>
          <a className="rt-card" href="/fortune" style={{ backgroundImage: "url(/topic/money.jpg)" }}>
            <b>운세·궁합·택일</b>
            <span>신년운세 · 궁합 · 재물·연애·직업운</span>
            <em>운세 모두 보기 ›</em>
          </a>
        </div>
      </div>
    </section>
  );
}
