import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import DreamAsk from "@/components/DreamAsk";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `내 꿈 풀어보기 | AI 꿈해몽 | ${BRAND.name}`,
  description: "어젯밤 꾼 꿈을 적으면 AI 꿈해몽 상담사가 쉽게 풀어 드립니다.",
  alternates: { canonical: "/dream/ask" },
};
export const dynamic = "force-dynamic";

export default function DreamAskPage() {
  return (
    <SiteShell nav="fortune">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner">
            <h1>내 꿈 풀어보기</h1>
            <DreamAsk />
            <p><a href="/dream">← 자주 꾸는 꿈 12가지 보기</a></p>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
