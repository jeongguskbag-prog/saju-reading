import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import ExtraProducts from "@/components/extras/ExtraProducts";
import { checkoutConfig } from "@/lib/orders";
import { isAdminViewer } from "@/lib/checkout-access";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `운세·궁합·신년운세·택일 | ${BRAND.name}`,
  description: "신년운세, 궁합, 택일, 재물·연애·직업운, 주역 점을 실제 만세력 계산으로 풀어 드립니다. 오늘의 운세와 내 동물 찾기는 무료예요.",
  alternates: { canonical: "/fortune" },
};
export const dynamic = "force-dynamic";

export default async function FortunePage() {
  const { enabled } = checkoutConfig({ admin: await isAdminViewer() });
  const year = new Date().getFullYear();
  return (
    <SiteShell nav="fortune">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner">
            <h1>운세 보기</h1>
            <p className="lp-lead">먼저 무료로 가볍게 보시고, 마음에 드는 운세는 감정서로 이어 보세요.</p>
            <div className="rt-grid">
              <a className="rt-card" href="/manseryeok" style={{ backgroundImage: "url(/topic/ziwei.jpg)" }}><b>무료 만세력</b><span>생년월일시로 내 사주 네 기둥 보기</span><em>무료로 보기 ›</em></a>
              <a className="rt-card" href="/son-eopneun-nal" style={{ backgroundImage: "url(/topic/taekil.jpg)" }}><b>2027 손 없는 날</b><span>이사·결혼·개업 좋은 날 달력</span><em>무료로 보기 ›</em></a>
              <a className="rt-card" href="/today" style={{ backgroundImage: "url(/topic/today.jpg)" }}><b>오늘의 운세</b><span>매일 바뀌는 일진과 띠별 운세</span><em>무료로 보기 ›</em></a>
              <a className="rt-card" href="/tarot" style={{ backgroundImage: "url(/tarot/17.jpg)" }}><b>오늘의 타로</b><span>카드 한 장으로 보는 오늘</span><em>무료로 보기 ›</em></a>
              <a className="rt-card" href="/zodiac" style={{ backgroundImage: "url(/zodiac/04.jpg)" }}><b>내 별자리 찾기</b><span>생일로 보는 성향과 궁합</span><em>무료로 보기 ›</em></a>
              <a className="rt-card" href="/animal" style={{ backgroundImage: "url(/animal/dragon.jpg)" }}><b>내 동물 찾기</b><span>겉모습과 속마음을 그림으로</span><em>무료로 보기 ›</em></a>
            </div>
          </div>
        </section>
        <section className="lp-section">
          <div className="lp-inner">
            <ExtraProducts years={[year, year + 1]} checkoutOpen={enabled} formHref="/#saju-form" />
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
