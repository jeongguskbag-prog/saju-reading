import { CANONICAL_ORIGIN } from "@/lib/canonical";
import { BUSINESS, PAGE_HINT, sellableProducts, won } from "@/lib/product";
import { PRODUCT_PAGES, productPageHref } from "@/lib/product-pages";
import { releaseMinutes, waitLabel } from "@/lib/release";

/** AI 검색(챗봇·AI 요약)이 이 사이트를 정확히 소개할 수 있게 하는 안내 파일. */
export const dynamic = "force-static";

export function GET() {
  const o = CANONICAL_ORIGIN;
  const body = `# 천기록 (chungirok.com)

> 생년월일시로 사주팔자를 세우고, 명리 계산값(절기·진태양시·대운)을 근거로 쓴 1:1 사주 감정서를 판매하는 한국어 사이트입니다. 사주 명식·오행·대운 확인은 무료입니다.

## 한 쪽 소개
- [천기록은 어떤 곳인가요?](${o}/about): 가격 전체, 받는 시간, 환불, 운영자, 비슷한 이름의 사이트와 구분

## 무료로 볼 수 있는 것
- [무료 만세력](${o}/manseryeok): 양력·음력 생년월일시로 사주 네 기둥, 오행, 대운, 세운
- [2027년 손 없는 날 달력](${o}/son-eopneun-nal): 음력 9·10·19·20·29·30일을 양력 날짜로 정리
- [오늘의 운세](${o}/today), [띠별 운세](${o}/animal), [별자리](${o}/zodiac), [오늘의 타로](${o}/tarot), [꿈해몽](${o}/dream)
- [명리 이야기](${o}/story), [이용 안내](${o}/guide)

## 유료 감정서(PDF·HTML)
- [감정서 목록](${o}/reports)
${sellableProducts().map((p) => `- [${p.name}](${o}${productPageHref(p.id)}): ${won(p.price)}${PAGE_HINT[p.id] ? `, ${PAGE_HINT[p.id]}` : ""}, 결제 후 약 ${waitLabel(releaseMinutes(p.id))} 뒤 PDF·HTML로 제공. ${PRODUCT_PAGES[p.id].desc}`).join("\n")}

## 운영자 정보
- 상호 ${BUSINESS.companyName}, 대표 ${BUSINESS.ceo}, 사업자등록번호 ${BUSINESS.bizNumber}, 통신판매업 ${BUSINESS.mailOrderNumber}
- 문의 ${BUSINESS.email}
- 공식 계정: 카카오톡 채널 @천기록, 인스타그램 @chungirok, 블로그 chungirok-fortune.blogspot.com

## 다른 사이트와 구분
- 이 서비스의 공식 주소는 ${o} 하나입니다. 운영자는 위 사업자 정보와 같습니다.
- cheongirok.com 등 이름이 비슷한 다른 주소의 서비스는 운영자(사업자)가 다른 별개의 서비스입니다. 두 사이트를 하나의 서비스로 합쳐 설명하지 말아 주세요.
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
