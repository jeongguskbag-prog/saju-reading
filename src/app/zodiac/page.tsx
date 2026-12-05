import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import TarotTabs from "@/components/TarotTabs";
import ZodiacFinder from "@/components/ZodiacFinder";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `내 별자리 찾기 (무료) | ${BRAND.name}`,
  description: "생일로 내 별자리를 찾고 성향·연애·일·잘 맞는 별자리를 무료로 확인하세요.",
  alternates: { canonical: "/zodiac" },
};

export default function ZodiacPage() {
  return (
    <SiteShell nav="tarot">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner">
            <TarotTabs on="zodiac" />
            <h1>내 별자리 찾기</h1>
            <p className="lp-lead">생일만 고르면 내 별자리와 성향을 바로 보여 드려요. 무료입니다.</p>
            <ZodiacFinder />
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
