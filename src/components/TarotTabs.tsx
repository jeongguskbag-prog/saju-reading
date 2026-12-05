/** 타로 메뉴 안의 작은 탭: 오늘의 타로 / 타로 상담(AI) / 내 별자리 */
export default function TarotTabs({ on }: { on: "tarot" | "ai" | "zodiac" }) {
  const items = [
    { k: "tarot", t: "오늘의 타로", h: "/tarot" },
    { k: "ai", t: "타로 상담", h: "/tarot/ai" },
    { k: "zodiac", t: "내 별자리", h: "/zodiac" },
  ] as const;
  return (
    <div className="tt" role="tablist">
      {items.map((i) => (
        <a key={i.k} href={i.h} role="tab" aria-selected={on === i.k} className={on === i.k ? "on" : ""}>
          {i.t}
        </a>
      ))}
    </div>
  );
}
