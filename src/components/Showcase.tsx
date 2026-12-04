// 첫 화면(한국어) 맨 위 "이런 감정서를 받으십니다": 실제 감정서 쪽 그림을 크게 옆으로 넘겨 보게 한다.
// 글이 아니라 그림으로 먼저 보여 주기 위한 칸. 그림은 실제 주문으로 받은 감정서에서 뽑았다(public/showcase).
const ITEMS = [
  { src: "/showcase/cover.jpg", t: "표지", d: "내 이름과 사주 여덟 글자가 담긴 책자 표지" },
  { src: "/showcase/type.jpg", t: "내 사주 유형", d: "다섯 유형 중 내가 어디인지 막대로 보기" },
  { src: "/showcase/balance.jpg", t: "오행 균형", d: "나에게 많은 기운·모자란 기운을 도넛으로" },
  { src: "/showcase/months.jpg", t: "열두 달 흐름", d: "좋은 달은 초록, 살필 달은 빨강으로 한눈에" },
  { src: "/showcase/names.jpg", t: "추천 이름", d: "한자 이름과 수리 길흉을 그림으로 (작명록)" },
] as const;

export default function Showcase() {
  return (
    <section className="lp-showcase" aria-labelledby="showcase-h">
      <div className="lp-inner">
        <h2 id="showcase-h">이런 감정서를 받으십니다</h2>
        <p className="lp-lead">글만 빽빽한 풀이가 아니라, 그림과 색으로 먼저 보이는 책자입니다. 옆으로 넘겨 보세요.</p>
      </div>
      <ul className="sc-row" tabIndex={0} aria-label="감정서 쪽 미리보기">
        {ITEMS.map((x) => (
          <li key={x.src}>
            <img src={x.src} alt={`${x.t} 쪽 모습`} width={600} loading="lazy" />
            <b>{x.t}</b>
            <span>{x.d}</span>
          </li>
        ))}
      </ul>
      <p className="lp-inner sc-note">실제 주문으로 받은 감정서에서 뽑은 그림입니다. 의뢰인 이름은 시험용 이름입니다.</p>
    </section>
  );
}
