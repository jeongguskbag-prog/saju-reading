// 블로그 끝 퀴즈 → 맞히면 1회용 할인 쿠폰 (2026-12-07 사장님 요청)
// - 퀴즈는 서버가 블로그 글을 직접 읽고 AI로 한 문제(보기 3개)를 만들어 저장한다. 정답은 서버에만 있다.
// - 구글 블로그(*.blogspot.com, 글에 data-chungirok-quiz 표시가 있는 글)와 네이버 블로그(정해 둔 블로그 ID, RSS에서 제목으로 찾음)만.
// - 정답이면 그 사람만 쓸 1회용 쿠폰(기본 20%, 30일)을 새로 만든다. 같은 기기(IP)는 하루 1장, 한 달 전체 100장까지.
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { createCoupon } from "./coupon";
import { requireStore } from "./store";
import { writeJson } from "./extras/ai";

export class QuizError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

export const NAVER_BLOGS = ["pjk6322ko", "hot-issue-note"];
const MARK = "data-chungirok-quiz";
const KEEP = 60 * 60 * 24 * 400;

export interface Quiz {
  url: string;
  title: string;
  question: string;
  options: string[];
  answer: number;
  explain: string;
  createdAt: string;
}

export type PublicQuiz = Pick<Quiz, "url" | "title" | "question" | "options">;

const num = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
};
export const quizSettings = () => ({
  percent: Math.min(50, num("QUIZ_COUPON_PERCENT", 20)),
  monthly: num("QUIZ_MONTHLY_LIMIT", 100),
  days: num("QUIZ_COUPON_DAYS", 30),
});

/** 블로그 주소를 한 가지 모양으로 (구글 블로그의 ?m=1·#… 같은 꼬리 제거) */
export function normalizeBlogUrl(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length > 400) return null;
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.toLowerCase();
  if (/^[a-z0-9-]+\.blogspot\.com$/.test(host) && /^\/\d{4}\/\d{2}\/[^/]+\.html$/.test(u.pathname)) {
    return `https://${host}${u.pathname}`;
  }
  const m = u.pathname.match(/^\/([a-z0-9_-]+)\/(\d{6,})$/i);
  if ((host === "blog.naver.com" || host === "m.blog.naver.com") && m && NAVER_BLOGS.includes(m[1].toLowerCase())) {
    return `https://blog.naver.com/${m[1].toLowerCase()}/${m[2]}`;
  }
  return null;
}

const quizKey = (url: string) => `quiz:${createHash("sha256").update(url).digest("hex").slice(0, 32)}`;

/** HTML → 읽을 글자만 */
export function textOf(html: string): string {
  return html
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|div|h\d|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; chungirok-quiz/1.0)" },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  }).catch(() => null);
  if (!res || !res.ok) throw new QuizError("블로그 글을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.", 502);
  return res.text();
}

/** 글 제목과 본문 글자 */
async function readPost(url: string): Promise<{ title: string; body: string }> {
  if (url.includes(".blogspot.com/")) {
    const html = await fetchText(url);
    if (!html.includes(MARK)) throw new QuizError("퀴즈 이벤트가 있는 글이 아닙니다.", 404);
    const title = textOf(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").split(/\s*[:|]\s*/)[0];
    const start = html.search(/class=["'][^"']*post-body/i);
    const end = html.search(/class=["'][^"']*post-footer/i);
    const part = start >= 0 ? html.slice(start, end > start ? end : undefined) : html;
    return { title, body: textOf(part.replace(/<div[^>]*data-chungirok-quiz[\s\S]*$/i, "")) };
  }
  const [, blogId, logNo] = url.match(/blog\.naver\.com\/([^/]+)\/(\d+)/) ?? [];
  const html = await fetchText(`https://m.blog.naver.com/PostView.naver?blogId=${blogId}&logNo=${logNo}`);
  const title = textOf(html.match(/<meta property="og:title" content="([^"]*)"/i)?.[1] ?? "");
  const start = html.search(/se-main-container|post_ct/i);
  return { title, body: textOf(start >= 0 ? html.slice(start) : html) };
}

/** 네이버: 블로그 ID와 글 제목으로 글 주소 찾기(RSS 최근 글에서) */
export async function findNaverPost(blogId: unknown, title: unknown): Promise<string> {
  const id = typeof blogId === "string" ? blogId.toLowerCase() : "";
  if (!NAVER_BLOGS.includes(id) || typeof title !== "string" || !title.trim()) throw new QuizError("퀴즈 주소가 올바르지 않습니다.");
  const squash = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&[a-z#0-9]+;/gi, "").replace(/[^0-9A-Za-z가-힣]/g, "");
  const want = squash(title);
  const xml = await fetchText(`https://rss.blog.naver.com/${id}.xml`);
  for (const item of xml.split(/<item>/i).slice(1)) {
    const t = item.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "";
    const link = item.match(/<link>([\s\S]*?)<\/link>/i)?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, "").trim() ?? "";
    if (want && squash(t) === want) {
      const url = normalizeBlogUrl(link.split("?")[0]);
      if (url) return url;
    }
  }
  throw new QuizError("아직 글이 블로그에 반영되지 않았어요. 잠시 뒤 다시 열어 주세요.", 404);
}

const QuizZ = z.object({
  question: z.string().min(5).max(120),
  options: z.array(z.string().min(1).max(40)).length(3),
  answer: z.number().int().min(0).max(2),
  explain: z.string().max(160),
});

async function makeQuiz(url: string): Promise<Quiz> {
  const { title, body } = await readPost(url);
  if (body.length < 300) throw new QuizError("글 내용을 읽지 못했습니다.", 502);
  const q = await writeJson({
    label: "블로그 퀴즈",
    maxTokens: 1500,
    // 2026-12-14 사용자: 퀴즈가 너무 늦게 열림 → 짧은 문제 1개라 빠른 모델·낮은 생각 깊이로
    model: process.env.QUIZ_MODEL || "claude-sonnet-5-5",
    effort: "low",
    system:
      "블로그 글을 끝까지 읽은 사람만 맞힐 수 있는 객관식 문제 1개를 만듭니다. 규칙: 정답은 본문에 분명히 적힌 사실(숫자·이름·방법) 하나. " +
      "보기는 3개, 짧게(20자 안팎), 오답도 그럴듯하지만 본문과 확실히 다름. 말장난·함정·애매한 문제 금지. 본문에 없는 내용 금지. " +
      "explain은 정답 근거를 본문 기준으로 한 문장. 쉬운 한국어 존댓말.",
    user: `글 제목: ${title}\n\n본문:\n${body.slice(0, 7000)}`,
    schema: {
      type: "object",
      properties: {
        question: { type: "string" },
        options: { type: "array", items: { type: "string" } },
        answer: { type: "integer", description: "정답 보기 번호(0부터)" },
        explain: { type: "string" },
      },
      required: ["question", "options", "answer", "explain"],
      additionalProperties: false,
    },
    zod: QuizZ,
  });
  return { url, title, ...q, createdAt: new Date().toISOString() };
}

/** 퀴즈 가져오기(없으면 만들어 저장). 정답은 빼고 돌려준다. */
export async function getQuiz(url: string): Promise<PublicQuiz> {
  const store = requireStore();
  let quiz = await store.get<Quiz>(quizKey(url));
  if (!quiz) {
    // 같은 글에 동시에 여러 사람이 들어와도 AI는 한 번만 부르게 잠깐 잠금
    if (!(await store.setIfAbsent(`${quizKey(url)}:lock`, 1, 60))) {
      await new Promise((r) => setTimeout(r, 4000));
      quiz = await store.get<Quiz>(quizKey(url));
      if (!quiz) throw new QuizError("퀴즈를 준비하고 있어요. 잠시 뒤 다시 열어 주세요.", 503);
    } else {
      try {
        quiz = await makeQuiz(url);
        await store.set(quizKey(url), quiz, KEEP);
      } finally {
        await store.del(`${quizKey(url)}:lock`).catch(() => undefined);
      }
    }
  }
  return { url: quiz.url, title: quiz.title, question: quiz.question, options: quiz.options };
}

const kst = (now: Date) => new Date(now.getTime() + 9 * 3_600_000).toISOString();

export type AnswerResult =
  | { correct: false; message: string }
  | { correct: true; message: string; explain: string; code?: string; percent?: number; expires?: string };

/** 답 확인 → 맞으면 1회용 쿠폰 */
export async function answerQuiz(url: string, choice: unknown, ip: string, now = new Date()): Promise<AnswerResult> {
  const store = requireStore();
  const quiz = await store.get<Quiz>(quizKey(url));
  if (!quiz) throw new QuizError("퀴즈를 먼저 불러와 주세요.", 404);
  const day = kst(now).slice(0, 10);
  const ipTag = createHash("sha256").update(ip).digest("hex").slice(0, 16);
  if ((await store.incr(`quiz-try:${quizKey(url)}:${ipTag}:${day}`, 86_400)) > 5) {
    throw new QuizError("오늘은 도전 횟수를 다 썼어요. 내일 다시 도전해 주세요.", 429);
  }
  if (Number(choice) !== quiz.answer) return { correct: false, message: "아쉬워요! 본문을 한 번 더 읽고 다시 골라 보세요." };

  const s = quizSettings();
  const winKey = `quiz-win:${ipTag}:${day}`;
  const prev = await store.get<{ code: string; expires: string }>(winKey);
  if (prev) return { correct: true, message: "정답이에요! 오늘 받은 쿠폰을 다시 보여 드릴게요.", explain: quiz.explain, ...prev, percent: s.percent };
  const month = day.slice(0, 7);
  if ((await store.incr(`quiz-issued:${month}`, 60 * 60 * 24 * 40)) > s.monthly) {
    return { correct: true, message: "정답이에요! 다만 이번 달 쿠폰이 모두 나갔어요. 다음 달 1일에 다시 도전해 주세요.", explain: quiz.explain };
  }
  const expiresDay = kst(new Date(now.getTime() + s.days * 86_400_000)).slice(0, 10);
  for (let i = 0; i < 3; i++) {
    const code = "Q" + randomBytes(5).toString("hex").toUpperCase().slice(0, 7);
    try {
      await createCoupon({ code, percent: s.percent, maxUses: 1, expiresAt: expiresDay, note: `블로그 퀴즈 ${quiz.title}`.slice(0, 60) }, now);
      await store.set(winKey, { code, expires: expiresDay }, 86_400);
      return { correct: true, message: "정답이에요! 🎉 할인 쿠폰을 드려요.", explain: quiz.explain, code, percent: s.percent, expires: expiresDay };
    } catch {
      // 드물게 같은 코드가 있으면 다시 만든다
    }
  }
  throw new QuizError("쿠폰을 만들지 못했습니다. 잠시 뒤 다시 시도해 주세요.", 503);
}


/** 2026-12-14: 독자가 열기 전에 새 글 퀴즈를 미리 만들어 둠(크론이 30분마다) → 독자는 바로 열림 */
export async function warmNaverQuizzes(perBlog = 4): Promise<{ made: string[]; skipped: number; failed: string[] }> {
  const store = requireStore();
  const out = { made: [] as string[], skipped: 0, failed: [] as string[] };
  for (const id of NAVER_BLOGS) {
    let xml = "";
    try {
      xml = await fetchText(`https://rss.blog.naver.com/${id}.xml`);
    } catch {
      out.failed.push(`${id} RSS`);
      continue;
    }
    for (const item of xml.split(/<item>/i).slice(1, 1 + perBlog)) {
      const link = item.match(/<link>([\s\S]*?)<\/link>/i)?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, "").trim() ?? "";
      const url = normalizeBlogUrl(link.split("?")[0]);
      if (!url) continue;
      if (await store.get<Quiz>(quizKey(url))) {
        out.skipped++;
        continue;
      }
      try {
        const quiz = await makeQuiz(url);
        await store.set(quizKey(url), quiz, KEEP);
        out.made.push(quiz.title);
      } catch {
        out.failed.push(url);
      }
    }
  }
  return out;
}
