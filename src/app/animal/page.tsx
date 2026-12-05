import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import AnimalFinder from "@/components/AnimalFinder";
import { BRAND } from "@/lib/product";

export const metadata: Metadata = {
  title: `내 동물 찾기 — 띠와 일주로 보는 겉모습·속마음 | ${BRAND.name}`,
  description: "생년월일만 넣으면 태어난 해의 띠(겉모습)와 태어난 날의 동물(속마음)을 귀여운 그림으로 알려 드려요. 이름·연락처는 필요 없어요.",
  alternates: { canonical: "/animal" },
};

export default function AnimalPage() {
  return (
    <SiteShell>
      <main className="container an-page">
        <h1>내 동물 찾기</h1>
        <p className="lp-lead">태어난 해의 띠는 남이 보는 <b>겉모습</b>, 태어난 날의 동물은 내가 아는 <b>속마음</b>이에요. 생년월일만 넣어 보세요.</p>
        <AnimalFinder />
      </main>
    </SiteShell>
  );
}
