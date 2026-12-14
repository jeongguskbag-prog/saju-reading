// 감정서 완성 메일(서버 전용). RESEND_API_KEY와 MAIL_FROM이 있을 때만 보낸다.
import { BRAND, REPORT_VALID_DAYS, won } from "./product";
import type { Order } from "./orders";
import { josa } from "./josa";
import { consultLink, REPORT_BONUS_QUESTIONS } from "./consult-copy";
import type { ReportFiles } from "./render";

/** 함께 보낼 파일과 받기 링크(발송 예약을 쓸 때) */
export interface MailFiles {
  files: ReportFiles | null;
  links: { view: string; pdf: string; html: string };
}

export function isMailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
}

const escapeHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ymd = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 9 * 3_600_000); // 한국 시간
  return `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;
};

/** 감정서 완성 메일. 문구는 천기록 안내문을 따른다. */
export function reportEmail(order: Order, url: string, expiresAt: string, extra?: MailFiles) {
  const name = order.input.name?.trim() || "의뢰인";
  const subject = `[${BRAND.name}] 의뢰하신 ${name} 님의 맞춤 감정서가 완성되었습니다`;
  const until = ymd(expiresAt);
  const lead =
    order.productId === "naming"
      ? "의뢰인님의 사주 명식에서 보완할 오행을 찾고, 수리·자원오행·발음오행을 하나하나 맞춰 지은"
      : "의뢰인님의 사주 명식에 깃든 오행의 분포와 대운의 흐름을 정밀하게 계산하고 감정한";
  const attached = Boolean(extra?.files);
  const fileLine = extra
    ? attached
      ? "감정서를 PDF 파일과 HTML 파일로 이 메일에 첨부해 드립니다. 아래 링크에서도 감정서를 열고 파일을 받으실 수 있습니다."
      : "아래 링크에서 감정서를 열고 PDF 파일과 HTML 파일을 받으실 수 있습니다."
    : "아래 링크에서 감정서를 열고 PDF로 저장하실 수 있습니다.";
  const consultUrl = consultLink(url);
  const consultLine = `감정서를 읽고 궁금한 점은 AI 사주 상담으로 이어서 물어보세요. 같은 명식 계산값을 근거로 답하며, 카카오로 로그인해 이 감정서를 '마이'에 넣으면 무료 질문 ${REPORT_BONUS_QUESTIONS}회를 드립니다.`;
  const reviewUrl = `${url}#review`;
  const reviewLine = "감정서를 읽어 보셨다면 솔직한 후기를 남겨 주세요. 결제하신 분만 쓸 수 있고, 이름은 가운데를 가려 첫 화면에 실립니다. 좋은 점뿐 아니라 아쉬운 점도 괜찮습니다.";
  // 990원 한 장 운세를 받은 분께: 열두 달 풀이(신년 운세록)를 낸 990원만큼 깎아 권한다.
  const upsellUrl = new URL("/daangn?p=newyear&c=HANJANG990", url).toString();
  const upsellLine = order.productId === "glance" ? "열두 달을 달마다 자세히 보고 싶으시면 신년 운세록을 권해 드립니다. 방금 내신 990원은 인정해 드려 8,910원에 받으실 수 있습니다." : "";
  const text = `[${BRAND.name}] 의뢰하신 ${name} 님의 맞춤 감정서가 완성되었습니다.

${lead} [${josa(order.orderName, "]이", "]가")} 완성되었습니다.
${fileLine}

${url}
${extra ? `\nPDF 파일 받기: ${extra.links.pdf}\nHTML 파일 받기: ${extra.links.html}\n` : ""}
운(運)은 정해진 종착역이 아니라, 내가 가진 배의 모양과 바다의 조류(潮流)를 아는 지혜입니다.
본 감정서가 의뢰인님의 앞날에 가장 든든한 등대이자 인생의 나침반이 되기를 진심으로 기원합니다.

${consultLine}
AI 상담: ${consultUrl}

${upsellLine ? `${upsellLine}\n신년 운세록 보기: ${upsellUrl}\n\n` : ""}${reviewLine}
후기 남기기: ${reviewUrl}

* 감정서 열람 기간: ${until}까지(결제일로부터 ${REPORT_VALID_DAYS}일). 기간 안에 PDF로 저장해 두세요.
* 본 기록은 의뢰인 고유의 명식 데이터로 작성된 비밀 문서입니다. 링크를 아는 사람은 누구나 열 수 있으니 소중히 보관해 주세요.
* 주문번호 ${order.id} / 결제 금액 ${won(order.amount)}

- 天機錄 운명연구원 배상`;
  const e = escapeHtml;
  const html = `<div style="font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;line-height:1.8;color:#2a2926;max-width:560px;margin:0 auto;padding:8px">
<p style="font-size:13px;letter-spacing:.3em;color:#b0262c;margin:0 0 4px">天 機 錄</p>
<h1 style="font-size:20px;margin:0 0 20px;font-weight:700">의뢰하신 ${e(name)} 님의 맞춤 감정서가 완성되었습니다.</h1>
<p>${e(lead)} <b>[${e(order.orderName)}]</b>${josa(order.orderName, "이", "가").slice(order.orderName.length)} 완성되었습니다. ${e(fileLine)}</p>
<p style="margin:24px 0"><a href="${e(url)}" style="display:inline-block;background:#b0262c;color:#ffffff;padding:14px 26px;border-radius:4px;text-decoration:none;font-weight:700">감정서 열기</a>${
    extra
      ? ` <a href="${e(extra.links.pdf)}" style="display:inline-block;border:1px solid #b0262c;color:#b0262c;padding:13px 18px;border-radius:4px;text-decoration:none;font-weight:700;margin-left:6px">PDF 받기</a> <a href="${e(extra.links.html)}" style="display:inline-block;border:1px solid #b0262c;color:#b0262c;padding:13px 18px;border-radius:4px;text-decoration:none;font-weight:700;margin-left:6px">HTML 받기</a>`
      : ""
  }</p>
<p style="border-left:3px solid #b0262c;padding-left:14px;color:#57544d">운(運)은 정해진 종착역이 아니라,<br>내가 가진 배의 모양과 바다의 조류(潮流)를 아는 지혜입니다.</p>
<p>본 감정서가 의뢰인님의 앞날에 가장 든든한 등대이자 인생의 나침반이 되기를 진심으로 기원합니다.</p>
<p style="background:#f6f1e7;border-radius:6px;padding:12px 14px;font-size:14px">${e(consultLine)}<br><a href="${e(consultUrl)}" style="color:#b0262c;font-weight:700">AI 사주 상담 열기 →</a></p>
${upsellLine ? `<p style="background:#fbeeee;border-radius:6px;padding:12px 14px;font-size:15px">${e(upsellLine)}<br><a href="${e(upsellUrl)}" style="color:#b0262c;font-weight:700">신년 운세록 8,910원에 보기 →</a></p>` : ""}
<p style="font-size:14px;color:#57544d">${e(reviewLine)}<br><a href="${e(reviewUrl)}" style="color:#b0262c;font-weight:700">후기 남기기 →</a></p>
<ul style="font-size:13px;color:#57544d;padding-left:18px">
<li>감정서 열람 기간: <b>${e(until)}까지</b>(결제일로부터 ${REPORT_VALID_DAYS}일). 기간 안에 PDF로 저장해 두세요.</li>
<li>본 기록은 의뢰인 고유의 명식 데이터로 작성된 비밀 문서입니다. 링크를 아는 사람은 누구나 열 수 있으니 소중히 보관해 주세요.</li>
<li>주문번호 ${e(order.id)} · 결제 금액 ${won(order.amount)}</li>
</ul>
<p style="margin-top:24px">- 天機錄 운명연구원 배상</p>
<p style="font-size:12px;color:#7c7870">버튼이 열리지 않으면 이 주소를 복사해 브라우저에 붙여 넣으세요: ${e(url)}</p>
</div>`;
  return { subject, html, text };
}

/** 보냈으면 true. 메일 실패는 결제 흐름을 막지 않는다. */
export async function sendReportEmail(order: Order, url: string, expiresAt: string, extra?: MailFiles, onError?: (message: string) => void): Promise<boolean> {
  if (!isMailEnabled()) {
    onError?.("메일 설정(RESEND_API_KEY·MAIL_FROM) 없음");
    return false;
  }
  const { subject, html, text } = reportEmail(order, url, expiresAt, extra);
  const f = extra?.files;
  const attachments = f
    ? [
        { filename: `${f.baseName}.pdf`, content: f.pdf.toString("base64") },
        { filename: `${f.baseName}.html`, content: Buffer.from(f.html, "utf8").toString("base64") },
      ]
    : undefined;
  try {
    const res = await fetch(`${(process.env.RESEND_API_BASE || "https://api.resend.com").replace(/\/$/, "")}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to: [order.email], subject, html, text, ...(attachments ? { attachments } : {}) }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("메일 발송 실패", res.status, detail);
      onError?.(`Resend ${res.status}: ${detail.slice(0, 300)}`);
    }
    return res.ok;
  } catch (error) {
    console.error("메일 발송 실패", error);
    onError?.(`메일 발송 오류: ${(error as Error).message}`);
    return false;
  }
}
