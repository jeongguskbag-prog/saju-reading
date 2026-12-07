// 매일 아침 '오늘의 타로' 메일(서버 전용). 수신에 동의한 회원에게만 보낸다.
// 광고성 정보로 볼 수 있어 제목에 (광고)를 달고, 메일마다 한 번에 수신을 거부할 수 있는 링크를 넣는다.
// 같은 날 한 회원에게 두 번 보내지 않는다(daily-tarot-sent:YYYY-MM-DD:회원번호). 오전 8시 이후에만 보낸다.
import { createHash, createHmac } from "node:crypto";
import { DAILY_TAROT_SUBS, getMember, type Member } from "./member";
import { isMailEnabled } from "./mail";
import { BRAND, BUSINESS } from "./product";
import { requireStore } from "./store";
import { TAROT, type TarotCard } from "./tarot";

const KST = 9 * 3_600_000;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function secret(): string {
  return process.env.MEMBER_SESSION_SECRET || process.env.RENDER_SECRET || "local-monthly";
}

export const unsubscribeDailySig = (memberId: string) =>
  createHmac("sha256", secret()).update(`daily-tarot-unsub:${memberId}`).digest("base64url").slice(0, 24);

export const unsubscribeDailyUrl = (origin: string, memberId: string) =>
  `${origin}/api/daily-tarot/unsubscribe?m=${encodeURIComponent(memberId)}&s=${unsubscribeDailySig(memberId)}`;

/** 오늘(한국 시간) YYYY-MM-DD */
export const kstDate = (now = new Date()) => new Date(now.getTime() + KST).toISOString().slice(0, 10);

/** 회원·날짜마다 정해지는 오늘의 카드(같은 날엔 늘 같은 카드) */
export function dailyCardIndex(memberId: string, date: string): number {
  const h = createHash("sha256").update(`tarot:${memberId}:${date}`).digest();
  return h.readUInt32BE(0) % TAROT.length;
}

export function dailyTarotMail(member: Member, origin: string, now = new Date()): { to: string; subject: string; html: string; text: string } | null {
  if (!member.dailyTarot) return null;
  const date = kstDate(now);
  const card: TarotCard = TAROT[dailyCardIndex(member.id, date)];
  const [, mm, dd] = date.split("-").map(Number);
  const name = member.nickname || "회원";
  const unsub = unsubscribeDailyUrl(origin, member.id);
  const more = `${origin}/tarot/ai`;
  const img = `${origin}${card.img}`;
  const subject = `(광고) [${BRAND.name}] ${mm}월 ${dd}일 오늘의 타로 — ${card.ko}`;
  const text = [
    `${name} 님의 ${mm}월 ${dd}일 오늘의 타로`,
    `${card.ko} (${card.name}) · ${card.keywords.join(", ")}`,
    "",
    card.today,
    `연애: ${card.love}`,
    `일·돈: ${card.work}`,
    `오늘의 한마디: ${card.advice}`,
    "",
    `궁금한 고민을 AI 타로에게 물어보기: ${more}`,
    "",
    `타로는 재미와 마음 정리를 위한 참고용이며, 일어날 일을 단정하지 않습니다.`,
    `이 메일은 ${BRAND.name} 마이에서 '오늘의 타로 메일 받기'에 동의하신 분께 보내 드립니다.`,
    `수신 거부: ${unsub}`,
    `${BUSINESS.companyName || BRAND.name} · ${BUSINESS.email}`,
  ].join("\n");
  const html = `<div style="font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;max-width:560px;margin:0 auto;color:#2a2620;line-height:1.75">
<p style="font-size:13px;color:#b0262c;letter-spacing:.08em;margin:0 0 6px">${esc(BRAND.name)} · 오늘의 타로</p>
<h1 style="font-size:21px;margin:0 0 14px">${esc(name)} 님의 ${mm}월 ${dd}일</h1>
<p style="text-align:center;margin:0 0 12px"><img src="${esc(img)}" alt="${esc(card.ko)} 카드" width="200" style="max-width:60%;height:auto;border-radius:10px"></p>
<p style="text-align:center;font-size:20px;font-weight:700;margin:0 0 4px">${esc(card.ko)}</p>
<p style="text-align:center;font-size:14px;color:#7a7266;margin:0 0 16px">${esc(card.keywords.join(" · "))}</p>
<p style="font-size:17px;margin:0 0 12px">${esc(card.today)}</p>
<p style="font-size:16px;margin:0 0 6px"><b>💗 연애</b> ${esc(card.love)}</p>
<p style="font-size:16px;margin:0 0 6px"><b>💼 일·돈</b> ${esc(card.work)}</p>
<p style="font-size:16px;margin:0 0 16px;background:#f6f1e7;border-radius:8px;padding:10px 12px"><b>오늘의 한마디</b><br>${esc(card.advice)}</p>
<p style="margin:20px 0"><a href="${esc(more)}" style="display:inline-block;background:#b0262c;color:#fff;text-decoration:none;border-radius:10px;padding:12px 18px;font-weight:700">내 고민 AI 타로에게 물어보기</a></p>
<p style="font-size:12px;color:#9a978d;margin:24px 0 0">타로는 재미와 마음 정리를 위한 참고용이며, 일어날 일을 단정하지 않습니다. 이 메일은 ${esc(BRAND.name)} 마이에서 &lsquo;오늘의 타로 메일 받기&rsquo;에 동의하신 분께 보내 드립니다. 더 받지 않으시려면 <a href="${esc(unsub)}" style="color:#9a978d">수신 거부</a>를 눌러 주세요.<br>${esc(BUSINESS.companyName || BRAND.name)} · ${esc(BUSINESS.email)}</p>
</div>`;
  return { to: member.dailyTarot.email, subject, html, text };
}

async function sendOne(mail: { to: string; subject: string; html: string; text: string }, unsub: string): Promise<boolean> {
  const res = await fetch(`${(process.env.RESEND_API_BASE || "https://api.resend.com").replace(/\/$/, "")}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text, headers: { "List-Unsubscribe": `<${unsub}>` } }),
  }).catch(() => null);
  return Boolean(res?.ok);
}

export interface DailyRun {
  date: string;
  at: string;
  sent: number;
  skipped: number;
  failed: number;
  done: boolean;
}

export const DAILY_RUN_KEY = "daily-tarot-run:last";

/** 오늘 아직 안 받은 동의 회원에게 보낸다. 한국 시간 오전 8시 전에는 보내지 않는다(광고성 메일 야간 제한). */
export async function sendDailyTarotMails(origin: string, now = new Date(), deadlineMs = 720_000): Promise<DailyRun> {
  const store = requireStore();
  const date = kstDate(now);
  const run: DailyRun = { date, at: now.toISOString(), sent: 0, skipped: 0, failed: 0, done: true };
  const hour = new Date(now.getTime() + KST).getUTCHours();
  if (!isMailEnabled() || hour < 8 || hour >= 21) {
    run.done = false;
    return run;
  }
  const started = Date.now();
  const ids = [...new Set(await store.listRange(DAILY_TAROT_SUBS, 0, 9999))];
  for (const id of ids) {
    if (Date.now() - started > deadlineMs) {
      run.done = false;
      break;
    }
    const member = await getMember(id).catch(() => null);
    const mail = member ? dailyTarotMail(member, origin, now) : null;
    if (!member || !mail) {
      run.skipped++;
      continue;
    }
    if (!(await store.setIfAbsent(`daily-tarot-sent:${date}:${id}`, now.toISOString(), 60 * 60 * 36))) {
      run.skipped++;
      continue;
    }
    if (run.sent + run.failed > 0) await new Promise((r) => setTimeout(r, Number(process.env.MONTHLY_MAIL_GAP_MS ?? 600)));
    if (await sendOne(mail, unsubscribeDailyUrl(origin, id))) run.sent++;
    else {
      run.failed++;
      await store.del(`daily-tarot-sent:${date}:${id}`);
    }
  }
  const prev = await store.get<DailyRun>(DAILY_RUN_KEY);
  const total = prev?.date === date ? { ...run, sent: prev.sent + run.sent, failed: prev.failed + run.failed } : run;
  await store.set(DAILY_RUN_KEY, total, 60 * 60 * 24 * 10);
  return total;
}
