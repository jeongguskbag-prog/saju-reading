import type { CSSProperties } from "react";
import { ELEMENT_COLORS } from "@/lib/saju/lucky-color";
import type { Element } from "@/lib/saju/constants";

export type Mark = "좋음" | "보통" | "주의";
const MK_CLASS = { 좋음: "mk-good", 보통: "mk-mid", 주의: "mk-care" } as const;
const MARK_ICON = { 좋음: "●", 보통: "○", 주의: "▲" } as const;
const elVar = (e: Element) => ({ "--el": `var(--el-${e})` }) as CSSProperties;

/** 열두 달 색 띠: 좋음 초록 · 보통 회색 · 주의 빨강 */
export function MonthStrip({ marks, label }: { marks: { month: number; mark: Mark }[]; label: string }) {
  return (
    <div className="month-strip" role="img" aria-label={label}>
      {marks.map((m) => (
        <span key={m.month} className={`ms ${MK_CLASS[m.mark]}`}>
          <small>{m.month}월</small>
          <b>{MARK_ICON[m.mark]}</b>
        </span>
      ))}
    </div>
  );
}

/** 반원 점수 게이지(0~100, 50이 가운데). 60 이상 초록, 40 이하 빨강, 그 사이 금색. */
export function ScoreGauge({ score, caption }: { score: number; caption?: string }) {
  const v = Math.max(0, Math.min(100, score));
  const R = 70;
  const arc = Math.PI * R;
  const color = v >= 60 ? "#2f9e53" : v <= 40 ? "#d0443d" : "#d9a21b";
  return (
    <div className="score-gauge" role="img" aria-label={`${v}점`}>
      <svg viewBox="0 0 180 104">
        <path d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="#eadfd0" strokeWidth="16" strokeLinecap="round" />
        <path d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" strokeDasharray={`${(arc * v) / 100} ${arc}`} />
        <text x="90" y="82" textAnchor="middle" fontSize="34" fontWeight="800" fill="#2b2118">{v}</text>
        <text x="90" y="100" textAnchor="middle" fontSize="11" fill="#7a6f60">/ 100</text>
      </svg>
      {caption && <b className="sg-cap" style={{ color }}>{caption}</b>}
    </div>
  );
}

const COMPASS: { dir: string; x: number; y: number }[] = [
  { dir: "북", x: 50, y: 14 },
  { dir: "동", x: 86, y: 50 },
  { dir: "남", x: 50, y: 86 },
  { dir: "서", x: 14, y: 50 },
];

/** 방위 나침반: 행운 방위 글자를 강조한다(중앙이면 가운데 원). */
export function Compass({ direction }: { direction: string }) {
  const center = direction.startsWith("중앙");
  return (
    <svg className="compass" viewBox="0 0 100 100" role="img" aria-label={direction}>
      <circle cx="50" cy="50" r="44" fill="none" stroke="var(--el, #b0262c)" strokeOpacity=".35" strokeWidth="2" />
      <path d="M50 10 L56 50 L50 90 L44 50 Z" fill="var(--el, #b0262c)" fillOpacity=".12" />
      <path d="M10 50 L50 44 L90 50 L50 56 Z" fill="var(--el, #b0262c)" fillOpacity=".12" />
      {COMPASS.map((c) => {
        const on = !center && direction.startsWith(c.dir);
        return (
          <g key={c.dir}>
            <circle cx={c.x} cy={c.y} r={on ? 11 : 8} fill={on ? "var(--el, #b0262c)" : "#fff"} stroke="var(--el, #b0262c)" strokeWidth="1.5" />
            <text x={c.x} y={c.y + 4.5} textAnchor="middle" fontSize={on ? 13 : 11} fontWeight="700" fill={on ? "#fff" : "#444"}>{c.dir}</text>
          </g>
        );
      })}
      <circle cx="50" cy="50" r={center ? 11 : 5} fill="var(--el, #b0262c)" fillOpacity={center ? 1 : 0.5} />
      {center && <text x="50" y="54.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">중</text>}
    </svg>
  );
}

/** 행운의 색 칩·숫자 구슬·방위 나침반 */
export function LuckyVisual({
  element,
  colors,
  numbers,
  direction,
  labels = { colors: "행운 색", numbers: "행운 숫자", direction: "행운 방위" },
}: {
  element: Element;
  colors: string;
  numbers: string;
  direction: string;
  labels?: { colors: string; numbers: string; direction: string };
}) {
  const swatches = ELEMENT_COLORS[element]?.swatches ?? [];
  const chips = colors
    .split("·")
    .map((n) => n.trim())
    .filter(Boolean)
    .map((n) => ({ name: n, hex: swatches.find((s) => s.name === n)?.hex ?? swatches[0]?.hex ?? "#ccc" }));
  const nums = numbers.split(/[,，]\s*/).map((n) => n.trim()).filter(Boolean);
  return (
    <div className="lucky-visual" style={elVar(element)}>
      <div className="lv-col">
        <span className="lv-label">{labels.colors}</span>
        <div className="lv-chips">
          {chips.map((c) => (
            <span key={c.name} className="lv-chip">
              <i style={{ background: c.hex }} aria-hidden />
              <b>{c.name}</b>
            </span>
          ))}
        </div>
      </div>
      <div className="lv-col">
        <span className="lv-label">{labels.numbers}</span>
        <div className="lv-balls">
          {nums.map((n) => (
            <span key={n} className="lv-ball">{n}</span>
          ))}
        </div>
      </div>
      <div className="lv-col lv-dir">
        <span className="lv-label">{labels.direction}</span>
        <Compass direction={direction} />
        <b>{direction}</b>
      </div>
    </div>
  );
}
