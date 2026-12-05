import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import TarotTabs from "@/components/TarotTabs";
import TarotPick from "@/components/TarotPick";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `오늘의 타로 (무료) | ${BRAND.name}`,
  description: "카드 한 장을 뽑아 오늘의 한마디, 연애, 일·재물, 조언을 무료로 확인하세요.",
  alternates: { canonical: "/tarot" },
};

export default function TarotPage() {
  return (
    <SiteShell nav="tarot">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner">
            <TarotTabs on="tarot" />
            <h1>오늘의 타로</h1>
            <p className="lp-lead">눈을 감고 마음이 가는 카드 한 장을 눌러 보세요. 오늘 하루의 흐름을 알려 드려요. 무료입니다.</p>
            <TarotPick />
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
