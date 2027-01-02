import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import QuickOrder from "@/components/QuickOrder";
import QuickTrust, { QuickAssure } from "@/components/QuickTrust";
import { listReviews } from "@/lib/reviews";
import { checkoutConfig } from "@/lib/orders";
import { isAdminViewer } from "@/lib/checkout-access";
import { BRAND } from "@/lib/product";
import { glanceYear } from "@/lib/extras/glance";
import { newyearSeason } from "@/lib/season";

// 해가 바뀌어도 문구가 맞게, 한 장 운세가 실제로 푸는 해(glanceYear)를 그대로 쓴다.
export const generateMetadata = (): Metadata => ({
  title: `${glanceYear()}년 운세 한 장 990원 | ${BRAND.name}`,
  description: `생년월일시만 넣고 바로 주문하세요. ${glanceYear()}년 한 해의 흐름, 연애·재물·일, 좋은 달과 조심할 달을 한 장으로 정리해 드립니다.`,
  alternates: { canonical: "/daangn" },
});
export const dynamic = "force-dynamic";

/** 광고·소식에서 들어온 손님용 한 화면 주문. 무료 결과를 거치지 않고 상품 선택부터 결제까지 이어진다. */
export default async function DaangnPage() {
  const { enabled, testMode, mobilePhone, sms, kakao, release } = checkoutConfig({ admin: await isAdminViewer() });
  const year = glanceYear();
  const s = newyearSeason(new Date(), "on");
  const reviews = await listReviews({ limit: 6 }).catch(() => []);
  return (
    <SiteShell>
      <main className="qo-page">
        <section className="qo-hero">
          <p className="qo-kicker">{s && s.year === year ? `${year} ${s.reading}년 · ${s.color} ${s.animal}의 해` : `${year}년`}</p>
          <h1>{year}년 내 운세,<br />딱 한 장으로 <em>990원</em></h1>
          <p className="qo-lead">한 해의 흐름 · 연애 · 재물 · 일<br />좋은 달과 조심할 달까지 정리해 드립니다.</p>
          <QuickAssure />
        </section>
        <QuickOrder checkout={{ enabled, testMode, mobilePhone, sms, kakao, release }} />
        <QuickTrust reviews={reviews} />
      </main>
    </SiteShell>
  );
}
