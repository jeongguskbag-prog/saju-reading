// QStash가 감정서 발송 이틀 뒤에 부르는 곳: 후기를 아직 안 남긴 손님께 후기 요청 문자를 한 번만 보낸다.
import { verifyQstash } from "@/lib/delivery";
import { getReport } from "@/lib/orders";
import { getReviewByOrder } from "@/lib/reviews";
import { isSmsEnabled, solapiSend } from "@/lib/sms";
import { getStore } from "@/lib/store";
import { BRAND } from "@/lib/product";
import { originFrom } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.text();
  const origin = originFrom(request.headers);
  if (!(await verifyQstash(request.headers.get("upstash-signature"), body, `${origin}/api/review-ask`))) {
    return Response.json({ error: "서명이 맞지 않습니다." }, { status: 401 });
  }
  let token: unknown;
  try {
    token = (JSON.parse(body) as { token?: unknown }).token;
  } catch {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  if (typeof token !== "string") return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });

  const report = await getReport(token);
  if (!report || report.expired) return Response.json({ status: "skipped" });
  const o = report.order;
  if (o.status !== "paid" || o.testOrder || o.reviewTest || !o.phone || !isSmsEnabled()) return Response.json({ status: "skipped" });
  if (await getReviewByOrder(o.id)) return Response.json({ status: "reviewed" });
  // 주문당 한 번만(재시도로 두 번 가지 않게)
  const first = await getStore()?.setIfAbsent(`review-ask:${o.id}`, new Date().toISOString(), 60 * 60 * 24 * 90);
  if (!first) return Response.json({ status: "already" });

  const name = o.input.name?.trim() || "의뢰인";
  const text = `[${BRAND.name}] ${name} 님, 감정서는 잘 읽어 보셨나요?
괜찮으셨다면 솔직한 후기를 한 줄만 남겨 주세요. 아쉬운 점도 괜찮습니다.
${origin}/r/${token}#review`;
  const sent = await solapiSend([{ to: o.phone, from: process.env.SMS_FROM!.replace(/\D/g, ""), text, subject: `[${BRAND.name}] 후기 부탁드립니다`, autoTypeDetect: true }]);
  if (!sent) await getStore()?.del(`review-ask:${o.id}`).catch(() => {});
  return sent ? Response.json({ status: "sent" }) : Response.json({ status: "failed" }, { status: 500 });
}
