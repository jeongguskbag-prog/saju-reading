import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import TarotReading from "@/components/TarotReading";
import TarotTabs from "@/components/TarotTabs";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `AI 타로 상담 | ${BRAND.name}`,
  description: "고민을 적으면 카드 3장(과거·현재·미래)을 뽑아 AI 타로 상담사가 풀어 드립니다.",
  alternates: { canonical: "/tarot/ai" },
};
export const dynamic = "force-dynamic";

export default function TarotAiPage() {
  return (
    <SiteShell nav="tarot">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner">
            <TarotTabs on="ai" />
            <h1>AI 타로 상담</h1>
            <TarotReading />
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
