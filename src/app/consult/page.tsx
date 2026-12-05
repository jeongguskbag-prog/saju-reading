import { CONSULT_WHY } from "@/lib/consult-copy";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import CounselorGrid from "@/components/CounselorGrid";
import { getCounselor } from "@/lib/counselors";
import ConsultChat, { type ConsultProfile } from "@/components/ConsultChat";
import SiteShell from "@/components/SiteShell";
import { SupportBox } from "@/components/SupportLinks";
import { QUESTION_PACKS, questionsLeft } from "@/lib/consult";
import { isMemberEnabled, MEMBER_COOKIE, memberFromCookie, type SavedProfile } from "@/lib/member";
import { checkoutConfig } from "@/lib/orders";
import { BRAND } from "@/lib/product";
import { isAiEnabled } from "@/lib/reading";
import { isAdminViewer } from "@/lib/checkout-access";

export const metadata: Metadata = { title: `AI 사주 상담 — ${BRAND.name}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const line = (p: SavedProfile) => {
  const i = p.input;
  return `${i.gender === "male" ? "남" : "여"} ${i.calendar === "lunar" ? "음" : "양"} ${i.year}.${i.month}.${i.day}${i.hour === null ? " 시각 모름" : ` ${i.hour}시`}`;
};

/** AI 사주 상담: 마이에 저장한 사주로 묻고 바로 답을 받는다. */
export default async function ConsultPage({ searchParams }: { searchParams: Promise<{ paid?: string; c?: string }> }) {
  const { paid, c } = await searchParams;
  const counselor = getCounselor(c);
  const member = isMemberEnabled() ? await memberFromCookie((await cookies()).get(MEMBER_COOKIE)?.value).catch(() => null) : null;
  const intro = (
    <section className="card consult-hero">
      {counselor && (
        <div className="cs-head">
          <img src={counselor.img} alt="" width={72} height={72} />
          <div>
            <h1>{counselor.name}</h1>
            <p>{counselor.title}</p>
            <a href="/consult">다른 상담사 고르기</a>
          </div>
        </div>
      )}
      {!counselor && <h1>AI 사주 상담</h1>}
      <p className="muted">
        “올해 이직해도 될까요?”, “계약은 언제 하는 게 좋을까요?”처럼 궁금한 것을 물으면, 내 명식(원국·대운·세운·월별 흐름)을 근거로 AI가 바로
        답합니다. 답변은 사람이 아닌 AI가 작성합니다.
      </p>
      <div className="consult-why">
        <p className="consult-why-h">{CONSULT_WHY.title}</p>
        <p>{CONSULT_WHY.general}</p>
        <p>{CONSULT_WHY.ours}</p>
        <p>{CONSULT_WHY.engine}</p>
      </div>
    </section>
  );

  if (!counselor) {
    return (
      <SiteShell nav="consult">
        <CounselorGrid />
        <SupportBox compact />
      </SiteShell>
    );
  }

  if (!member) {
    return (
      <SiteShell nav="consult">
        {intro}
        <section className="card">
          <p>AI 상담은 회원 전용입니다. 카카오로 가입하면 무료 질문 3회를 드립니다.</p>
          {isMemberEnabled() ? (
            <a className="kakao-login" href={`/api/auth/kakao?next=${encodeURIComponent(`/consult?c=${counselor.id}`)}`}>
              카카오로 시작하기
            </a>
          ) : (
            <p className="muted">회원 기능을 준비하고 있습니다.</p>
          )}
        </section>
        <SupportBox compact />
      </SiteShell>
    );
  }

  if (!member.profiles.length) {
    return (
      <SiteShell nav="consult">
        {intro}
        <section className="card">
          <p>먼저 상담할 사주를 저장해 주세요. 첫 화면에서 사주를 본 뒤 결과 위의 ‘마이에 저장’을 누르면 됩니다.</p>
          <a className="btn-secondary link-btn" href="/#saju-form">
            사주 보러 가기
          </a>
        </section>
      </SiteShell>
    );
  }

  const { enabled, testMode, reviewOnly } = checkoutConfig({ admin: await isAdminViewer() });
  const profiles: ConsultProfile[] = member.profiles.map((p) => ({ id: p.id, name: p.input.name ?? "이름 없음", line: line(p), self: p.self }));
  return (
    <SiteShell nav="consult">
      {intro}
      {isAiEnabled() ? (
        <section className="card">
          <ConsultChat
            profiles={profiles}
            initialLeft={questionsLeft(member)}
            packs={Object.values(QUESTION_PACKS).map((p) => ({ ...p }))}
            checkoutOpen={enabled}
            testMode={testMode}
            reviewOnly={reviewOnly}
            justPaid={paid === "1"}
            counselor={counselor}
          />
        </section>
      ) : (
        <section className="card">
          <p className="muted">AI 상담을 잠시 쓸 수 없습니다.</p>
        </section>
      )}
      <SupportBox compact />
    </SiteShell>
  );
}
