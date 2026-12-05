/** 타로 메뉴 안의 작은 탭: 오늘의 타로 / 내 별자리 */
export default function TarotTabs({ on }: { on: "tarot" | "zodiac" }) {
  return (
    <div className="tt" role="tablist">
      <a href="/tarot" role="tab" aria-selected={on === "tarot"} className={on === "tarot" ? "on" : ""}>오늘의 타로</a>
      <a href="/zodiac" role="tab" aria-selected={on === "zodiac"} className={on === "zodiac" ? "on" : ""}>내 별자리</a>
    </div>
  );
}
