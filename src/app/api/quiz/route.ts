import { QuizError, answerQuiz, findNaverPost, getQuiz, normalizeBlogUrl } from "@/lib/blog-quiz";
import { clientIp } from "@/lib/rate-limit";
import { getStore, StoreError } from "@/lib/store";
import { ReadingError } from "@/lib/reading";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** 구글 블로그 글 안의 퀴즈 상자가 이 주소를 부른다(다른 사이트에서 부르므로 CORS 허용) */
function cors(request: Request): Record<string, string> {
  const origin = request.headers.get("origin") ?? "";
  const ok = /^https?:\/\/[a-z0-9-]+\.blogspot\.com$/i.test(origin) || /^https:\/\/(www\.)?chungirok\.com$/i.test(origin);
  return ok
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" }
    : {};
}

function fail(request: Request, error: unknown) {
  if (error instanceof QuizError) return Response.json({ error: error.message }, { status: error.status, headers: cors(request) });
  if (error instanceof ReadingError || error instanceof StoreError) {
    return Response.json({ error: "잠시 뒤 다시 시도해 주세요." }, { status: 503, headers: cors(request) });
  }
  console.error("퀴즈 처리 실패", error);
  return Response.json({ error: "잠시 뒤 다시 시도해 주세요." }, { status: 500, headers: cors(request) });
}

async function resolveUrl(p: { u?: unknown; b?: unknown; t?: unknown }): Promise<string> {
  if (p.u) {
    const url = normalizeBlogUrl(p.u);
    if (!url) throw new QuizError("퀴즈 이벤트가 있는 글이 아닙니다.");
    return url;
  }
  return findNaverPost(p.b, p.t);
}

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: cors(request) });
}

/** 퀴즈 불러오기: ?u=<구글 블로그 글 주소> 또는 ?b=<네이버 블로그 ID>&t=<글 제목> */
export async function GET(request: Request) {
  if (!getStore()) return Response.json({ error: "지금은 퀴즈를 열 수 없습니다." }, { status: 503, headers: cors(request) });
  const q = new URL(request.url).searchParams;
  try {
    const store = getStore()!;
    const hour = new Date().toISOString().slice(0, 13);
    if ((await store.incr(`quiz-rate:${clientIp(request.headers)}:${hour}`, 3600)) > 60) {
      throw new QuizError("잠시 뒤 다시 시도해 주세요.", 429);
    }
    const url = await resolveUrl({ u: q.get("u"), b: q.get("b"), t: q.get("t") });
    return Response.json(await getQuiz(url), { headers: cors(request) });
  } catch (error) {
    return fail(request, error);
  }
}

/** 답 확인: { u, choice } → 맞으면 1회용 쿠폰 */
export async function POST(request: Request) {
  if (!getStore()) return Response.json({ error: "지금은 퀴즈를 열 수 없습니다." }, { status: 503, headers: cors(request) });
  const body = (await request.json().catch(() => null)) as { u?: unknown; choice?: unknown } | null;
  try {
    const url = normalizeBlogUrl(body?.u);
    if (!url) throw new QuizError("퀴즈 주소가 올바르지 않습니다.");
    return Response.json(await answerQuiz(url, body?.choice, clientIp(request.headers)), { headers: cors(request) });
  } catch (error) {
    return fail(request, error);
  }
}
