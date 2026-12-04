// 990원 맛보기 상품 "한 장 운세": 다음 해(11~1월) 또는 올해의 세운을 내 명식에 겹쳐 한 장으로 요약한다.
// AI를 쓰지 않고 계산과 정해진 문장만 쓴다(값이 싸도 남도록, 결제 직후 바로 만들 수 있도록).
// 더 자세한 풀이는 신년 운세록·숏 감정서로 이어진다.
import type { SajuChart } from "../saju/calc";
import { branchTenGod } from "../saju/gods";
import { BRANCH_KO, ELEMENT_KO, STEM_KO, type Branch, type Element, type Stem, type TenGod } from "../saju/constants";
import { computeNewyear } from "./newyear";
import type { ExtraResult, SectionsText } from "./kinds";

const YEAR_THEME: Record<TenGod, string> = {
  비견: "내 힘으로 밀고 가는 해입니다. 남에게 기대기보다 스스로 정한 계획을 꾸준히 밀고 나갈 때 성과가 납니다.",
  겁재: "경쟁과 추진의 해입니다. 의욕이 커지는 만큼 돈을 빌려주거나 보증을 서는 일은 한 번 더 생각해 보세요.",
  식신: "실력을 꾸준히 보여 주는 해입니다. 하던 일을 성실하게 이어 가면 결과가 자연스럽게 따라옵니다.",
  상관: "재능과 아이디어가 빛나는 해입니다. 새로운 시도는 좋지만, 윗사람·규칙과 부딪힐 때는 말의 온도를 낮추세요.",
  편재: "움직이는 만큼 얻는 해입니다. 활동 범위를 넓히면 기회가 들어오지만, 큰 투자는 충분히 확인한 뒤에 정하세요.",
  정재: "차곡차곡 쌓이는 해입니다. 계획한 대로 성실히 하면 그대로 남습니다. 지출을 정리하고 저축 계획을 세우기 좋습니다.",
  편관: "책임이 커지고 실력이 드러나는 해입니다. 부담스러운 일을 정면으로 해내면 인정받습니다. 무리한 일정은 줄이세요.",
  정관: "신뢰와 평판을 얻는 해입니다. 원칙을 지키는 모습이 좋게 평가받고, 공식적인 일을 진행하기 좋은 흐름입니다.",
  편인: "생각을 정리하고 기획하는 해입니다. 직관과 아이디어가 살아나 새로운 공부나 기획을 시작하기 좋습니다.",
  정인: "배우고 도움받는 해입니다. 공부·자격·문서 일에 좋은 흐름이고, 주변의 조언을 받아들이면 일이 한결 수월해집니다.",
};

/** 해의 십성별 보충 설명(정해진 문장) */
const YEAR_MORE: Record<TenGod, string> = {
  비견: "비견은 나와 같은 힘을 가진 친구 같은 기운입니다. 자존심과 독립심이 살아나는 만큼 혼자 다 짊어지려 하기 쉬우니, 믿을 만한 사람과 일을 나누면 부담이 한결 줄어듭니다.",
  겁재: "겁재는 나와 같은 결을 가진 경쟁자 같은 기운입니다. 승부욕이 커지고 지출이 늘기 쉬워서, 이 해에는 큰 약속을 하기 전에 하루쯤 시간을 두고 결정하는 습관이 도움이 됩니다.",
  식신: "식신은 내가 힘을 풀어 내는 여유로운 기운입니다. 먹고 즐기고 만드는 데 마음이 쏠리고 몸도 편해지는 해라, 취미나 기술을 꾸준히 쌓으면 그것이 나중에 수입의 씨앗이 됩니다.",
  상관: "상관은 틀을 깨고 표현하는 기운입니다. 아이디어와 말솜씨가 살아나지만 날이 선 말이 관계를 상하게 할 수 있어, 중요한 이야기는 글로 정리해 전하면 오해가 적습니다.",
  편재: "편재는 크게 움직이는 돈의 기운입니다. 사람을 만나고 바깥에서 활동할수록 기회가 늘어나지만, 들어오는 돈이 큰 만큼 나가는 돈도 커지기 쉬워 수입과 지출을 따로 적어 두는 것이 좋습니다.",
  정재: "정재는 정직하게 모이는 돈의 기운입니다. 큰 대박보다 월급·고정 수입·저축처럼 꾸준히 쌓이는 것에 힘이 실리니, 새는 지출을 막고 자동이체 저축을 정하기에 좋은 해입니다.",
  편관: "편관은 나를 단련시키는 압박의 기운입니다. 일과 책임이 몰려 힘들다고 느낄 수 있지만, 이 시기를 정면으로 넘기면 실력과 평판이 한 단계 올라갑니다. 몸이 먼저 지치지 않게 쉬는 날을 미리 정하세요.",
  정관: "정관은 질서와 신뢰의 기운입니다. 맡은 일을 규칙대로 해내는 사람이 인정받는 해라, 약속 시간과 서류 같은 기본을 지키는 것만으로도 좋은 평가가 쌓입니다.",
  편인: "편인은 독특한 생각과 직관의 기운입니다. 남들이 안 하는 공부나 기획에 끌리기 쉬운데, 생각이 많아져 행동이 늦어질 수 있으니 작은 것이라도 먼저 시작해 보는 편이 낫습니다.",
  정인: "정인은 보호와 배움의 기운입니다. 어른이나 선배의 도움, 자격·문서·공부와 인연이 닿는 해라, 모르는 것을 물어보고 배우려는 태도가 곧 운을 여는 열쇠가 됩니다.",
};

/** 달의 십성별 한 줄(월운 표용) */
const MONTH_NOTE: Record<TenGod, string> = {
  비견: "내 뜻을 밀고 나가는 달",
  겁재: "지출과 경쟁에 신경 쓸 달",
  식신: "여유롭게 꾸준히 해 나가는 달",
  상관: "아이디어는 많고 말은 조심할 달",
  편재: "활동 범위가 넓어지는 달",
  정재: "수입과 지출을 정리하는 달",
  편관: "책임이 커져 쉬는 틈이 필요한 달",
  정관: "약속과 서류를 챙기는 달",
  편인: "공부와 기획에 마음이 가는 달",
  정인: "도움받고 배우는 달",
};

/** 해의 십성별로 하면 좋은 일 · 피할 일(정해진 문장) */
const DO_AVOID: Record<TenGod, { dos: string[]; avoids: string[] }> = {
  비견: { dos: ["스스로 정한 계획을 매일 조금씩 실행하기", "믿을 만한 사람과 역할을 나눠 맡기", "건강 루틴(걷기·운동)을 고정하기"], avoids: ["혼자 다 하려다 지치기", "고집으로 주변 조언을 끊기", "충동적인 큰 지출"] },
  겁재: { dos: ["지출 한도와 저축액을 먼저 정해 두기", "경쟁이 되는 분야에서 실력을 쌓기", "계약서와 약속을 글로 남기기"], avoids: ["보증·동업·돈 빌려주기", "감정이 앞선 승부와 내기", "비교하며 무리한 소비"] },
  식신: { dos: ["하던 일과 취미를 꾸준히 이어 가기", "배운 것을 기록하고 결과물로 남기기", "규칙적인 식사와 수면 지키기"], avoids: ["여유를 핑계로 미루기", "먹고 쉬는 것에 지나치게 치우치기", "성과를 서두르며 조급해하기"] },
  상관: { dos: ["새 아이디어를 작게 시험해 보기", "글·말·영상 같은 표현 활동 늘리기", "중요한 대화는 글로 정리해 전하기"], avoids: ["윗사람·규칙과 정면으로 부딪히기", "감정이 실린 말을 그대로 보내기", "이것저것 벌여 놓고 마무리 못 하기"] },
  편재: { dos: ["사람을 만나고 활동 범위를 넓히기", "수입과 지출을 따로 적어 흐름 보기", "작게 시작해 확인한 뒤 키우기"], avoids: ["충분히 확인하지 않은 큰 투자", "들어오는 돈만 믿고 지출 늘리기", "일정을 너무 빽빽하게 잡기"] },
  정재: { dos: ["고정 지출을 정리하고 자동 저축 정하기", "계획한 일을 성실하게 끝까지 마치기", "신용·문서·계약 관리 점검하기"], avoids: ["작은 이익에 흔들려 계획 바꾸기", "인색해져 사람 관계를 놓치기", "충분한 확인 없는 즉흥 결정"] },
  편관: { dos: ["맡은 책임을 정면으로 해내기", "일정에 쉬는 날을 미리 넣기", "건강검진과 체력 관리 챙기기"], avoids: ["무리한 일정과 과로", "스트레스를 혼자 쌓아 두기", "윗사람·관청과의 마찰"] },
  정관: { dos: ["약속 시간과 서류를 정확히 지키기", "공식적인 일(자격·승진·계약)을 진행하기", "평판을 해치는 말과 행동 줄이기"], avoids: ["원칙을 지나치게 고집해 경직되기", "남의 눈치만 보고 결정 미루기", "규칙을 편법으로 넘기기"] },
  편인: { dos: ["새로운 공부나 기획을 작게 시작하기", "생각을 글로 정리해 실행 계획으로 바꾸기", "혼자 쉬며 재충전하는 시간 갖기"], avoids: ["생각만 길어지고 행동이 늦어지기", "남들이 안 하는 일에 한꺼번에 뛰어들기", "마음을 닫고 사람을 멀리하기"] },
  정인: { dos: ["자격·공부·문서 일에 시간 쓰기", "선배·어른의 조언을 구하고 따라 보기", "집과 마음을 안정시키는 환경 정리"], avoids: ["도움만 기다리며 미루기", "익숙한 것에만 머물러 변화를 피하기", "문서·계약을 읽지 않고 서명하기"] },
};

const ELEMENT_BODY: Record<Element, string> = {
  wood: "간·눈·근육과 어깨·목의 긴장",
  fire: "심장·혈압과 수면의 질",
  earth: "위장·소화와 식습관",
  metal: "폐·호흡기와 피부",
  water: "신장·방광과 허리·무릎의 냉증",
};

const has = (gods: TenGod[], ...want: TenGod[]) => gods.some((g) => want.includes(g));

export interface GlanceComputed {
  year: number;
  ganzhi: string;
  reading: string;
  animal: string;
  score: number;
  mark: "좋음" | "보통" | "주의";
  best: number[];
  care: number[];
  samjae: string | null;
  /** 열두 달 월운(예전에 저장된 결과에는 없을 수 있음) */
  months?: { m: number; ganzhi: string; start: string; score: number; mark: "좋음" | "보통" | "주의"; note: string }[];
  lucky: { element: string; colors: string; numbers: string; direction: string };
}

/** 11~1월에는 다음 해(1월은 그해), 그 밖에는 올해 */
export function glanceYear(now = new Date()): number {
  const k = new Date(now.getTime() + 9 * 3_600_000);
  const y = k.getUTCFullYear();
  return k.getUTCMonth() + 1 >= 11 ? y + 1 : y;
}

export type GlanceResult = ExtraResult<Record<string, never>, GlanceComputed, SectionsText>;

export function buildGlance(chart: SajuChart, now = new Date()): GlanceResult {
  const year = glanceYear(now);
  const ny = computeNewyear(chart, year);
  const mark: GlanceComputed["mark"] = ny.score >= 60 ? "좋음" : ny.score <= 40 ? "주의" : "보통";
  const dayStem = chart.pillars.day.stem as Stem;
  const gods = [ny.stemTenGod, branchTenGod(dayStem, ny.branch as Branch)];
  const female = chart.input.gender === "female";
  const reading = STEM_KO[ny.stem] + BRANCH_KO[ny.branch];
  const monthName = (m: number) => `${m}월(${ny.months[m - 1].stem}${ny.months[m - 1].branch})`;

  const love = has(gods, ...(female ? (["정관", "편관"] as TenGod[]) : (["정재", "편재"] as TenGod[])))
    ? "배우자를 뜻하는 별이 들어오는 해라 인연이 움직이기 쉽습니다. 만남의 자리를 피하지 마세요."
    : ny.withChart.some((w) => w.label === "일지" && w.relations.some((r) => r.tone > 0))
      ? "배우자 자리(일지)와 해의 기운이 합을 이뤄 관계가 부드러워지는 해입니다."
      : ny.withChart.some((w) => w.label === "일지" && w.relations.some((r) => r.tone < 0))
        ? "배우자 자리(일지)와 해의 기운이 부딪혀 관계에 변화가 생기기 쉽습니다. 말의 온도를 챙기세요."
        : "연애운은 무난한 흐름입니다. 스스로 만드는 만남이 결실로 이어집니다.";
  const money = has(gods, "정재", "편재")
    ? "재물의 별(재성)이 들어오는 해라 돈이 움직입니다. 들어오는 만큼 새는 곳도 함께 살피세요."
    : has(gods, "비견", "겁재")
      ? "재물을 나눠 가는 기운(비겁)이 들어와 지출과 경쟁이 늘기 쉽습니다. 동업·보증은 신중하게."
      : has(gods, "식신", "상관")
        ? "재물을 만드는 힘(식상)이 들어와 내 재주로 버는 일에 좋은 해입니다."
        : "재물운은 무난한 흐름입니다. 모으는 습관을 다지기 좋습니다.";
  const work = has(gods, "정관", "편관")
    ? "직업·명예의 별(관성)이 들어오는 해라 맡는 일과 책임이 커집니다. 인정받을 기회입니다."
    : has(gods, "정인", "편인")
      ? "배움과 자격의 별(인성)이 들어와 공부·자격·문서 일에 힘이 실리는 해입니다."
      : has(gods, "상관")
        ? "표현력이 강해지는 대신 윗사람·규칙과 부딪히기 쉬운 해입니다. 결정은 문서로 남기세요."
        : "일의 흐름은 무난합니다. 하던 일을 꾸준히 다지는 데 힘을 쓰세요.";

  const summary = `${year}년 ${ny.ganzhi}(${reading})년, ${ny.animal}의 해는 내 사주에 ${ny.stemTenGod}의 기운이 들어오는 ${mark === "좋음" ? "힘이 실리는" : mark === "주의" ? "살펴 가야 할" : "무난한"} 해입니다.`;
  const flow = [YEAR_THEME[ny.stemTenGod]];
  if (ny.samjae) flow.push(`띠로 보면 ${ny.samjae}에 해당합니다. 큰 변화는 서두르지 말고 준비를 단단히 하는 것이 좋습니다.`);
  if (ny.daeun?.changes) flow.push(`이해에 대운이 ${ny.daeun.ganzhi}로 바뀝니다. 10년 흐름이 새로 시작되는 해입니다.`);
  const lucky = ny.lucky;
  flow.push(YEAR_MORE[ny.stemTenGod]);
  flow.push(
    `올해의 점수는 ${ny.score}점으로 "${mark}" 흐름입니다. 점수는 그해의 기운이 내 사주에 얼마나 잘 맞는지를 보여 주는 참고값이며, 낮다고 나쁜 해라는 뜻은 아닙니다. 같은 해에도 달마다 좋고 살필 때가 갈리니 아래 열두 달 표를 함께 보세요.`,
  );
  const monthRows = ny.months.map((mo, i) => {
    const rel = mo.withDay.some((r) => r.tone < 0) ? " 일지와 부딪혀 말과 일정에 여유를 두세요." : mo.withDay.some((r) => r.tone > 0) ? " 일지와 합이 들어 관계가 부드럽습니다." : "";
    return { m: i + 1, ganzhi: `${mo.stem}${mo.branch}`, start: mo.startDate.slice(5).replace("-", "/"), score: mo.score, mark: mo.mark as "좋음" | "보통" | "주의", note: MONTH_NOTE[mo.stemTenGod] + "." + (mo.mark === "좋음" ? " 기운이 받쳐 주는 달입니다." : mo.mark === "주의" ? " 큰 결정은 한 박자 늦추세요." : "") + rel };
  });
  const meet = ny.withChart
    .filter((w) => w.relations.length)
    .map((w) => {
      const good = w.relations.some((r) => r.tone > 0);
      const bad = w.relations.some((r) => r.tone < 0);
      return `${w.label}(${w.target}) — ${w.relations.map((r) => r.name).join("·")}: ${good && !bad ? "힘이 되고 부드럽게 풀리는 관계입니다." : bad && !good ? "서로 부딪히기 쉬운 관계라 말과 일정에 여유를 두세요." : "좋은 면과 긴장이 함께 있어 상황에 따라 달라집니다."}`;
    });
  const Q = [
    [1, 3],
    [4, 6],
    [7, 9],
    [10, 12],
  ].map(([a, b], qi) => {
    const rows = monthRows.slice(a - 1, b);
    const avg = Math.round(rows.reduce((t, r) => t + r.score, 0) / rows.length);
    const top = [...rows].sort((x, y) => y.score - x.score)[0];
    const low = [...rows].sort((x, y) => x.score - y.score)[0];
    const tone = avg >= 60 ? "기운이 받쳐 주는 시기라 계획한 일을 밀고 나가기 좋습니다." : avg <= 40 ? "무리하지 말고 건강과 관계를 먼저 챙기며 준비하는 시기입니다." : "큰 일은 차분히 진행하고 작은 일부터 정리하기에 좋은 시기입니다.";
    return `${qi + 1}분기(${a}~${b}월) — 평균 ${avg}점. ${tone} 가장 힘이 실리는 달은 ${top.m}월, 살필 달은 ${low.m}월입니다.`;
  });
  const weakest = (Object.entries(chart.elements.weighted) as [Element, number][]).sort((x, y) => x[1] - y[1])[0][0];
  const strongest = (Object.entries(chart.elements.weighted) as [Element, number][]).sort((x, y) => y[1] - x[1])[0][0];
  const da = DO_AVOID[ny.stemTenGod];
  const bestTxt = ny.best.map((m) => `${m}월`).join("·");
  const careTxt = ny.care.map((m) => `${m}월`).join("·");
  return {
    kind: "glance",
    request: {},
    computed: {
      year,
      ganzhi: ny.ganzhi,
      reading,
      animal: ny.animal,
      score: ny.score,
      mark,
      best: ny.best,
      care: ny.care,
      samjae: ny.samjae,
      months: monthRows,
      lucky: { element: ELEMENT_KO[ny.yongsin], colors: lucky.colors, numbers: lucky.numbers, direction: lucky.direction },
    },
    text: {
      summary,
      sections: [
        { heading: "한 해의 흐름", paragraphs: flow },
        {
          heading: "올해의 기운과 내 사주",
          paragraphs: [
            `${year}년의 하늘 글자 ${ny.stem}은 내 일간(${dayStem})에게 ${ny.stemTenGod}, 땅 글자 ${ny.branch}는 ${ny.branchTenGod}에 해당합니다. 하늘 글자는 겉으로 드러나는 일과 마음가짐을, 땅 글자는 생활 속 환경과 사람 관계를 보여 줍니다.`,
            ...(meet.length ? meet : ["올해의 간지가 내 원국과 크게 합하거나 부딪히는 곳이 없어, 해의 기운이 비교적 그대로 드러나는 해입니다."]),
            `내 사주에 필요한 기운은 ${ELEMENT_KO[ny.yongsin]}입니다. 이 기운이 강한 달에는 일이 수월하고, 약한 달에는 행운 색·방위로 보충하는 정도로 가볍게 챙기면 충분합니다.`,
          ],
        },
        {
          heading: "연애 · 재물 · 일 한 줄씩",
          paragraphs: [
            `연애 — ${love} 사람을 만나는 자리는 ${bestTxt}에 늘려 보세요.`,
            `재물 — ${money} 큰 지출과 계약은 ${careTxt}을 피하고 ${bestTxt}에 몰아 두세요.`,
            `일 — ${work} 중요한 제안·면접·보고는 ${bestTxt}에 잡아 두면 좋습니다.`,
          ],
        },
        { heading: "분기별 전략", paragraphs: Q },
        {
          heading: "올해 하면 좋은 일 · 피할 일",
          paragraphs: [`하면 좋은 일 — ${da.dos.join(" / ")}`, `피할 일 — ${da.avoids.join(" / ")}`],
        },
        {
          heading: "건강 · 생활 점검",
          paragraphs: [
            `내 사주에서 기운이 가장 적은 오행은 ${ELEMENT_KO[weakest]}, 가장 많은 오행은 ${ELEMENT_KO[strongest]}입니다. 많은 쪽은 과해지기 쉽고 적은 쪽은 약해지기 쉬우니, ${ELEMENT_BODY[weakest]}을 평소보다 조금 더 살피세요.`,
            `이 점검은 전통 명리의 참고 사항이며 의학적 진단이 아닙니다. 불편한 곳이 있으면 정기 검진과 전문가 상담을 우선하세요.`,
          ],
        },
        {
          heading: "좋은 달과 살필 달",
          paragraphs: [
            `기운이 좋은 달: ${ny.best.map(monthName).join(", ")}. 미뤄 둔 일을 시작하거나 중요한 일을 진행하기 좋습니다.`,
            `살펴 갈 달: ${ny.care.map(monthName).join(", ")}. 큰 결정은 서두르지 말고 건강과 관계를 먼저 챙기세요.`,
          ],
        },
      ],
      advice: [
        `한 해의 행운 색은 ${lucky.colors}, 숫자는 ${lucky.numbers}, 방위는 ${lucky.direction}입니다(내 사주에 필요한 ${ELEMENT_KO[ny.yongsin]} 기운).`,
        `좋은 달(${ny.best.join("·")}월)에 중요한 약속과 시작을 몰아 두세요.`,
        "열두 달 흐름과 대운까지 자세히 보려면 신년 운세록을, 연애·재물·일 가운데 하나를 깊게 보려면 숏 감정서를 이어서 보세요.",
      ],
    },
  };
}
