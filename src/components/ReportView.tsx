import { lifeLabel } from "@/lib/life";
import { CONCERN_LABEL } from "@/lib/concern";
import { Fragment, type ReactNode } from "react";
import type { SajuChart } from "@/lib/saju/calc";
import { chaptersFor, CHAPTER_KEYS, withYears, type Chapter, type ChapterKey, type Intro, type PartKey, type ReportPartKey, type PartResult } from "@/lib/report-shared";
import { AnalysisCard, DaeunCard, ElementCard, LuckyCard, PillarsCard, YearFlowCard } from "./ChartView";
import GradeCard from "./GradeCard";
import BrandSeal, { Glyph } from "./BrandSeal";
import { BRAND } from "@/lib/product";
import MethodBox from "./MethodBox";
import { useLocale, useT } from "./LocaleProvider";
import type { Messages } from "@/lib/messages";

export type PartState = { status: "loading" } | { status: "done"; result: PartResult } | { status: "error"; message: string };
export type PartStates = Partial<Record<ReportPartKey, PartState>>;

interface Props {
  chart: SajuChart;
  aiEnabled: boolean;
  parts: PartStates;
  onRetry: (part: PartKey) => void;
  /** 등급 카드 바로 아래에 넣을 내용(무료 결과의 구매 상자, 리포트의 링크 안내 등) */
  afterGrade?: ReactNode;
  /** 감정서에 담을 파트(상품별). 없으면 다섯 파트 모두 */
  include?: readonly ChapterKey[];
  /** 표지에 적을 감정서 이름 */
  title?: string;
}

const clientName = (chart: SajuChart, t: Messages) => chart.input.name?.trim() || t.client;
export const watermark = (chart: SajuChart, t: Messages) => t.watermark(clientName(chart, t));
/** CSS content 문자열로 안전하게 감싼다(따옴표·역슬래시·꺾쇠 이스케이프). */
export const cssString = (text: string) => `"${text.replace(/[\\"<>]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}"`;

function introOf(parts: PartStates): Intro | null {
  const s = parts.intro;
  return s?.status === "done" && s.result.part === "intro" ? s.result.intro : null;
}

function chapterOf(parts: PartStates, key: ChapterKey): Chapter | null {
  const s = parts[key];
  return s?.status === "done" && s.result.part === key ? s.result.chapter : null;
}

const ISSUE_DATE = (d: Date, t: Messages) => {
  const k = new Date(d.getTime() + 9 * 3_600_000); // 한국 시간
  return t.issueDate(k.getUTCFullYear(), String(k.getUTCMonth() + 1).padStart(2, "0"), String(k.getUTCDate()).padStart(2, "0"));
};

/** 생년월일 줄: "1989년 05월 14일 (양력) 巳時" */
function coverBirth(chart: SajuChart, t: Messages) {
  const { input } = chart;
  const [y, m, d] = chart.solarDate.split("-");
  const date = input.calendar === "lunar" ? t.coverLunar(chart.lunarDate, y, m, d) : t.coverSolar(y, m, d);
  const hour = chart.pillars.hour ? `${chart.pillars.hour.branch}${t.hourChar}` : t.coverHourUnknown;
  return `${date} ${hour}`;
}

/** PDF 표지(한 쪽 전체). 쪽빛 고서 표지에 이중 테두리, 天機錄 제목, 의뢰인 명식 카드, 낙관 직인. */
/** 감정서 첫머리 "한눈에 보기"(한국어만). 만세력 계산값과 발간사의 핵심어만 쓰므로 AI 글을 더 만들지 않는다. */
function GlanceCard({ chart, intro }: { chart: SajuChart; intro: Intro }) {
  const a = chart.analysis;
  const rows = a.reportYears.map((year) => {
    const ms = a.monthly.filter((m) => m.year === year);
    const pick = (mark: "좋음" | "주의") => ms.filter((m) => m.mark === mark).map((m) => `${Number(m.startDate.slice(5, 7))}월`);
    return { year, good: pick("좋음"), care: pick("주의") };
  });
  const chips = (xs: string[], cls: string) =>
    xs.length ? (
      <span className="gl-chips">
        {xs.map((m) => (
          <b key={m} className={`gl-chip ${cls}`}>{m}</b>
        ))}
      </span>
    ) : (
      <span className="gl-none">뚜렷한 달 없음</span>
    );
  return (
    <section className="card glance-card">
      <h2>한눈에 보기</h2>
      {chart.input.concern && <p className="glance-concern">가장 궁금하신 것 · <b>{CONCERN_LABEL[chart.input.concern]}</b></p>}
      <p className="glance-keys">{intro.coverKeywords.slice(0, 3).join(" · ")}</p>
      {rows.map((r) => (
        <div key={r.year} className="gl-year">
          <div className="gl-yl">{r.year}년</div>
          <div className="gl-box gl-good">
            <span className="gl-title">● 좋은 흐름의 달</span>
            {chips(r.good, "gl-g")}
          </div>
          <div className="gl-box gl-care">
            <span className="gl-title">▲ 살펴볼 달</span>
            {chips(r.care, "gl-c")}
          </div>
        </div>
      ))}
      <p className="muted" style={{ margin: "8px 0 0" }}>달은 절기(절입일) 기준이며, 자세한 달별 풀이는 뒤쪽 월별 흐름표에 있습니다.</p>
    </section>
  );
}

export function Cover({
  chart,
  intro,
  title,
  years,
  tagline,
  extra,
}: {
  chart: SajuChart;
  intro: Intro | null;
  title?: string;
  /** 표지 연도 줄(기본: 감정 두 해). null이면 숨긴다. */
  years?: string | null;
  /** 표지 소개 두 줄(기본: 100년 종합사주) */
  tagline?: [string, string];
  /** 이름 카드 아래 덧붙일 줄(궁합의 상대 등) */
  extra?: ReactNode;
}) {
  const t = useT();
  const [y1, y2] = chart.analysis.reportYears;
  const order = [chart.pillars.hour, chart.pillars.day, chart.pillars.month, chart.pillars.year];
  return (
    <section className="cover print-only">
      <div className="cover-frame" aria-hidden />
      <div className="cover-top">
        <p className="cover-eyebrow">{t.coverEyebrow}</p>
        <svg className="cover-emblem" viewBox="0 0 100 100" aria-hidden>
          <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <g fill="currentColor">
            <Glyph ch="天" x={27} y={27} w={46} h={46} />
          </g>
        </svg>
      </div>

      <div className="cover-mid">
        <p className="cover-sub">{title ?? t.coverSub}</p>
        <svg className="cover-hanja" viewBox="0 0 3300 1000" role="img" aria-label={BRAND.hanja}>
          <g fill="currentColor">
            <Glyph ch="天" x={0} y={0} w={1000} h={1000} />
            <Glyph ch="機" x={1150} y={0} w={1000} h={1000} />
            <Glyph ch="錄" x={2300} y={0} w={1000} h={1000} />
          </g>
        </svg>
        <p className="cover-tagline">
          {(tagline ?? t.coverTagline)[0]}
          <br />
          {(tagline ?? t.coverTagline)[1]}
        </p>
        {years !== null && <p className="cover-years">{years ?? `${y1} – ${y2}`}</p>}
      </div>

      <div className="cover-card">
        <p className="cover-name">
          {t.coverName(clientName(chart, t))} <span>{chart.input.gender === "male" ? "乾命" : "坤命"}</span>
        </p>
        <div className="cover-pillars" role="group" aria-label={t.coverPillarsAria}>
          {order.map((p, i) => (
            <div key={i} className={i === 1 ? "day" : undefined}>
              <small>{t.coverPillarLabels[i]}</small>
              <span>{p ? `${p.stem}${p.branch}` : "□□"}</span>
            </div>
          ))}
        </div>
        {extra}
        {intro && <p className="cover-keywords">{intro.coverKeywords.slice(0, 3).join(" · ")}</p>}
        <p className="cover-meta">
          {t.coverBirth} {coverBirth(chart, t)}
          <br />
          {lifeLabel(chart.input.life) && (
            <>
              결혼·자녀 {lifeLabel(chart.input.life)}
              <br />
            </>
          )}
          {t.coverIssued(ISSUE_DATE(new Date(), t))}
        </p>
      </div>

      <div className="cover-foot">
        <p>
          {t.coverOffice}
          <br />
          {t.coverConfidential} · Strictly Confidential &amp; Personal
        </p>
        <BrandSeal size={84} title={t.sealTitle} />
      </div>
    </section>
  );
}

/** 감정서 맨 뒤 한 쪽: 천기록 로고와 맺음말(인쇄 전용). 모든 감정서가 같이 쓴다. */
export function BackCover() {
  const t = useT();
  return (
    <section className="backcover print-only">
      <div className="cover-frame" aria-hidden />
      <div className="backcover-body">
        <svg className="cover-emblem" viewBox="0 0 100 100" aria-hidden>
          <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <g fill="currentColor">
            <Glyph ch="天" x={27} y={27} w={46} h={46} />
          </g>
        </svg>
        <svg className="cover-hanja" viewBox="0 0 3300 1000" role="img" aria-label={BRAND.hanja}>
          <g fill="currentColor">
            <Glyph ch="天" x={0} y={0} w={1000} h={1000} />
            <Glyph ch="機" x={1150} y={0} w={1000} h={1000} />
            <Glyph ch="錄" x={2300} y={0} w={1000} h={1000} />
          </g>
        </svg>
        <p className="backcover-line">하늘의 기틀을 적어 두는 기록</p>
        <p className="backcover-thanks">끝까지 읽어 주셔서 감사합니다.<br />이 감정서가 앞으로의 걸음에 작은 길잡이가 되기를 바랍니다.</p>
        <BrandSeal size={96} title={t.sealTitle} />
        <p className="backcover-site">chungirok.com</p>
        <p className="backcover-small">{t.coverOffice}<br />{t.coverConfidential}</p>
      </div>
    </section>
  );
}

function Toc({ chart, keys }: { chart: SajuChart; keys: readonly ChapterKey[] }) {
  const t = useT();
  const CHAPTERS = chaptersFor(useLocale());
  const years = chart.analysis.reportYears;
  return (
    <section className="toc print-only">
      <h2>{t.toc}</h2>
      <ol>
        <li><span>{t.preface}</span></li>
        {keys.map((k) => (
          <li key={k}>
            <span>{CHAPTERS[k].label}. {withYears(CHAPTERS[k].title, years)}</span>
            <small>{CHAPTERS[k].sections.map((s) => withYears(s, years)).join(" · ")}</small>
          </li>
        ))}
        <li><span>{t.methodToc}</span></li>
      </ol>
    </section>
  );
}

export function Pending({ state, onRetry, label }: { state: PartState | undefined; onRetry: () => void; label: string }) {
  const t = useT();
  if (!state || state.status === "loading") {
    return (
      <div className="card loading no-print" aria-live="polite">
        <span className="spinner" aria-hidden /> {t.writing(label)}
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div className="card no-print">
        <p className="error" role="alert">{label}: {state.message}</p>
        <button type="button" className="btn-secondary" onClick={onRetry}>{t.retryPart}</button>
      </div>
    );
  }
  return null;
}

/**
 * 한국어 풀이 문장 속 한자를 <span class="hz">로 감싼다. 휴대폰 기본 글꼴로 PDF를 만들면 한자가 다른 글꼴로 바뀌며
 * 일부 PDF 뷰어에서 빠져 보이는 일이 있어, 한자만 웹 글꼴(Noto Serif KR)로 고정한다. 영어 화면도 같다. 중국어 화면은 그대로 둔다.
 */
function useHanja() {
  const locale = useLocale();
  return (text: string): ReactNode =>
    locale !== "ko" && locale !== "en"
      ? text
      : text.split(/([\u3400-\u9FFF\uF900-\uFAFF]+)/).map((part, i) => (i % 2 ? <span key={i} className="hz">{part}</span> : part));
}

/** 한 문단의 첫 문장과 나머지로 나눈다. 첫 문장이 너무 짧거나 길면 나누지 않는다. */
export function splitLead(p: string): { first: string; rest: string } | null {
  const m = p.match(/^(.{14,110}?[.!?])\s+(\S[\s\S]*)$/);
  if (!m) return null;
  return { first: m[1], rest: m[2] };
}

function ChapterText({ chapter }: { chapter: Chapter }) {
  const t = useT();
  const hz = useHanja();
  const locale = useLocale();
  return (
    <section className="card chapter">
      {chapter.sections.map((s, i) => (
        <article key={i} className="section">
          <h3>{hz(s.heading)}</h3>
          {s.paragraphs.map((p, j) => {
            // 각 항목의 첫 문장은 큰 인용 카드로 보여 준다(그림처럼 눈에 먼저 들어오는 요약 한 줄).
            const lead = j === 0 && locale === "ko" ? splitLead(p) : null;
            return lead ? (
              <Fragment key={j}>
                <blockquote className="lead-quote">{hz(lead.first)}</blockquote>
                {lead.rest && <p>{hz(lead.rest)}</p>}
              </Fragment>
            ) : (
              <p key={j}>{hz(p)}</p>
            );
          })}
        </article>
      ))}
      {chapter.actionPlan.length > 0 && (
        <div className="action-plan">
          <h4>{t.actionPlan}</h4>
          <ul>
            {chapter.actionPlan.map((item, i) => (
              <li key={i}>{hz(item)}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default function ReportView({ chart, aiEnabled, parts, onRetry, afterGrade, include = CHAPTER_KEYS, title }: Props) {
  const t = useT();
  const locale = useLocale();
  const CHAPTERS = chaptersFor(locale);
  const years = chart.analysis.reportYears;
  const intro = introOf(parts);
  const hz = useHanja();
  const visuals: Partial<Record<ChapterKey, ReactNode>> = {
    part1: (
      <>
        <PillarsCard chart={chart} />
        <ElementCard chart={chart} />
        <AnalysisCard chart={chart} />
      </>
    ),
    part4: <DaeunCard chart={chart} />,
    part5: (
      <>
        <YearFlowCard chart={chart} />
        <LuckyCard chart={chart} />
      </>
    ),
  };

  return (
    <div className="report">
      <Cover chart={chart} intro={intro} title={title} />

      <GradeCard chart={chart} />
      {afterGrade}

      {aiEnabled && (
        <section className="card preface">
          <h2>{t.preface}</h2>
          {locale === "ko" && chart.input.concern && <p className="preface-concern">가장 궁금하신 것 · <b>{CONCERN_LABEL[chart.input.concern]}</b></p>}
          {intro ? (
            <>
              <p className="summary">{hz(intro.summary)}</p>
              {intro.preface.map((p, i) => (
                <p key={i}>{hz(p)}</p>
              ))}
            </>
          ) : (
            <Pending state={parts.intro} onRetry={() => onRetry("intro")} label={t.preface} />
          )}
        </section>
      )}

      {aiEnabled && intro && locale === "ko" && <GlanceCard chart={chart} intro={intro} />}

      <Toc chart={chart} keys={include} />

      {!aiEnabled && !afterGrade && (
        <section className="card no-print">
          <h2>{t.partsTitle}</h2>
          <p className="muted">{t.noAi}</p>
        </section>
      )}

      {include.map((key) => {
        const meta = CHAPTERS[key];
        const chapter = chapterOf(parts, key);
        if (!aiEnabled && !visuals[key]) return null;
        return (
          <section key={key} className="part">
            <header className="part-head">
              <span>{meta.label}</span>
              <h2>{withYears(meta.title, years)}</h2>
              <p>{meta.lead}</p>
              {key === "part3" && aiEnabled && lifeLabel(chart.input.life) && (
                <p className="part-life">의뢰인께서 알려 주신 상황({lifeLabel(chart.input.life)})에 맞춰 관계 풀이를 썼습니다.</p>
              )}
            </header>
            {visuals[key]}
            {aiEnabled && (chapter ? <ChapterText chapter={chapter} /> : <Pending state={parts[key]} onRetry={() => onRetry(key)} label={meta.label} />)}
          </section>
        );
      })}

      <MethodBox chart={chart} hasReading={aiEnabled && include.some((k) => chapterOf(parts, k))} />
      <div className="print-footer print-only">{watermark(chart, t)}</div>
      {/* PDF 각 쪽 하단의 워터마크와 쪽 번호(표지 제외). 이름이 들어가므로 여기서 만든다. */}
      <style>{`@media print {
  @page { @bottom-center { content: ${cssString(watermark(chart, t))}; font-size: 8.5pt; color: #9a978d; }
          @bottom-right { content: counter(page); font-size: 8.5pt; color: #9a978d; } }
  @page :first { @bottom-center { content: none; } @bottom-right { content: none; } }
}`}</style>
    </div>
  );
}
