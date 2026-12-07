import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import BlogQuiz from "@/components/BlogQuiz";
import { BRAND } from "@/lib/product";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: `블로그 퀴즈 이벤트 — ${BRAND.name}`,
  description: "블로그 글 끝 퀴즈를 맞히면 천기록 감정서 할인 쿠폰을 드립니다.",
  robots: { index: false },
};

/** 네이버 블로그 글 끝 '퀴즈 풀고 쿠폰 받기' 버튼이 여는 화면: /quiz?b=<블로그 ID>&t=<글 제목> 또는 ?u=<글 주소> */
export default async function QuizPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const q = new URLSearchParams();
  for (const k of ["u", "b", "t"]) if (pick(k)) q.set(k, pick(k));
  return (
    <SiteShell>
      <section className="card">
        <p className="eyebrow">🎁 블로그 퀴즈 이벤트</p>
        <h1 style={{ fontSize: 26 }}>글을 끝까지 읽으셨나요? 정답을 맞히면 할인 쿠폰을 드려요</h1>
        {q.toString() ? <BlogQuiz query={q.toString()} /> : <p>블로그 글 끝의 퀴즈 버튼으로 들어와 주세요.</p>}
      </section>
    </SiteShell>
  );
}
