// 첫 화면(한국어)의 "함께 보는 감정서": 궁합·신년 운세·택일·주역 점·자미두수. 아직 준비 중인 것은 준비 중으로만 보여 준다.
import { EXTRA_ORDER, orderHref, planImgStyle, PRODUCT_INCLUDES, PRODUCTS, QUICK_ORDER_IDS, won, withProductYears } from "@/lib/product";
import { productPageHref } from "@/lib/product-pages";
import { releaseMinutes, waitLabel } from "@/lib/release";

const DETAIL: Record<(typeof EXTRA_ORDER)[number], { hanja: string; how: string }> = {
  gunghap: { hanja: "緣分錄", how: "두 분의 생년월일시를 받아 각각 명식을 세우고, 일간·배우자 자리·띠의 합충과 오행 보완, 대운 동행을 함께 봅니다." },
  newyear: { hanja: "新年錄", how: "고르신 해의 간지를 내 명식과 대운에 겹쳐 보고, 삼재 여부와 열두 달 월운으로 달마다 할 일을 정리합니다." },
  taekil: { hanja: "擇日錄", how: "정한 기간의 날마다 간지를 세워, 의뢰인 사주와의 합충과 전통 길흉일을 함께 따져 좋은 날을 고릅니다." },
  iching: { hanja: "周易占", how: "물음 하나를 받아 시초점의 확률로 여섯 효를 얻고, 본괘·변효·지괘의 괘사와 효사로 풀어 드립니다." },
  glance: { hanja: "一張運", how: "다음 해 세운을 내 명식에 겹쳐 한 해의 흐름, 연애·재물·일 한 줄씩, 좋은 달과 살필 달을 열두 달 표와 분기별 전략까지 담아 A4 약 12~14쪽으로 드립니다. 결제 후 약 5분 뒤 받아 보실 수 있습니다." },
  money: { hanja: "財物運", how: "재성·식상·비겁의 수와 자리를 계산하고, 앞으로 3년과 지금·다음 대운에서 재물이 드는 때를 골라 짧게 풀어 드립니다." },
  career: { hanja: "職業運", how: "격국·관성·인성을 계산하고, 앞으로 3년과 지금·다음 대운에서 일이 풀리는 때를 골라 짧게 풀어 드립니다." },
  love: { hanja: "戀愛運", how: "배우자성·배우자 자리·도화를 계산하고, 앞으로 3년 동안 인연이 드는 해와 달을 골라 짧게 풀어 드립니다." },
  ziwei: { hanja: "紫微斗數", how: "음력 생년월일시로 열두 궁에 자미성·천부성 등 별을 배치한 명반을 세우고, 궁마다 풀어 드립니다." },
};

export default function ExtraProducts({ years, checkoutOpen, formHref = "#saju-form" }: { years: [number, number]; checkoutOpen: boolean; formHref?: string }) {
  return (
    <div className="lp-extras" id="extras">
      <h3 className="lp-extras-h">함께 보는 감정서</h3>
      <p className="lp-lead">사주 감정서 밖의 전통 술수도 같은 방식으로, 실제 계산에 바탕을 두고 씁니다.</p>
      <div className="lp-products">
        {EXTRA_ORDER.map((id) => {
          const p = PRODUCTS[id];
          return (
            <div key={id} className={`lp-plan${p.available ? "" : " soon"}`} style={planImgStyle(id)}>
              <div className="lp-plan-img" aria-hidden />
              <h3>
                {p.name.replace(/^천기록 /, "")} <small className="lp-hanja">{DETAIL[id].hanja}</small>
              </h3>
              <p className="lp-price">{won(p.price)}</p>
              {p.available && <p className="lp-wait">⏳ 결제 후 약 {waitLabel(releaseMinutes(id))} 뒤 발송 · 미리보기는 바로</p>}
              <p className="lp-plan-sum">{withProductYears(p.summary, years)}</p>
              <p className="lp-plan-parts">{DETAIL[id].how}</p>
              {PRODUCT_INCLUDES[id] && (
                <ul className="lp-inc" aria-label="들어가는 내용">
                  {PRODUCT_INCLUDES[id]!.map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
              {p.available && <a className="lp-more" href={productPageHref(id)}>{p.name.replace(/^천기록 /, "")} 자세히 보기 ›</a>}
              {p.available ? (
                checkoutOpen ? (
                  <a className="lp-cta-ghost" href={formHref.startsWith("/") || QUICK_ORDER_IDS.includes(id) ? orderHref(id) : formHref}>
                    신청하기
                  </a>
                ) : (
                  <p className="lp-soon">정식 오픈 준비 중</p>
                )
              ) : (
                <p className="lp-soon">준비 중</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
