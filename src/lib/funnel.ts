// 방문·결제 흐름 측정(서버 전용). 개인정보 없이 날짜별 단계 수만 센다.
// 화면 단계(visit·chart·choose)는 방문자 임의 번호로 하루 한 번만 세고, 주문·결제는 서버에서 센다.
import { getStore } from "./store";

export const FUNNEL_STEPS = ["visit", "chart", "choose", "checkout", "paid"] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];
export const CLIENT_STEPS: FunnelStep[] = ["visit", "chart", "choose"];
export const FUNNEL_LABEL: Record<FunnelStep, string> = {
  visit: "첫 화면 방문",
  chart: "무료 사주 보기",
  choose: "감정서 고르기 화면",
  checkout: "결제창 열기(주문)",
  paid: "결제 완료",
};

const KEEP = 60 * 60 * 24 * 120; // 120일
export const kstDay = (now = new Date()) => new Date(now.getTime() + 9 * 3_600_000).toISOString().slice(0, 10);

/** 손님이 어디서 왔는지 꼬리표(?src=danggeun 등). 영문 소문자·숫자·_- 24자까지만 받는다. */
export function normalizeSrc(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const s = raw.trim().toLowerCase();
  return /^[a-z0-9_-]{1,24}$/.test(s) ? s : undefined;
}

/** 한 단계를 센다. visitor가 있으면 같은 날 같은 사람은 한 번만. src(유입 꼬리표)가 있으면 꼬리표별로도 센다. 실패해도 조용히 넘어간다. */
export async function trackStep(step: FunnelStep, visitor?: string, now = new Date(), src?: string): Promise<void> {
  const store = getStore();
  if (!store) return;
  const day = kstDay(now);
  try {
    if (visitor) {
      if (!/^[A-Za-z0-9_-]{8,40}$/.test(visitor)) return;
      if (!(await store.setIfAbsent(`funnel-seen:${day}:${step}:${visitor}`, 1, 60 * 60 * 48))) return;
    }
    await store.incr(`funnel:${day}:${step}`, KEEP);
    const tag = normalizeSrc(src);
    if (tag) {
      if (await store.setIfAbsent(`funnel-src-seen:${day}:${tag}`, 1, KEEP)) await store.listPush(`funnel-srcs:${day}`, tag);
      await store.incr(`funnel-src:${day}:${tag}:${step}`, KEEP);
    }
  } catch {
    // 측정 실패는 손님 흐름을 막지 않는다.
  }
}

export interface FunnelDay {
  day: string;
  counts: Record<FunnelStep, number>;
}

/** 최근 며칠의 단계별 수(최근 날짜가 앞) */
export async function funnelDays(days = 14, now = new Date()): Promise<FunnelDay[]> {
  const store = getStore();
  if (!store) return [];
  const daysList = Array.from({ length: days }, (_, i) => kstDay(new Date(now.getTime() - i * 86_400_000)));
  const out: FunnelDay[] = await Promise.all(
    daysList.map(async (day) => {
      const values = await Promise.all(FUNNEL_STEPS.map((step) => store.get<number | string>(`funnel:${day}:${step}`).catch(() => 0)));
      const counts = Object.fromEntries(FUNNEL_STEPS.map((step, i) => [step, Number(values[i] ?? 0) || 0])) as Record<FunnelStep, number>;
      return { day, counts };
    }),
  );
  return out;
}

export interface SourceRow {
  src: string;
  counts: Record<FunnelStep, number>;
}

/** 최근 며칠 동안 유입 꼬리표별 단계 수 합계(결제 많은 순) */
export async function funnelBySource(days = 30, now = new Date()): Promise<SourceRow[]> {
  const store = getStore();
  if (!store) return [];
  const daysList = Array.from({ length: days }, (_, i) => kstDay(new Date(now.getTime() - i * 86_400_000)));
  const totals = new Map<string, Record<FunnelStep, number>>();
  for (const day of daysList) {
    const srcs = [...new Set(await store.listRange(`funnel-srcs:${day}`, 0, 99).catch(() => [] as string[]))];
    for (const src of srcs) {
      const vals = await Promise.all(FUNNEL_STEPS.map((step) => store.get<number | string>(`funnel-src:${day}:${src}:${step}`).catch(() => 0)));
      const row = totals.get(src) ?? (Object.fromEntries(FUNNEL_STEPS.map((s) => [s, 0])) as Record<FunnelStep, number>);
      FUNNEL_STEPS.forEach((step, i) => (row[step] += Number(vals[i] ?? 0) || 0));
      totals.set(src, row);
    }
  }
  return [...totals.entries()].map(([src, counts]) => ({ src, counts })).sort((a, b) => b.counts.paid - a.counts.paid || b.counts.visit - a.counts.visit);
}

// 한 화면 주문(/daangn) 안에서 어디까지 하다 나가는지 보는 단계(2026-12-17). 같은 사람은 하루 한 번만 센다.
export const QO_STEPS = ["qo_start", "qo_birth", "qo_phone", "qo_agree", "qo_click", "qo_error"] as const;
export type QoStep = (typeof QO_STEPS)[number];
export const QO_LABEL: Record<QoStep, string> = {
  qo_start: "칸에 손댐(입력 시작)",
  qo_birth: "생년월일 입력",
  qo_phone: "휴대폰 번호 입력",
  qo_agree: "동의 체크",
  qo_click: "결제 버튼 누름",
  qo_error: "오류 안내가 뜸",
};
const QO_ERR_LIST = "qo-errors";

export async function trackQo(step: QoStep, visitor: string, now = new Date(), message?: string): Promise<void> {
  const store = getStore();
  if (!store || !/^[A-Za-z0-9_-]{8,40}$/.test(visitor)) return;
  const day = kstDay(now);
  try {
    if (step === "qo_error" && message) {
      await store.listPush(QO_ERR_LIST, `${day} ${message.replace(/\s+/g, " ").slice(0, 60)}`);
    }
    if (!(await store.setIfAbsent(`qo-seen:${day}:${step}:${visitor}`, 1, 60 * 60 * 48))) return;
    await store.incr(`qo:${day}:${step}`, KEEP);
  } catch {
    // 측정 실패는 손님 흐름을 막지 않는다.
  }
}

export async function qoDays(days = 14, now = new Date()): Promise<{ day: string; counts: Record<QoStep, number> }[]> {
  const store = getStore();
  if (!store) return [];
  return Promise.all(
    Array.from({ length: days }, (_, i) => kstDay(new Date(now.getTime() - i * 86_400_000))).map(async (day) => {
      const vals = await Promise.all(QO_STEPS.map((st) => store.get<number | string>(`qo:${day}:${st}`).catch(() => 0)));
      return { day, counts: Object.fromEntries(QO_STEPS.map((st, i) => [st, Number(vals[i] ?? 0) || 0])) as Record<QoStep, number> };
    }),
  );
}

export async function qoRecentErrors(limit = 20): Promise<string[]> {
  return (await getStore()?.listRange(QO_ERR_LIST, 0, limit - 1).catch(() => [] as string[])) ?? [];
}
