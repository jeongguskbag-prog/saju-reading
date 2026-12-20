// 첫 화면 바로 아래 "눌러서 놀아보세요": 눌러 볼 거리를 큰 색 칸 여섯 개로 보여 준다(모두 실제 있는 화면으로 연결).
const TILES = [
  { href: "/today", cls: "t1", icon: "☀", t: "오늘의 운세", d: "매일 바뀌어요" },
  { href: "/daangn?p=newyear", cls: "t4", icon: "🔮", t: "2027 신년운세", d: "열두 달 흐름" },
  { href: "/daangn?p=gunghap", cls: "t3", icon: "💞", t: "궁합 보기", d: "두 사람의 기운" },
  { href: "/daangn?p=naming", cls: "t5", icon: "✍", t: "이름 짓기", d: "사주에 맞는 이름" },
  { href: "/animal", cls: "t6", icon: "🐯", t: "내 동물 찾기", d: "겉모습과 속마음" },
  { href: "/tarot", cls: "t8", icon: "🃏", t: "오늘의 타로", d: "카드 한 장 뽑기" },
  { href: "/dream", cls: "t10", icon: "🌙", t: "꿈해몽", d: "자주 꾸는 꿈 풀이" },
  { href: "/zodiac", cls: "t9", icon: "✨", t: "내 별자리", d: "생일로 바로 찾기" },
  { href: "/manseryeok", cls: "t3", icon: "📜", t: "무료 만세력", d: "내 사주 네 기둥" },
  { href: "/son-eopneun-nal", cls: "t5", icon: "🏠", t: "손 없는 날", d: "이사·결혼 좋은 날" },
  { href: "/story", cls: "t7", icon: "📖", t: "사주 이야기", d: "만화로 쉽게 읽기" },
  { href: "/gift", cls: "t2", icon: "🎁", t: "선물하기", d: "부모님께 마음을" },
] as const;

export default function PlayGrid() {
  return (
    <section className="lp-section pg" aria-labelledby="pg-h">
      <div className="lp-inner">
        <h2 id="pg-h">눌러서 둘러보세요</h2>
        <p className="lp-lead">궁금한 것부터 골라 보세요. 무료로 볼 때는 이름도 연락처도 꼭 적지 않아도 돼요.</p>
        <ul className="pg-grid">
          {TILES.map((x) => (
            <li key={x.href}>
              <a href={x.href} className={`pg-tile ${x.cls}`}>
                <i aria-hidden>{x.icon}</i>
                <b>{x.t}</b>
                <span>{x.d}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
