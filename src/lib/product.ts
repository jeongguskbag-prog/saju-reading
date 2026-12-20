// 브랜드와 판매 상품 정보. 가격·문구를 바꿀 때는 여기만 고친다.
import type React from "react";
export const BRAND = {
  name: "천기록",
  hanja: "天機錄",
  tagline: "100년 종합사주",
};

/** 판매를 열지. true여도 토스 키·저장소(Upstash)·AI 키가 모두 있어야 결제창이 열린다. 잠시 판매를 멈추려면 false. */
export const SALES_OPEN = true;

/** 결제 후 감정서 링크를 열 수 있는 기간(일). 메일·안내 문구에도 쓰인다. */
export const REPORT_VALID_DAYS = 30;

import type { ExtraKind } from "./extras/kinds";

/** 사주 감정서(core·full), 작명록(naming), 그리고 추가 상품(궁합·신년 운세·택일·주역 점·자미두수) */
export type CoreProductId = "full" | "core" | "naming";
export type ProductId = CoreProductId | ExtraKind;

export interface Product {
  id: ProductId;
  name: string;
  /** 결제 금액(원). 서버가 이 금액으로 주문을 만들고 승인 때 다시 대조한다. */
  price: number;
  /** 감정서에 담기는 파트. intro는 발간사. */
  parts: ("intro" | "part1" | "part2" | "part3" | "part4" | "part5" | "naming" | ExtraKind)[];
  /** 한 줄 소개. {Y1} {Y2}는 감정 연도. */
  summary: string;
  /** 판매 중인지(false면 "준비 중"으로만 보여 준다) */
  available: boolean;
}

export const PRODUCTS: Record<ProductId, Product> = {
  core: {
    id: "core",
    name: "천기록 핵심 명식록",
    price: 12900,
    parts: ["intro", "part1", "part5"],
    summary: "타고난 본질과 오행 균형, {Y1}~{Y2} 세운과 월별 흐름 집중 분석",
    available: true,
  },
  full: {
    id: "full",
    name: "천기록 종합 감정서",
    price: 19900,
    parts: ["intro", "part1", "part2", "part3", "part4", "part5"],
    summary: "평생 대운의 흐름, 타고난 재물 그릇, 커리어·사업운, 인연운, 맞춤 개운법",
    available: true,
  },
  naming: {
    id: "naming",
    name: "길운 개운 작명록",
    price: 29000,
    parts: ["naming"],
    summary: "사주의 부족한 오행을 보완하는 수리·자원오행 맞춤 작명·개명 추천",
    available: true,
  },
  gunghap: {
    id: "gunghap",
    name: "천기록 연분록(궁합)",
    price: 16900,
    parts: ["gunghap"],
    summary: "두 사람의 명식으로 보는 일간·배우자 자리·오행 보완·대운 동행 궁합 감정서",
    available: true,
  },
  newyear: {
    id: "newyear",
    name: "천기록 신년 운세록",
    price: 9900,
    parts: ["newyear"],
    summary: "한 해의 간지가 내 명식·대운에 들어오는 모습과 삼재, 열두 달 월운과 달마다 할 일",
    available: true,
  },
  taekil: {
    id: "taekil",
    name: "천기록 택일록",
    price: 16900,
    parts: ["taekil"],
    summary: "결혼·이사·개업·계약 등 큰일에 맞는 길일을 내 사주와 날의 간지로 골라 드립니다",
    available: true,
  },
  iching: {
    id: "iching",
    name: "천기록 주역 점",
    price: 3900,
    parts: ["iching"],
    summary: "한 가지 물음에 대해 시초점 방식으로 괘를 얻고 본괘·변효·지괘로 풀어 드립니다",
    available: true,
  },
  love: {
    id: "love",
    name: "천기록 연애운 숏 감정서",
    price: 6900,
    parts: ["love"],
    summary: "배우자성·배우자 자리·도화로 보는 나의 연애 성향, 앞으로 3년 인연이 드는 해와 달, 잘 맞는 상대",
    available: true,
  },
  glance: {
    id: "glance",
    name: "천기록 한 장 운세",
    price: 990,
    parts: ["glance"],
    summary: "다음 해(연초까지는 올해) 세운을 내 명식에 겹쳐 한 해의 흐름, 연애·재물·일 한 줄씩, 좋은 달과 살필 달을 핵심만 정리",
    available: true,
  },
  money: {
    id: "money",
    name: "천기록 재물운 숏 감정서",
    price: 6900,
    parts: ["money"],
    summary: "재성·식상·비겁으로 보는 나의 돈 그릇, 돈이 들어오고 새는 길, 앞으로 3년과 대운에서 재물이 드는 때",
    available: true,
  },
  career: {
    id: "career",
    name: "천기록 커리어 숏 감정서",
    price: 6900,
    parts: ["career"],
    summary: "격국·관성·인성으로 보는 나의 일하는 방식과 잘 맞는 일의 결, 앞으로 3년과 대운에서 일이 풀리는 때",
    available: true,
  },
  ziwei: {
    id: "ziwei",
    name: "천기록 자미두수 명반",
    price: 16900,
    parts: ["ziwei"],
    summary: "열두 궁에 별을 배치한 자미두수 명반으로 보는 타고난 성향과 10년 대한",
    available: true,
  },
};

/** 감정서 쪽수 안내(한국어 화면). 견본 PDF와 SamplePreview의 '실제 감정서는 보통 N쪽' 문구와 같은 값을 쓴다. */
export const PAGE_HINT: Partial<Record<ProductId, string>> = {
  full: "A4 책자 약 55~65쪽",
  core: "A4 책자 약 34~40쪽",
  naming: "A4 책자 약 22~26쪽",
  glance: "A4 약 12~14쪽",
};

/** 화면에 보여 줄 순서(사주 감정서 줄) */
export const PRODUCT_ORDER: CoreProductId[] = ["core", "full", "naming"];
/** 추가 상품 줄 */
export const EXTRA_ORDER: ExtraKind[] = ["glance", "love", "money", "career", "gunghap", "newyear", "taekil", "iching", "ziwei"];
/** 상품 카드·버튼 배경 그림(public 아래). 글자만 있는 카드가 없도록 모든 상품에 하나씩 둔다. */
export const PRODUCT_IMG: Record<ProductId, string> = {
  core: "/story/core-1.jpg",
  full: "/story/full-1.jpg",
  naming: "/story/naming-1.jpg",
  glance: "/topic/today.jpg",
  newyear: "/topic/newyear.jpg",
  love: "/topic/love.jpg",
  money: "/topic/money.jpg",
  career: "/topic/career.jpg",
  gunghap: "/topic/gunghap.jpg",
  taekil: "/topic/taekil.jpg",
  iching: "/topic/iching.jpg",
  ziwei: "/topic/ziwei.jpg",
};
/** 카드에 배경 그림 주소를 넘기는 style(CSS 변수 --plan-img) */
export const planImgStyle = (id: ProductId) => ({ "--plan-img": `url(${PRODUCT_IMG[id]})` }) as React.CSSProperties;

/** 감정서에 실제로 들어가는 항목(실제 감정서 제목과 맞춘다). 주문 전에 무엇을 받는지 보여 주는 데 쓴다. */
export const PRODUCT_INCLUDES: Partial<Record<ProductId, string[]>> = {
  glance: ["한 해의 흐름", "연애·재물·일 한 줄", "열두 달 표", "분기별 전략", "좋은 달·살필 달"],
  newyear: ["한 해의 바탕", "내 명식과 만나는 자리", "삼재 여부", "열두 달의 흐름", "달마다 할 일", "한 해의 개운"],
  love: ["연애운 한눈에", "배우자성·배우자 자리", "도화", "앞으로 3년 인연의 때", "잘 맞는 상대"],
  money: ["나의 돈 그릇", "들어오고 새는 길", "앞으로 3년", "대운의 재물 시기"],
  career: ["일하는 방식", "잘 맞는 일의 결", "앞으로 3년", "대운의 일 시기"],
  gunghap: ["두 사람의 명식", "두 사람의 인연", "관계의 근거", "함께 걷는 대운"],
  taekil: ["기간 전체 일진표", "추천일 선정", "내 사주와의 합충", "택일 기준"],
  iching: ["물음", "점사 원문", "본괘·변효·지괘 풀이"],
  ziwei: ["열두 궁 명반", "궁마다 풀이", "10년 대한"],
};

export const DEFAULT_PRODUCT: ProductId = "full";
export const sellableProducts = () => [...PRODUCT_ORDER, ...EXTRA_ORDER].map((id) => PRODUCTS[id]).filter((p) => p.available);
/** 사주 감정서 줄만(앱·외국어 화면처럼 추가 상품을 아직 열지 않은 곳) */
export const sellableCoreProducts = () => PRODUCT_ORDER.map((id) => PRODUCTS[id]).filter((p) => p.available);

export const withProductYears = (text: string, years: [number, number]) =>
  text.replace(/\{Y1\}/g, String(years[0])).replace(/\{Y2\}/g, String(years[1]));

/** 추가 입력 없이 바로 살 수 있는 상품은 한 화면 주문(/daangn)으로, 나머지는 사주 입력 화면으로 보낸다. */
export const QUICK_ORDER_IDS: readonly string[] = ["glance", "newyear", "money", "love", "career", "core", "full", "gunghap", "taekil", "iching", "ziwei", "naming"];
export const orderHref = (id: string) => (QUICK_ORDER_IDS.includes(id) ? `/daangn?p=${id}` : `/?p=${id}#saju-form`);

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/**
 * 사업자 정보(전자상거래법상 화면 하단 표시 의무). 빈 값은 화면에 "등록 예정"으로 나온다.
 * 사업자등록·통신판매업 신고 후 채운다.
 */
export const BUSINESS = {
  companyName: "천기록", // 상호 (간이과세자, 2026-11-02 등록)
  ceo: "박정구", // 대표자
  bizNumber: "626-09-03267", // 사업자등록번호
  mailOrderNumber: "제2026-충남천안-2462호", // 통신판매업 신고번호
  address: "충청남도 천안시 서북구 성정15길 8-3, 206호(성정동)", // 사업장 주소
  phone: "070-8027-2349", // 고객센터 전화(070 인터넷전화, 아톡 앱). 통신판매업 신고증 전화번호도 2026-12-15 이 번호로 변경 완료
  email: "help@chungirok.com", // 고객센터 이메일(기타 문의). ImprovMX로 운영자 Gmail에 전달된다.
  privacyOfficer: "박정구", // 개인정보 보호책임자(이름)
};

export const orPending = (v: string) => v || "등록 예정";

/**
 * 카카오톡 채널 1:1 상담. 카카오톡 채널 관리자센터에서 채널을 만들고 '1:1 채팅'을 켠 뒤,
 * 채널 주소(예: https://pf.kakao.com/_AbCdE)를 여기 넣거나 Vercel 환경변수 NEXT_PUBLIC_KAKAO_CHANNEL_URL에 넣는다.
 * 비어 있으면 카톡 상담 버튼은 숨기고 이메일만 보여 준다.
 */
export const SUPPORT = {
  kakaoChannelUrl: "https://pf.kakao.com/_axalmX", // 천기록 채널(검색용 아이디 @천기록)
};

/** 카톡 1:1 채팅으로 바로 열리는 주소. 채널 주소 뒤에 /chat을 붙인다. */
export function kakaoChatUrl(): string | null {
  // Vercel 환경변수 NEXT_PUBLIC_KAKAO_CHANNEL_URL이 있으면 그 값을 쓴다(코드 수정 없이 설정 가능, 바꾸면 다시 배포).
  const fromEnv = typeof process !== "undefined" ? process.env.NEXT_PUBLIC_KAKAO_CHANNEL_URL : undefined;
  const u = (fromEnv || SUPPORT.kakaoChannelUrl).trim().replace(/\/+$/, "");
  if (!u) return null;
  return u.endsWith("/chat") ? u : `${u}/chat`;
}

/** 카카오톡 채널 친구 추가 주소(채널 주소 뒤에 /friend) */
export function kakaoFriendUrl(): string | null {
  const chat = kakaoChatUrl();
  return chat ? chat.replace(/\/chat$/, "/friend") : null;
}

/** 약관·방침 시행일 */
export const POLICY_EFFECTIVE_DATE = "2026년 10월 24일";
