import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import StoryComic from "@/components/StoryComic";
import { STORIES, KIND_LABEL, getStory } from "@/lib/stories";
import { PRODUCTS, won, BRAND } from "@/lib/product";

export const dynamicParams = false;
export function generateStaticParams() {
  return STORIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getStory((await params).slug);
  if (!s) return {};
  return { title: `${s.title} — ${BRAND.name}`, description: s.desc ?? s.hook, alternates: { canonical: `/story/${s.slug}` } };
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getStory((await params).slug);
  if (!s) notFound();
  const others = STORIES.filter((x) => x.slug !== s.slug && x.kind === s.kind).slice(0, 2);
  const more = [...others, ...STORIES.filter((x) => x.kind !== s.kind)].slice(0, 3);
  return (
    <SiteShell>
      <article className="st-page">
        <p className="st-kind">{KIND_LABEL[s.kind]}</p>
        <h1>{s.title}</h1>
        <StoryComic panels={s.panels} />
        {s.body.map((t, i) => (
          <p key={i} className="st-body">{t}</p>
        ))}
        <a className="lp-cta st-cta" href={s.cta.href}>
          {s.cta.label}
          {s.cta.product ? ` (${won(PRODUCTS[s.cta.product].price)})` : ""}
        </a>
        <h2 className="st-more-h">다른 이야기도 보세요</h2>
        <ul className="st-cards">
          {more.map((x) => (
            <li key={x.slug}>
              <a href={`/story/${x.slug}`} className={`st-card ${x.kind}`}>
                <b>{x.title}</b>
                <span>{x.hook}</span>
                <em>이야기 보기</em>
              </a>
            </li>
          ))}
        </ul>
        <p className="st-all"><a href="/story">이야기 전체 보기</a></p>
      </article>
    </SiteShell>
  );
}
