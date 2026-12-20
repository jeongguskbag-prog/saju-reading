import type { Metadata } from "next";
import { Solar } from "lunar-javascript";
import SiteShell from "@/components/SiteShell";
import { BRAND, orderHref, PRODUCTS, won } from "@/lib/product";

const YEAR = 2027;

export const metadata: Metadata = {
  title: `${YEAR}년 손 없는 날 달력 — 이사·결혼·개업 좋은 날 | ${BRAND.name}`,
  description: `${YEAR}년 손 없는 날(음력 9·10·19·20·29·30일)을 달마다 양력 날짜와 요일로 정리했습니다. 이사·결혼·개업 날짜를 잡을 때 보세요.`,
  alternates: { canonical: "/son-eopneun-nal" },
};

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

/** 양력 한 해를 하루씩 돌며 음력 9·10·19·20·29·30일을 모은다. */
function sonDays(year: number) {
  const byMonth: { d: number; w: number; lm: number; ld: number; leap: boolean }[][] = Array.from({ length: 12 }, () => []);
  for (let m = 1; m <= 12; m++) {
    const last = new Date(year, m, 0).getDate();
    for (let d = 1; d <= last; d++) {
      const l = Solar.fromYmd(year, m, d).getLunar();
      const ld = l.getDay();
      if (ld % 10 === 9 || ld % 10 === 0) {
        const lm = l.getMonth();
        byMonth[m - 1].push({ d, w: new Date(year, m - 1, d).getDay(), lm: Math.abs(lm), ld, leap: lm < 0 });
      }
    }
  }
  return byMonth;
}

export default function SonDaysPage() {
  const months = sonDays(YEAR);
  const taekil = PRODUCTS.taekil;
  return (
    <SiteShell nav="fortune">
      <main className="reports-page">
        <section className="lp-section">
          <div className="lp-inner my-wrap">
            <h1>{YEAR}년 손 없는 날</h1>
            <p className="lp-lead">이사나 결혼, 개업 날짜를 잡을 때 가장 먼저 찾는 날입니다. 달마다 양력 날짜와 요일로 정리했어요.</p>

            <h2>손 없는 날이란?</h2>
            <p>&lsquo;손&rsquo;은 날짜를 따라 돌아다니며 사람의 일을 방해한다고 전해 오는 귀신입니다. <b>음력으로 끝자리가 9 또는 0인 날(9·10·19·20·29·30일)</b>에는 손이 하늘로 올라가 있어 이사나 큰일을 하기에 무난하다고 여겨 왔습니다.</p>

            <div className="son-grid">
              {months.map((list, i) => (
                <div key={i} className="son-month">
                  <h3>{i + 1}월</h3>
                  <ul>
                    {list.map((x) => (
                      <li key={x.d} className={x.w === 0 || x.w === 6 ? "wk" : ""}>
                        <b>{x.d}일</b> ({WEEK[x.w]}) <small>음력 {x.leap ? "윤" : ""}{x.lm}.{x.ld}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="muted small">양력은 음력 날짜를 만세력 계산으로 바꾼 값입니다. 주말은 붉게 표시했습니다.</p>

            <h2>손 없는 날이면 다 좋은가요?</h2>
            <p>손 없는 날은 <b>하나의 기준일 뿐</b>입니다. 같은 날이라도 이사하는 사람의 띠와 날의 간지가 부딪히면 피하는 것이 전통입니다. 날짜가 겹치면 이삿짐 비용도 오르고 예약이 어려워요. 그래서 사주와 날의 간지를 함께 보고 날을 고르는 &lsquo;택일&rsquo;을 따로 하기도 합니다.</p>
            <div className="son-cta">
              <b>{taekil.name}</b>
              <span>{taekil.summary}</span>
              <a className="lp-cta" href={orderHref("taekil")}>{won(taekil.price)} 신청하기</a>
            </div>
            <p className="muted small"><a href="/today">오늘의 일진 보기 ›</a> · <a href="/manseryeok">무료 만세력 ›</a></p>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
