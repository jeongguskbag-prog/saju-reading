import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import BlogQuiz from "@/components/BlogQuiz";
import { BRAND } from "@/lib/product";
import { quizSettings } from "@/lib/blog-quiz";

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
  const { percent, days } = quizSettings();
  return (
    <SiteShell>
      <section className="card">
        <p className="eyebrow">🎁 블로그 퀴즈 이벤트</p>
        <h1 style={{ fontSize: 26 }}>글을 끝까지 읽으셨나요? 정답을 맞히면 할인 쿠폰을 드려요</h1>
        {q.toString() ? <BlogQuiz query={q.toString()} /> : (
          <>
            <p style={{ fontSize: 18, lineHeight: 1.8 }}>
              천기록 블로그 글을 읽고 끝에 있는 <b>퀴즈 버튼</b>을 눌러 정답을 맞히면, 감정서 <b>{percent}% 할인 쿠폰</b>(1회용, {days}일 안에 사용)을 드립니다.
            </p>
            <ol style={{ fontSize: 17, lineHeight: 1.9, paddingLeft: 22 }}>
              <li>아래 블로그에서 글을 읽습니다.</li>
              <li>글 맨 끝의 &lsquo;퀴즈 풀고 쿠폰 받기&rsquo; 버튼을 누릅니다.</li>
              <li>보기 3개 중 정답을 고르면 쿠폰이 나옵니다.</li>
            </ol>
            <p className="muted" style={{ fontSize: 14 }}>같은 기기에서는 하루 1장까지, 이벤트 전체 수량이 정해져 있어 일찍 끝날 수 있습니다.</p>
            <p style={{ display: "grid", gap: 10, margin: "16px 0 0" }}>
              <a className="btn-primary" style={{ textDecoration: "none", textAlign: "center" }} href="https://blog.naver.com/pjk6322ko">네이버 블로그에서 글 읽기</a>
              <a className="btn-secondary" style={{ textDecoration: "none", textAlign: "center" }} href="https://pjk6322.blogspot.com">구글 블로그에서 글 읽기</a>
            </p>
          </>
        )}
      </section>
    </SiteShell>
  );
}
