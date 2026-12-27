import type { Metadata } from "next";
import { cookies } from "next/headers";
import SiteShell from "@/components/SiteShell";
import InquiryBoard from "@/components/InquiryBoard";
import { BRAND } from "@/lib/product";
import { listInquiryRows } from "@/lib/inquiry";
import { MEMBER_COOKIE, isMemberEnabled, memberFromCookie } from "@/lib/member";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: `문의 게시판 — ${BRAND.name}`, robots: { index: false, follow: false } };

export default async function InquiryPage() {
  const member = await memberFromCookie((await cookies()).get(MEMBER_COOKIE)?.value).catch(() => null);
  const rows = await listInquiryRows(50, member?.id);
  return (
    <SiteShell nav="my">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner narrow">
            <h1>문의 게시판</h1>
            <p className="lp-lead">궁금한 점을 글로 남겨 주세요. 결제하지 않으셔도 카카오로 로그인하면 바로 쓸 수 있고, 순서대로 확인해서 이 게시판에 답변을 달아 드립니다. 글 내용은 쓰신 분만 볼 수 있어요.</p>
            <InquiryBoard initial={rows} nickname={member?.nickname ?? null} loginEnabled={isMemberEnabled()} />
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
