/** 꿈해몽 목록: 그림 카드를 누르면 풀이가 펼쳐진다(서버 컴포넌트, details 사용). */
import { DREAMS } from "@/lib/dream";

export default function DreamList() {
  return (
    <ul className="dr-list">
      {DREAMS.map((d, i) => (
        <li key={d.id}>
          <details className="dr-card">
            <summary>
              <img src={`/dream/${String(i + 1).padStart(2, "0")}.jpg`} alt="" width={640} height={640} loading="lazy" />
              <span className="dr-t">
                <em className={`dr-tag t-${d.tag === "길몽" ? "g" : d.tag === "보통" ? "n" : "m"}`}>{d.tag}</em>
                <b>{d.title}</b>
                <span>{d.one}</span>
              </span>
            </summary>
            <dl className="dr-body">
              <dt>전통 풀이</dt><dd>{d.trad}</dd>
              <dt>마음으로 보면</dt><dd>{d.mind}</dd>
              <dt>오늘의 한마디</dt><dd>{d.tip}</dd>
            </dl>
          </details>
        </li>
      ))}
    </ul>
  );
}
