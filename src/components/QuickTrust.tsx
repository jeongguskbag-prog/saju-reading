import { BUSINESS, SUPPORT, orPending, kakaoChatUrl } from "@/lib/product";
import SamplePreview from "./SamplePreview";
import ReviewsSection from "./ReviewsSection";
import type { Review } from "@/lib/reviews";

/** 주문 화면 위쪽의 짧은 안심 줄. 환불 규정(/refund)에 적힌 것만 말한다. */
export function QuickAssure() {
  return (
    <ul className="qo-assure" aria-label="안심 안내">
      <li><b>✓</b> 가입 없이 바로 주문</li>
      <li><b>✓</b> 결제 후 약 5분 안에 받아 보기 (한 장 운세)</li>
      <li><b>✓</b> 감정서를 받기 전에는 직접 결제 취소</li>
      <li><b>✓</b> 후기는 실제 구매자 후기만 (꾸며 쓰지 않습니다)</li>
    </ul>
  );
}

/** 주문 화면 아래: 샘플, 후기(있을 때만), 운영자 정보, 자주 묻는 것. */
export default function QuickTrust({ reviews }: { reviews: Review[] }) {
  return (
    <div className="qo-trust">
      <section className="qo-block" aria-labelledby="qo-sample-h">
        <h2 id="qo-sample-h">받아 보시는 감정서는 이런 모양입니다</h2>
        <p className="qo-lead small">글씨를 크게, 그림과 도표를 넣어 읽기 편하게 만듭니다. 아래는 가상의 의뢰인으로 만든 종합 감정서 견본입니다.</p>
        <SamplePreview productId="full" />
      </section>

      <aside className="qo-honest" aria-label="후기 원칙">
        <b>후기는 진짜만 보여 드립니다</b>
        <p>천기록은 후기를 거짓으로 쓰거나 꾸며서 올리지 않습니다. 직접 결제하고 감정서를 받으신 분이 남긴 <b>실제 후기만</b>, 이용 약관과 정책에 따라 그대로 보여 드립니다. 후기가 아직 적은 것은 그래서입니다. 이 원칙은 앞으로도 지키겠습니다.</p>
      </aside>

      <ReviewsSection reviews={reviews} />

      <section className="qo-block" aria-labelledby="qo-faq-h">
        <h2 id="qo-faq-h">자주 묻는 것</h2>
        <details><summary>결제하면 바로 볼 수 있나요?</summary><p>한 장 운세는 결제 후 약 5분 안에 감정서 화면이 열리고, 적어 주신 이메일·문자로도 보내 드립니다. 다른 감정서는 상품에 따라 10분~1시간 30분쯤 걸립니다.</p></details>
        <details><summary>마음에 안 들면 취소할 수 있나요?</summary><p>감정서를 보내 드리기 전에는 감정서 링크 화면의 ‘신청 취소하기’로 바로 전액 취소됩니다. 보내 드린 뒤에는 디지털 상품 특성상 환불이 어렵습니다. 감정서가 만들어지지 않았거나 이중 결제된 경우에는 전액 환불해 드립니다. 자세한 내용은 <a href="/refund">환불 규정</a>을 확인해 주세요.</p></details>
        <details><summary>생년월일시를 모르면요?</summary><p>태어난 시각을 모르시면 ‘모름’을 누르세요. 시각 없이도 풀이하며, 자미두수만 시각이 필요합니다.</p></details>
        <details><summary>누가 만드나요?</summary><p>천기록은 명리학 계산(절기·대운 등)을 기준으로 풀이를 만드는 1인 사업장입니다. 사업자·통신판매업 정보는 아래에 있습니다.</p></details>
      </section>

      <section className="qo-block qo-operator" aria-labelledby="qo-op-h">
        <h2 id="qo-op-h">운영자 정보</h2>
        <p>
          상호 <b>{BUSINESS.companyName}</b> · 대표 {BUSINESS.ceo}<br />
          사업자등록번호 {orPending(BUSINESS.bizNumber)} · 통신판매업 신고 {orPending(BUSINESS.mailOrderNumber)}<br />
          {orPending(BUSINESS.address)}<br />
          고객센터 {orPending(BUSINESS.phone)} · {BUSINESS.email}
        </p>
        <p>문의는 전화 대신 <b>카카오톡 1:1 상담</b>으로 남겨 주세요. 확인하는 대로 답변드립니다.</p>
        <p><a className="btn-secondary link-btn" href={kakaoChatUrl() ?? SUPPORT.kakaoChannelUrl} target="_blank" rel="noopener noreferrer">카카오톡 1:1 상담하기</a></p>
        <p className="muted">결제는 토스페이먼츠로 안전하게 처리됩니다. 명리학 원리로 풀어 본 참고용 이야기이며, 건강·투자·법률 판단을 대신하지 않습니다.</p>
      </section>
    </div>
  );
}
