import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import HelpCenter from "@/components/HelpCenter";
import { BRAND, BUSINESS, kakaoChatUrl } from "@/lib/product";

export const metadata: Metadata = {
  title: `고객센터 | 자주 묻는 질문 | ${BRAND.name}`,
  description: "결제·감정서·AI 상담·쿠폰·선물·회원에 대해 자주 묻는 질문과 문의 방법을 안내합니다.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  const kakao = kakaoChatUrl();
  return (
    <SiteShell nav="my">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner">
            <h1>고객센터</h1>
            <p className="lp-lead">궁금한 분류를 고르고, 질문을 눌러 보세요. 답이 펼쳐져요.</p>
            <HelpCenter />
            <div className="hc-contact">
              <b>더 궁금하신 점이 있으세요?</b>
              <a className="btn-primary" href="/inquiry">✏ 문의 게시판에 글 남기기</a>
              {kakao && <a className="btn-secondary" href={kakao} target="_blank" rel="noopener noreferrer">💬 카카오톡으로 문의하기</a>}
              <a className="btn-secondary" href={`mailto:${BUSINESS.email}`}>✉ {BUSINESS.email}</a>
              <p className="muted small">주문번호를 함께 알려 주시면 더 빨리 확인해 드려요. 답변은 순서대로 드리며 보통 영업일 기준 하루 안에 확인합니다.</p>
              <p className="small"><a href="/order">주문 조회</a> · <a href="/refund">환불 규정</a> · <a href="/terms">이용약관</a> · <a href="/privacy">개인정보처리방침</a></p>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
