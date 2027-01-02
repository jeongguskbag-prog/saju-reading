import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import SamplePreview from "@/components/SamplePreview";
import { BRAND, BUSINESS, orderHref, PAGE_HINT, PRODUCT_IMG, PRODUCT_INCLUDES, PRODUCTS, REPORT_VALID_DAYS, sellableProducts, withProductYears, won, type ProductId } from "@/lib/product";
import { PRODUCT_PAGES, productPageHref } from "@/lib/product-pages";
import { CHAPTERS, type ChapterKey } from "@/lib/report-shared";
import { newyearChoices } from "@/lib/extras/requests";
import { CANONICAL_ORIGIN } from "@/lib/canonical";
import { releaseMinutes, waitLabel } from "@/lib/release";

export const dynamicParams = false;
/** 해가 바뀌면 감정 연도도 바뀌게 하루에 한 번 다시 만든다 */
export const revalidate = 86400;
export function generateStaticParams() {
  return sellableProducts().map((p) => ({ id: p.id }));
}

const NAMING_PARTS = ["추천 이름 5개와 한자 뜻", "수리 4격", "자원오행·발음오행", "순한글 이름"];

/** 들어가는 내용. 사주 감정서는 실제 감정서의 장 제목(CHAPTERS)을 그대로 쓴다. */
function contents(id: ProductId): string[] {
  if (id === "naming") return NAMING_PARTS;
  const years = newyearChoices();
  const chapters = PRODUCTS[id].parts.filter((k): k is ChapterKey => k in CHAPTERS);
  if (chapters.length) return chapters.map((k) => `${k.slice(4)}부 ${withProductYears(CHAPTERS[k].title, years)}: ${CHAPTERS[k].lead}`);
  return PRODUCT_INCLUDES[id] ?? [];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = (await params).id as ProductId;
  const g = PRODUCT_PAGES[id];
  if (!g) return {};
  const title = `${g.title} | ${BRAND.name}`;
  return { title, description: g.desc, alternates: { canonical: productPageHref(id) }, openGraph: { title, description: g.desc, url: productPageHref(id), siteName: BRAND.name, locale: "ko_KR", type: "website", images: [PRODUCT_IMG[id]] } };
}

/** 상품 하나를 글로 자세히 설명하는 페이지: 가격, 쪽수, 받는 때와 방법, 들어가는 내용, 환불 */
export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id as ProductId;
  const g = PRODUCT_PAGES[id];
  const p = PRODUCTS[id];
  if (!g || !p?.available) notFound();
  const url = `${CANONICAL_ORIGIN}${productPageHref(id)}`;
  const inc = contents(id);
  const wait = waitLabel(releaseMinutes(id));
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: p.name,
        description: g.desc,
        image: `${CANONICAL_ORIGIN}${PRODUCT_IMG[id]}`,
        brand: { "@type": "Brand", name: BRAND.name },
        offers: { "@type": "Offer", url, price: p.price, priceCurrency: "KRW", availability: "https://schema.org/InStock", seller: { "@id": `${CANONICAL_ORIGIN}/#org` } },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: BRAND.name, item: `${CANONICAL_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "감정서", item: `${CANONICAL_ORIGIN}/reports` },
          { "@type": "ListItem", position: 3, name: p.name, item: url },
        ],
      },
    ],
  };
  return (
    <SiteShell nav="reports">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="st-page pd-page">
        <p className="st-kind"><a href="/reports">감정서</a> › {p.name}</p>
        <h1>{g.h1}</h1>
        <img className="pd-hero" src={PRODUCT_IMG[id]} alt="" width={900} height={506} />
        {g.lead.map((t) => <p key={t} className="st-body">{t}</p>)}
        <table className="pd-spec">
          <tbody>
            <tr><th scope="row">가격</th><td><b>{won(p.price)}</b> (한 번 결제, 정기 결제 아님)</td></tr>
            {PAGE_HINT[id] && <tr><th scope="row">분량</th><td>{PAGE_HINT[id]}</td></tr>}
            <tr><th scope="row">받는 때</th><td>결제 후 약 {wait} 뒤. 미리보기는 결제 직후</td></tr>
            <tr><th scope="row">받는 방법</th><td>PDF와 HTML 파일. 이메일·카카오톡·문자 가운데 선택</td></tr>
            <tr><th scope="row">적는 것</th><td>{g.need}</td></tr>
            <tr><th scope="row">가입</th><td>회원 가입 없이 주문 가능</td></tr>
            <tr><th scope="row">취소</th><td>감정서를 보내 드리기 전에는 전액 취소. 보내 드린 뒤에는 환불되지 않습니다(오류 등은 <a href="/refund">환불 규정</a>에 따라 환불)</td></tr>
          </tbody>
        </table>
        <a className="lp-cta st-cta" href={orderHref(id)}>신청하기 ({won(p.price)})</a>

        {inc.length > 0 && (<><h2 className="st-more-h">들어가는 내용</h2><ul className="pd-list">{inc.map((t) => <li key={t}>{t}</li>)}</ul></>)}
        <h2 className="st-more-h">이런 분께 맞습니다</h2>
        <ul className="pd-list">{g.fit.map((t) => <li key={t}>{t}</li>)}</ul>
        <h2 className="st-more-h">어떻게 계산하나요</h2>
        <p className="st-body">{g.how}</p>
        <p className="st-body">계산은 만세력 엔진이 하고, 풀이 문장은 그 계산값을 근거로 AI가 씁니다. {BRAND.name}은 {BUSINESS.ceo} 대표가 천안에서 운영하는 1인 사업장입니다.</p>

        <SamplePreview productId={id} />

        <h2 className="st-more-h">자주 묻는 것</h2>
        {g.qa.map((x) => (<section key={x.q} className="pd-qa"><h3>{x.q}</h3><p>{x.a}</p></section>))}
        <section className="pd-qa"><h3>감정서는 얼마 동안 볼 수 있나요?</h3><p>감정서 화면은 {REPORT_VALID_DAYS}일 동안 다시 열 수 있습니다. PDF나 HTML 파일로 저장해 두시면 그 뒤에도 계속 보실 수 있습니다.</p></section>

        <h2 className="st-more-h">함께 비교해 보세요</h2>
        <ul className="st-cards">
          {g.compare.map((c) => (
            <li key={c}><a href={productPageHref(c)} className="st-card product"><b>{PRODUCTS[c].name}</b><span>{won(PRODUCTS[c].price)}{PAGE_HINT[c] ? ` · ${PAGE_HINT[c]}` : ""}</span><em>자세히 보기</em></a></li>
          ))}
        </ul>
        <p className="st-all"><a href="/reports">감정서 전체 보기</a> · <a href="/help">고객센터</a></p>
      </article>
    </SiteShell>
  );
}
