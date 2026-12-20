import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import SajuApp from "@/components/SajuApp";
import { BRAND } from "@/lib/product";
import { isMemberEnabled } from "@/lib/member";
import { checkoutConfig } from "@/lib/orders";
import { isAiEnabled, isFreeReading } from "@/lib/reading";
import { isAdminViewer } from "@/lib/checkout-access";

export const metadata: Metadata = {
  title: `무료 만세력 — 생년월일시로 내 사주 명식 보기 | ${BRAND.name}`,
  description: "양력·음력 생년월일시를 넣으면 사주 네 기둥(여덟 글자), 오행, 대운, 세운을 바로 보여 드립니다. 태어난 곳의 진태양시까지 맞춰 계산하는 무료 만세력입니다.",
  alternates: { canonical: "/manseryeok" },
};

// 결제·AI 키 유무를 요청 시점에 읽는다(첫 화면과 같은 방식).
export const dynamic = "force-dynamic";

export default async function ManseryeokPage() {
  const { enabled, testMode, mobilePhone, sms, kakao, release } = checkoutConfig({ admin: await isAdminViewer() });
  const free = isFreeReading() && isAiEnabled();
  return (
    <SiteShell nav="fortune">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner my-wrap">
            <h1>무료 만세력</h1>
            <p className="lp-lead">생년월일시를 넣으면 내 사주의 네 기둥과 오행, 대운의 흐름을 바로 보여 드립니다. 가입도 결제도 필요 없습니다.</p>
          </div>
          <div className="lp-inner">
            <SajuApp aiEnabled={free} checkout={free ? undefined : { enabled, testMode, mobilePhone, sms, kakao, release }} memberSave={isMemberEnabled()} />
          </div>
          <div className="lp-inner my-wrap">
            <h2>만세력이란?</h2>
            <p>만세력(萬歲曆)은 해·달·날·시를 간지(干支)로 적어 둔 달력입니다. 사주는 태어난 순간의 간지 여덟 글자를 이 달력에서 찾아 세우는 일에서 시작합니다.</p>
            <h2>천기록 만세력은 이렇게 계산합니다</h2>
            <ul className="my-list">
              <li><b>절기를 기준으로 달을 나눕니다.</b> 사주의 달은 음력 1일이 아니라 입춘·경칩 같은 절기로 바뀝니다. 생일이 절기 가까이에 있으면 달이 달라질 수 있어요.</li>
              <li><b>태어난 곳의 시각을 맞춥니다.</b> 우리나라 표준시는 실제 태양 시각과 차이가 나서, 태어난 지역의 경도로 진태양시를 보정합니다.</li>
              <li><b>음력·윤달도 받습니다.</b> 음력으로 기억하는 생일도 그대로 넣을 수 있습니다.</li>
              <li><b>생시를 몰라도 됩니다.</b> 시를 모르면 세 기둥으로 볼 수 있는 만큼만 보여 드립니다.</li>
            </ul>
            <p className="muted small">명식을 세우는 일은 정해진 계산이라 누가 해도 같은 결과가 나옵니다. 그 뜻을 풀이하는 것이 감정서입니다. <a href="/reports">감정서 둘러보기 ›</a></p>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
