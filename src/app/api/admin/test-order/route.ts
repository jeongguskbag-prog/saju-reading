import { cookies } from "next/headers";
import { ADMIN_COOKIE, checkAdminSession } from "@/lib/admin";
import { markTestOrdersInBulk, setTestOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

/**
 * 관리자: 시험 주문 표시.
 * { orderId, test } 한 건을 시험 주문으로 표시(true)하거나 되돌림(false), { bulk: true } 시험 쿠폰·심사용 주문을 한꺼번에 표시.
 * 표시는 관리 화면 목록·건수·금액·CSV에서만 뺀다. 주문·감정서·손님 화면은 그대로다.
 */
export async function POST(request: Request) {
  if (!checkAdminSession((await cookies()).get(ADMIN_COOKIE)?.value)) return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { orderId?: unknown; test?: unknown; bulk?: unknown } | null;
  if (body?.bulk === true) return Response.json({ ok: true, count: await markTestOrdersInBulk() });
  const ok = await setTestOrder(String(body?.orderId ?? ""), body?.test !== false);
  return ok ? Response.json({ ok: true }) : Response.json({ error: "주문을 찾지 못했습니다." }, { status: 404 });
}
