import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `명리학이란? 사주는 어떤 학문인가요 | ${BRAND.name}`,
  description: "사주의 바탕인 명리학을 쉽게 설명합니다. 천 년 넘게 이어 온 동양의 해석 체계가 무엇이고, 천기록은 그것을 어떻게 쓰는지 알려 드립니다.",
  alternates: { canonical: "/myeongri" },
};

const PILLARS = [
  { k: "시주", s: "태어난 시", d: "말년·자녀" },
  { k: "일주", s: "태어난 날", d: "나 자신·배우자" },
  { k: "월주", s: "태어난 달", d: "사회·직업" },
  { k: "연주", s: "태어난 해", d: "어린 시절·뿌리" },
];
const FIVE = [
  { c: "#2e9d5b", n: "木 목", d: "나무: 성장, 시작" },
  { c: "#d94a2b", n: "火 화", d: "불: 열정, 표현" },
  { c: "#c9922a", n: "土 토", d: "흙: 안정, 믿음" },
  { c: "#7a869a", n: "金 금", d: "쇠: 결단, 의리" },
  { c: "#2a78d6", n: "水 수", d: "물: 지혜, 흐름" },
];

export default function MyeongriPage() {
  return (
    <SiteShell nav="fortune">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner my-wrap">
            <h1>명리학이란?</h1>
            <p className="lp-lead">사주를 이해하는 가장 쉬운 설명입니다. 어려운 한자 없이 읽어 보세요.</p>

            <h2>1. 한 줄로 말하면</h2>
            <p>명리학(命理學)은 <b>태어난 해·달·날·시의 기운</b>으로 그 사람의 타고난 성향과 살아가는 흐름을 읽는 동양의 오래된 학문입니다. 흔히 말하는 &lsquo;사주팔자&rsquo;가 바로 그 바탕이에요.</p>

            <h2>2. 사주팔자는 무엇인가요</h2>
            <p>태어난 시각을 네 개의 <b>기둥(四柱)</b>으로 세우고, 기둥마다 두 글자씩 모두 <b>여덟 글자(八字)</b>가 됩니다. 이 여덟 글자가 그 사람의 &lsquo;타고난 설계도&rsquo;예요.</p>
            <div className="my-pillars">
              {PILLARS.map((p) => (
                <div key={p.k}><b>{p.k}</b><span>{p.s}</span><small>{p.d}</small></div>
              ))}
            </div>
            <p className="muted small">네 기둥 × 두 글자 = 여덟 글자. 기둥이 어느 자리를 뜻하는지는 전통 해석의 약속입니다.</p>

            <h2>3. 오행: 다섯 가지 기운</h2>
            <p>여덟 글자는 저마다 나무·불·흙·쇠·물, 다섯 가지 기운 가운데 하나를 가집니다. 이 다섯 기운이 <b>얼마나 고르게, 어떻게 어울려 있는지</b>를 보는 것이 명리학의 핵심입니다. 기운이 서로 살려 주기도(상생) 하고 누르기도(상극) 합니다.</p>
            <div className="my-five">
              {FIVE.map((f) => (
                <div key={f.n} style={{ borderColor: f.c }}><b style={{ color: f.c }}>{f.n}</b><span>{f.d}</span></div>
              ))}
            </div>

            <h2>4. 오랜 전통의 학문입니다</h2>
            <p>사람의 태어난 때로 운명을 헤아리는 방식은 중국에서 천 년 넘게 다듬어져 왔습니다. 지금 쓰는 방식의 뼈대는 송나라 때 서자평이 세운 &lsquo;자평명리&rsquo;에서 비롯되었다고 전해지고, 《적천수》《자평진전》《궁통보감》 같은 고전이 지금도 공부됩니다.</p>
            <p>우리나라에서도 오래전부터 쓰여, 조선 시대에는 나라에서 명과학을 따로 가르치고 시험을 보았다고 기록되어 있습니다. 대를 이어 많은 사람이 풀이하고 다듬어 온 <b>동양의 해석 체계</b>입니다.</p>

            <h2>5. 그냥 &lsquo;재미 운세&rsquo;와 무엇이 다를까요</h2>
            <ul className="my-list">
              <li><b>정해진 계산이 있습니다.</b> 같은 때에 태어난 사람의 명식은 항상 같게 나와요. 절기와 시각을 정확히 계산해서 세우는 일이라, 누가 해도 같은 여덟 글자가 나옵니다.</li>
              <li><b>풀이의 기준이 있습니다.</b> 오행의 균형, 일간과 나머지 글자의 관계, 10년마다 바뀌는 대운과 해마다 바뀌는 세운처럼 고전에서 내려오는 규칙에 따라 읽습니다. 그날그날 뽑기로 나오는 말과는 달라요.</li>
              <li><b>나만의 이야기가 나옵니다.</b> 별자리나 띠처럼 열두 갈래로 나누는 것이 아니라, 태어난 시각까지 합쳐 수십만 가지의 조합으로 나를 읽습니다.</li>
            </ul>

            <h2>6. 천기록은 이렇게 풀이합니다</h2>
            <ol className="my-list">
              <li><b>정확히 세웁니다.</b> 절기를 분 단위로 맞추고 태어난 곳의 시각 차이까지 고려해 명식을 계산합니다.</li>
              <li><b>전통 이론으로 읽습니다.</b> 오행의 균형, 십신, 대운·세운 같은 명리학의 기준에 따라 풀이합니다.</li>
              <li><b>쉽게 풀어 드립니다.</b> 어려운 한자와 용어는 풀어 쓰고, 큰 글씨와 그림으로 보여 드립니다. 풀이 글은 AI가 쓰고, 사람이 아닌 AI가 작성했음을 밝힙니다.</li>
            </ol>

            <div className="my-honest">
              <b>솔직하게 말씀드립니다</b>
              <p>명리학은 오랜 세월 사람들이 삶을 돌아보고 선택을 고민할 때 길잡이로 삼아 온 전통 학문이지만, 과학으로 증명된 예측은 아닙니다. 그래서 천기록은 &ldquo;꼭 이렇게 된다&rdquo;고 말하지 않고, <b>나를 이해하고 방향을 살피는 참고 자료</b>로 드립니다. 건강·법률·투자처럼 중요한 결정은 전문가와 꼭 상의해 주세요.</p>
            </div>

            <div className="dr-cta">
              <a className="btn-primary" href="/?p=newyear#saju-form">내 사주로 2027년 흐름 보기</a>
              <a className="btn-secondary" href="/story/curious-myeongri">📖 만화로 쉽게 보기</a>
              <a className="btn-secondary" href="/guide">사주 기초 용어 더 보기</a>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
