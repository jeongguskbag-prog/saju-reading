import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { ReportsList } from "@/components/Landing";
import { checkoutConfig } from "@/lib/orders";
import { isAdminViewer } from "@/lib/checkout-access";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `사주 감정서 — 핵심 명식록·종합 감정서·작명록 | ${BRAND.name}`,
  description: "내 사주 원국과 대운을 계산해 큰 글씨 PDF·HTML로 드리는 천기록 감정서를 한눈에 비교해 보세요.",
  alternates: { canonical: "/reports" },
};
export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const { enabled } = checkoutConfig({ admin: await isAdminViewer() });
  return (
    <SiteShell nav="reports">
      <main className="reports-page">
        <ReportsList site="ko" checkoutOpen={enabled} formHref="/#saju-form" extras={false} />
        <section className="lp-section">
          <div className="lp-inner">
            <a className="rt-card" href="/fortune" style={{ backgroundImage: "url(/topic/money.jpg)" }}>
              <b>운세·궁합·택일도 보세요</b>
              <span>신년운세 · 궁합 · 재물·연애·직업운</span>
              <em>운세 보러 가기 ›</em>
            </a>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
