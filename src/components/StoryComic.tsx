import type { Story } from "@/lib/stories";

const WHO = { dosa: { img: "/story/dosa.jpg", name: "도사" }, guest: { img: "/story/guest.jpg", name: "손님" } } as const;

/** 네 컷 만화: 말하는 사람 얼굴과 큰 말풍선. 글씨를 크게 해서 어르신도 읽기 편하게 한다. */
export default function StoryComic({ panels }: { panels: Story["panels"] }) {
  return (
    <ol className="st-comic">
      {panels.map((p, i) => (
        <li key={i} className={`st-panel ${p.who}${p.img ? " has-scene" : ""}`}>
          {p.img && <img className="st-scene" src={p.img} alt="" width={900} height={672} loading="lazy" />}
          <img src={WHO[p.who].img} alt={WHO[p.who].name} width={160} height={160} loading="lazy" />
          <p className="st-say">{p.say}</p>
        </li>
      ))}
    </ol>
  );
}
