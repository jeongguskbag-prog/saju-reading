import { InquiryError, deleteInquiry, openInquiry } from "@/lib/inquiry";
import { memberFromRequest } from "@/lib/member";

export const dynamic = "force-dynamic";

function fail(error: unknown) {
  if (error instanceof InquiryError) return Response.json({ error: error.message }, { status: error.status });
  console.error(error);
  return Response.json({ error: "처리하지 못했습니다." }, { status: 500 });
}

/** 내 글 열기(로그인한 본인만): { id } */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  try {
    const member = await memberFromRequest(request).catch(() => null);
    return Response.json({ inquiry: await openInquiry(String(body?.id ?? ""), member?.id) });
  } catch (error) {
    return fail(error);
  }
}

/** 내 글 지우기: { id } */
export async function DELETE(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  try {
    const member = await memberFromRequest(request).catch(() => null);
    await deleteInquiry(String(body?.id ?? ""), member?.id);
    return Response.json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
