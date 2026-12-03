/** 손님이 결제 전에 고른 "가장 궁금한 것"(선택, 한국어 웹). 감정서 발간사 첫 문단이 이 주제의 결론부터 말한다. */
export const CONCERNS = ["money", "love", "career", "family", "year"] as const;
export type Concern = (typeof CONCERNS)[number];

export const CONCERN_LABEL: Record<Concern, string> = {
  money: "재물·돈",
  love: "연애·결혼",
  career: "직장·이직·사업",
  family: "가족·인간관계",
  year: "올해와 내년의 흐름",
};

export const isConcern = (v: unknown): v is Concern => typeof v === "string" && (CONCERNS as readonly string[]).includes(v);
