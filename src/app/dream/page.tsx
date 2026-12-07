import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import DreamList from "@/components/DreamList";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `꿈해몽 | 자주 꾸는 꿈 12가지 | ${BRAND.name}`,
  description: "이빨 빠지는 꿈, 돼지 꿈, 뱀 꿈 등 자주 꾸는 꿈 12가지를 그림과 함께 쉽게 풀어 드립니다.",
  alternates: { canonical: "/dream" },
};

export default function DreamPage() {
  return (
    <SiteShell nav="fortune">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner">
            <h1>꿈해몽</h1>
            <p className="lp-lead">자주 꾸는 꿈을 눌러 보세요. 풀이가 펼쳐져요. 꿈은 재미와 마음 살피기로 가볍게 보시면 좋아요.</p>
            <a className="btn-primary dr-ask" href="/dream/ask">✨ 어젯밤 내 꿈, AI에게 풀어보기</a>
            <DreamList />
            <p className="muted small">꿈풀이는 전통 해석과 흔한 심리 이야기를 바탕으로 한 참고용이며, 건강·법률·투자·생사에 대한 예언이 아닙니다.</p>
            <div className="dr-cta">
              <a className="btn-primary" href="/#saju-form">내 사주로 올해 흐름 보기</a>
              <a className="btn-secondary" href="/consult">AI 상담사에게 꿈 이야기하기</a>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
