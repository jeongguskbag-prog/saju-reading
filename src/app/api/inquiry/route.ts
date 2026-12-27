import { clientIp } from "@/lib/rate-limit";
import { InquiryError, createInquiry, listInquiryRows } from "@/lib/inquiry";
import { memberFromRequest } from "@/lib/member";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

/** 목록(내용 없음). 로그인했다면 내가 쓴 글에 표시가 붙는다. */
export async function GET(request: Request) {
  const member = await memberFromRequest(request).catch(() => null);
  return Response.json({ rows: await listInquiryRows(50, member?.id) });
}

/** 글쓰기(카카오 로그인한 회원): { title, text, contact? }. 같은 기기에서 1시간에 5건까지. */
export async function POST(request: Request) {
  const store = getStore();
  if (!store) return Response.json({ error: "지금은 글을 받을 수 없습니다. 이메일로 문의해 주세요." }, { status: 503 });
  const member = await memberFromRequest(request).catch(() => null);
  if (!member) return Response.json({ error: "카카오로 로그인한 뒤에 글을 남길 수 있어요." }, { status: 401 });
  const hour = new Date().toISOString().slice(0, 13);
  if ((await store.incr(`inquiry-rate:${clientIp(request.headers)}:${hour}`, 3600)) > 5) {
    return Response.json({ error: "글을 너무 많이 남기셨어요. 잠시 뒤 다시 시도해 주세요." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  try {
    const { id } = await createInquiry(member, body ?? {});
    return Response.json({ ok: true, id });
  } catch (error) {
    if (error instanceof InquiryError) return Response.json({ error: error.message }, { status: error.status });
    console.error(error);
    return Response.json({ error: "글을 저장하지 못했습니다." }, { status: 500 });
  }
}
