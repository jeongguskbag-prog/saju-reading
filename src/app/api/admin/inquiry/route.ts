import { cookies } from "next/headers";
import { ADMIN_COOKIE, checkAdminSession } from "@/lib/admin";
import { InquiryError, deleteInquiryAsAdmin, replyInquiry } from "@/lib/inquiry";

export const dynamic = "force-dynamic";

/** 관리자: 답변 달기·고치기 { id, reply } / 지우기 { id, remove: true } */
export async function POST(request: Request) {
  if (!checkAdminSession((await cookies()).get(ADMIN_COOKIE)?.value)) return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { id?: unknown; reply?: unknown; remove?: unknown } | null;
  try {
    if (body?.remove === true) await deleteInquiryAsAdmin(String(body?.id ?? ""));
    else await replyInquiry(String(body?.id ?? ""), body?.reply);
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof InquiryError) return Response.json({ error: error.message }, { status: error.status });
    console.error(error);
    return Response.json({ error: "저장하지 못했습니다." }, { status: 500 });
  }
}
