"use client";

import { useState } from "react";
import { PRODUCTS, won, type ProductId } from "@/lib/product";

// 첫 화면 "궁금한 주제 고르기": 탭으로 나눈 그림 카드. 모두 실제 있는 화면으로 연결한다.
// (큰 사주 서비스들의 짜임을 참고한 것이며 그림·글은 천기록 것이다.)
type Tab = "pick" | "love" | "money" | "family" | "free";
const TABS: { id: Tab; label: string }[] = [
  { id: "pick", label: "추천" },
  { id: "love", label: "연애·궁합" },
  { id: "money", label: "재물·일" },
  { id: "family", label: "가족" },
  { id: "free", label: "무료" },
];

interface Card { tabs: Tab[]; img: string; title: string; sub: string; href: string; product?: ProductId; free?: boolean; badge?: string }
const CARDS: Card[] = [
  { tabs: ["pick", "free"], img: "today", title: "오늘의 운세", sub: "매일 바뀌는 하루 흐름", href: "/today", free: true },
  { tabs: ["pick", "money", "love"], img: "newyear", title: "2027 신년운세", sub: "열두 달 흐름을 한눈에", href: "/daangn?p=newyear", product: "newyear", badge: "인기" },
  { tabs: ["pick", "love"], img: "love", title: "연애운", sub: "나의 인연 흐름", href: "/daangn?p=love", product: "love" },
  { tabs: ["love", "pick"], img: "love", title: "궁합 (연분록)", sub: "두 사람의 기운 맞춰 보기", href: "/daangn?p=gunghap", product: "gunghap" },
  { tabs: ["money", "pick"], img: "money", title: "재물운", sub: "타고난 재물 그릇", href: "/daangn?p=money", product: "money" },
  { tabs: ["money"], img: "career", title: "직업·커리어운", sub: "이직·사업 때를 살펴요", href: "/daangn?p=career", product: "career" },
  { tabs: ["money", "free"], img: "career", title: "큰 결정 앞에서", sub: "왜 사주를 볼까 (만화)", href: "/story/why-big-decision", free: true },
  { tabs: ["family"], img: "family", title: "부모님께 선물", sub: "마음을 전하는 감정서", href: "/gift" },
  { tabs: ["family", "free"], img: "family", title: "가족 사주 이야기", sub: "가족이 함께 보는 이유", href: "/story/why-family", free: true },
  { tabs: ["free", "pick"], img: "ziwei", title: "무료 만세력", sub: "생년월일시로 내 사주 보기", href: "/manseryeok", free: true },
  { tabs: ["free", "family", "pick"], img: "taekil", title: "2027 손 없는 날", sub: "이사·결혼·개업 날짜 잡기", href: "/son-eopneun-nal", free: true },
  { tabs: ["free", "pick"], img: "tired", title: "요즘 왜 안 풀릴까", sub: "힘든 시기도 흐름이에요", href: "/story/why-tired", free: true },
  { tabs: ["free"], img: "ddi", title: "내 띠 이야기", sub: "열두 띠로 보는 성격", href: "/story/curious-ddi", free: true },
  { tabs: ["free"], img: "money", title: "삼재, 정말 있을까", sub: "궁금증 풀이", href: "/story/curious-samjae", free: true },
];

export default function TopicGrid() {
  const [tab, setTab] = useState<Tab>("pick");
  const list = CARDS.filter((c) => c.tabs.includes(tab));
  return (
    <section className="lp-section tg" aria-labelledby="tg-h">
      <div className="lp-inner">
        <h2 id="tg-h">궁금한 주제를 골라 보세요</h2>
        <div className="tg-tabs" role="tablist" aria-label="주제 분류">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <ul className="tg-grid" role="tabpanel">
          {list.map((c) => (
            <li key={c.title}>
              <a href={c.href} className="tg-card">
                <span className="tg-img" style={{ backgroundImage: `url(/topic/${c.img}.jpg)` }} aria-hidden>
                  {c.badge && <em>{c.badge}</em>}
                  <b>{c.title}</b>
                </span>
                <span className="tg-sub">{c.sub}</span>
                <span className="tg-price">{c.free ? "무료로 보기" : c.product ? won(PRODUCTS[c.product].price) : "선물하기"}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
