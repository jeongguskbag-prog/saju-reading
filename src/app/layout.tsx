import CouponKeeper from "@/components/CouponKeeper";
import type { Metadata, Viewport } from "next";
import { BRAND, BUSINESS, SUPPORT } from "@/lib/product";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import FontLinks from "@/components/FontLinks";
import { headers } from "next/headers";
import { SITES, type SiteLocale } from "@/lib/site-copy";

import { CANONICAL_ORIGIN } from "@/lib/canonical";

// 공유 미리보기 이미지와 대표 주소(canonical)의 기준 주소. 검색엔진에 한 주소(www)만 알리도록 고정한다.
const siteUrl = CANONICAL_ORIGIN;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${BRAND.name} — 무료 사주 풀이·100년 종합 사주 감정서`,
  description:
    "생년월일시만 넣으면 절기를 분 단위로 맞춘 만세력으로 사주팔자를 세워 내 사주 유형과 오행·대운을 무료로 보여 드립니다. 궁합, 2027 신년 운세, 택일, 자미두수, 작명까지 명리 계산값을 근거로 쓴 1:1 감정서.",
  keywords: ["사주", "무료 사주", "사주 풀이", "만세력", "궁합", "신년 운세", "2027 운세", "택일", "자미두수", "작명", "오늘의 운세", "대운"],
  openGraph: { siteName: BRAND.name, locale: "ko_KR", type: "website" },
  // 네이버 서치어드바이저·구글 서치콘솔 소유 확인(Vercel 설정값으로 넣는다)
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    // 네이버 서치어드바이저 소유확인 코드(공개되어도 되는 값). Vercel 값이 있으면 그것을 우선한다.
    // 예전에 Vercel에 넣어 둔 값과 2026-12-21에 받은 값(chungirok.com용, www.chungirok.com용)을 함께 내보낸다(둘 다 확인되게).
    // "msvalidate.01"은 빙 웹마스터 도구 소유확인 코드(2027-01-02, 확인 뒤에도 지우지 않음)
    other: { "msvalidate.01": "9B72A907BBB846273D83376EC3600205", "naver-site-verification": [...new Set([process.env.NAVER_SITE_VERIFICATION, "0b921d87ad6f7463743c509c2ec71678d0a8d663", "ad1e65ad4baa42bf3d9a4beef19376624cc2a878"].filter((v): v is string => !!v))] },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#24324f",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // 대만(/zh-tw)·홍콩(/zh-hk) 주소는 proxy.ts가 사이트 언어를 알려 준다. 그 밖에는 한국어.
  const requested = (await headers()).get("x-site-locale") as SiteLocale | null;
  const lang = SITES[requested && requested in SITES ? requested : "ko"].htmlLang;
  return (
    <html lang={lang}>
      <head>
        <FontLinks />
      </head>
      <body>
        {/* 인쇄(PDF) 때는 이 상자 밖의 요소(휴대폰 앱·확장 프로그램이 끼워 넣은 버튼 등)를 모두 숨긴다. */}
        {/* 검색엔진·AI 검색이 사이트가 무엇인지 바로 알 수 있게 하는 구조화 데이터 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${siteUrl}/#org`,
                  name: BUSINESS.companyName,
                  alternateName: ["천기록 chungirok.com", "천기록 100년 종합사주"],
                  description: `chungirok.com 은 ${BUSINESS.ceo} 대표가 운영하는 사주 감정서 사이트입니다. 이름이 비슷한 다른 주소의 서비스와는 운영자가 다른 별개의 서비스입니다.`,
                  founder: { "@type": "Person", name: BUSINESS.ceo },
                  url: siteUrl,
                  logo: `${siteUrl}/icon.png`,
                  contactPoint: { "@type": "ContactPoint", telephone: "+82-70-8027-2349", email: BUSINESS.email, contactType: "customer support", availableLanguage: "ko" },
                  // 운영자가 직접 운영하는 공식 계정(이름이 비슷한 다른 사이트와 구분되게)
                  sameAs: [SUPPORT.kakaoChannelUrl, "https://www.instagram.com/chungirok", "https://chungirok-fortune.blogspot.com"],
                },
                { "@type": "WebSite", "@id": `${siteUrl}/#site`, url: siteUrl, name: "천기록", alternateName: "천기록 chungirok.com", inLanguage: "ko-KR", publisher: { "@id": `${siteUrl}/#org` } },
              ],
            }),
          }}
        />
        <CouponKeeper />
        <div id="app-root">{children}</div>
        <Analytics />
      </body>
    </html>
  );
}
