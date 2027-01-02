import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { BRAND, BUSINESS, PAGE_HINT, REPORT_VALID_DAYS, sellableProducts, won } from "@/lib/product";
import { productPageHref } from "@/lib/product-pages";
import { CANONICAL_ORIGIN } from "@/lib/canonical";
import { releaseMinutes, waitLabel } from "@/lib/release";

/** "천기록은 어떤 곳이야? 얼마야?"라는 물음에 한 쪽으로 답하는 페이지. 가격·시간은 실제 상품 값을 그대로 쓴다. */
export const revalidate = 86400;

const items = sellableProducts().slice().sort((a, b) => a.price - b.price);
const low = won(items[0].price);
const high = won(items[items.length - 1].price);
const title = `천기록은 어떤 곳인가요? 가격, 받는 시간, 운영자 안내`;
const description = `천기록(chungirok.com)은 생년월일시로 사주를 계산해 PDF·HTML 감정서로 드리는 온라인 사주 사이트입니다. 사주 명식은 무료, 감정서는 ${low}부터 ${high}까지입니다.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, url: "/about", siteName: BRAND.name, locale: "ko_KR", type: "website", images: ["/story/myeongri-1.jpg"] },
};

const QA: { q: string; a: string }[] = [
  { q: "천기록은 무료인가요?", a: `사주 명식(여덟 글자), 오행, 대운 확인과 만세력, 오늘의 운세, 꿈해몽은 무료입니다. 풀이를 책자로 받는 감정서는 ${low}부터 ${high}까지이며 한 번 결제로 끝납니다. 정기 결제는 없습니다.` },
  { q: "사주 풀이는 사람이 쓰나요, AI가 쓰나요?", a: "사주 여덟 글자와 대운은 만세력 계산 엔진이 절기와 진태양시를 맞춰 계산합니다. 풀이 문장은 그 계산값을 근거로 AI가 씁니다. 풀이를 쓰는 AI에는 이름을 보내지 않습니다." },
  { q: "태어난 시간을 몰라도 되나요?", a: "네. 사주 감정서는 ‘모름’을 고르면 시간을 뺀 여섯 글자로 풀이합니다. 다만 자미두수 명반은 태어난 시간이 꼭 필요합니다." },
  { q: "취소와 환불은 어떻게 되나요?", a: "감정서를 보내 드리기 전에는 주문 화면에서 직접 전액 취소하실 수 있습니다. 보내 드린 뒤에는 환불되지 않으며, 오류 등은 환불 규정에 따라 처리합니다." },
  { q: "회원 가입을 해야 하나요?", a: "아니요. 가입하지 않아도 주문하실 수 있습니다." },
  { q: "이름이 비슷한 사이트와 같은 곳인가요?", a: `아니요. 이곳의 공식 주소는 chungirok.com 하나입니다. cheongirok.com처럼 이름이나 주소가 비슷한 서비스는 운영자가 다른 별개의 서비스입니다.` },
];

export default function AboutPage() {
  const url = `${CANONICAL_ORIGIN}/about`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "AboutPage", "@id": url, url, name: title, description, inLanguage: "ko", about: { "@id": `${CANONICAL_ORIGIN}/#org` } },
      { "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: QA.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) },
    ],
  };
  return (
    <SiteShell nav="reports">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="st-page pd-page">
        <p className="st-kind"><a href="/">천기록</a> › 소개</p>
        <h1>천기록은 어떤 곳인가요?</h1>
        <img className="pd-hero" src="/story/myeongri-1.jpg" alt="천기록 도사가 손님에게 사주를 설명하는 그림" width={900} height={506} />
        <p className="st-body"><b>천기록(天機錄, chungirok.com)은 생년월일시로 사주를 계산해 PDF와 HTML 감정서로 드리는 온라인 사주 사이트입니다.</b> 사주 명식 확인은 무료이고, 감정서는 {low}부터 {high}까지 {items.length}가지입니다.</p>
        <p className="st-body">충남 천안에서 {BUSINESS.ceo} 대표가 혼자 운영합니다. 글씨를 크게 하고 그림과 도표를 먼저 보이게 만들어, 부모님 세대도 편히 읽으실 수 있습니다.</p>

        <h2 className="st-more-h">가격과 받는 시간</h2>
        <table className="pd-spec">
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <th scope="row"><a href={productPageHref(p.id)}>{p.name.replace(/^천기록 /, "")}</a></th>
                <td><b>{won(p.price)}</b> · 결제 후 약 {waitLabel(releaseMinutes(p.id))}{PAGE_HINT[p.id] ? ` · ${PAGE_HINT[p.id]}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="st-body">감정서는 이메일, 카카오톡, 문자 가운데 고른 곳으로 보내 드립니다. 화면은 {REPORT_VALID_DAYS}일 동안 다시 열 수 있고, 파일로 저장하면 그 뒤에도 보실 수 있습니다.</p>

        <h2 className="st-more-h">무료로 볼 수 있는 것</h2>
        <ul className="pd-list">
          <li><a href="/manseryeok">무료 만세력</a>: 사주 여덟 글자, 오행, 대운</li>
          <li><a href="/son-eopneun-nal">손 없는 날 달력</a>, <a href="/today">오늘의 운세</a>, <a href="/zodiac">별자리</a>, <a href="/dream">꿈해몽</a></li>
          <li><a href="/samples/full-sample.pdf">감정서 견본 PDF</a>: 사기 전에 실제 모양을 보실 수 있습니다</li>
        </ul>

        <h2 className="st-more-h">자주 묻는 것</h2>
        {QA.map((x) => (<section key={x.q} className="pd-qa"><h3>{x.q}</h3><p>{x.a}</p></section>))}

        <h2 className="st-more-h">운영자 정보</h2>
        <table className="pd-spec">
          <tbody>
            <tr><th scope="row">상호</th><td>{BUSINESS.companyName}</td></tr>
            <tr><th scope="row">대표</th><td>{BUSINESS.ceo}</td></tr>
            <tr><th scope="row">사업자등록번호</th><td>{BUSINESS.bizNumber}</td></tr>
            <tr><th scope="row">통신판매업</th><td>{BUSINESS.mailOrderNumber}</td></tr>
            <tr><th scope="row">공식 주소</th><td>{CANONICAL_ORIGIN}</td></tr>
            <tr><th scope="row">문의</th><td>{BUSINESS.email}, 카카오톡 채널 @천기록</td></tr>
            <tr><th scope="row">공식 계정</th><td><a href="https://www.instagram.com/chungirok/">인스타그램 @chungirok</a>, <a href="https://chungirok-fortune.blogspot.com/">블로그 천기록 운세</a></td></tr>
          </tbody>
        </table>
        <p className="st-body">사주 풀이는 명리학 이론을 바탕으로 한 참고 자료이며 미래를 보장하지 않습니다.</p>
        <a className="lp-cta st-cta" href="/reports">감정서 둘러보기</a>
      </article>
    </SiteShell>
  );
}
