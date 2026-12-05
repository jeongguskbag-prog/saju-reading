"use client";

import type { SajuChart } from "@/lib/saju/calc";
import { markOf, yearScore } from "@/lib/saju/analysis";

/**
 * 맞춰보기: 사주 계산으로 지난 5년의 흐름(세운의 용신 부합도)과 대운이 바뀐 때를 짚어 준다.
 * 단정하지 않고 "그랬나요?" 하고 묻는 말투로 쓴다. 한국어 화면 전용.
 */
export default function LookBack({ chart, now = new Date() }: { chart: SajuChart; now?: Date }) {
  const thisYear = now.getFullYear();
  const born = chart.input.year;
  const years = Array.from({ length: 5 }, (_, i) => thisYear - 5 + i).filter((y) => y > born + 3);
  if (years.length < 2) return null;
  const scored = years.map((y) => ({ year: y, ...yearScore(y, chart.analysis.usefulness) }));
  const low = scored.reduce((a, b) => (b.score < a.score ? b : a));
  const high = scored.reduce((a, b) => (b.score > a.score ? b : a));
  const showLow = markOf(low.score) !== "좋음" && high.score - low.score >= 8;
  const showHigh = markOf(high.score) !== "주의" && high.year !== low.year && high.score - low.score >= 8;
  const change = chart.daeun.periods.find((p) => p.startYear >= thisYear - 6 && p.startYear <= thisYear);
  if (!showLow && !showHigh && !change) return null;
  return (
    <section className="lb" aria-labelledby="lb-h">
      <h3 id="lb-h">맞춰보기</h3>
      <p className="lb-lead">계산된 흐름으로 지난 날을 짚어 볼게요. 맞는지 한번 떠올려 보세요.</p>
      <ul>
        {showLow && (
          <li>
            <b>{low.year}년</b>은 흐름이 무거운 해로 계산돼요. 그해에 일이 더디거나 마음이 무거운 일이 있으셨나요?
          </li>
        )}
        {showHigh && (
          <li>
            <b>{high.year}년</b>은 비교적 순탄한 흐름이에요. 그해에 좋은 소식이나 풀리는 일이 있으셨나요?
          </li>
        )}
        {change && (
          <li>
            <b>{change.startYear}년</b>부터 10년 단위의 큰 흐름(대운)이 새로 바뀌었어요({change.ko} 대운). 그 무렵 환경이나 마음가짐이 달라진 느낌이 있으셨나요?
          </li>
        )}
      </ul>
      <p className="lb-note">사주는 참고 자료예요. 사람마다 느끼는 모습이 달라서 맞지 않을 수도 있어요.</p>
    </section>
  );
}
