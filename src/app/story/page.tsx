import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { STORIES, KIND_LABEL, type StoryKind } from "@/lib/stories";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `천기록 둘러보기: 사주를 보는 이유와 상품 이야기 — ${BRAND.name}`,
  description: "사주를 왜 볼까, 어떤 감정서가 있을까. 만화로 쉽게 읽는 천기록 이야기 모음.",
  alternates: { canonical: "/story" },
};

const KINDS: StoryKind[] = ["reason", "product", "curious"];

export default function StoryHub() {
  return (
    <SiteShell>
      <div className="st-page">
        <h1>천기록 둘러보기</h1>
        <p className="st-lead">궁금한 이야기를 눌러 보세요. 만화로 쉽게 읽어요.</p>
        {KINDS.map((k) => (
          <section key={k} className="st-group">
            <h2>{KIND_LABEL[k]}</h2>
            <ul className="st-cards">
              {STORIES.filter((s) => s.kind === k).map((s) => (
                <li key={s.slug}>
                  <a href={`/story/${s.slug}`} className={`st-card ${k}`}>
                    <b>{s.title}</b>
                    <span>{s.hook}</span>
                    <em>이야기 보기</em>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SiteShell>
  );
}
