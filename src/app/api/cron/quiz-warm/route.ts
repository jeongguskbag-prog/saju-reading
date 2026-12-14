import { cookies } from "next/headers";
import { ADMIN_COOKIE, checkAdminSession } from "@/lib/admin";
import { warmNaverQuizzes } from "@/lib/blog-quiz";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** 네이버 블로그 새 글의 퀴즈를 미리 만들어 둠 (Vercel Cron, CRON_SECRET 확인) — 독자가 글 끝 버튼을 누르면 바로 열리게 */
export async function GET(request: Request) {
  const cron = process.env.CRON_SECRET;
  const byCron = Boolean(cron) && request.headers.get("authorization") === `Bearer ${cron}`;
  const byAdmin = checkAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
  if (!byCron && !byAdmin) return Response.json({ error: "권한이 없습니다." }, { status: 401 });
  return Response.json(await warmNaverQuizzes());
}
