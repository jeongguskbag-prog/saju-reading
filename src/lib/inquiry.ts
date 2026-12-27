// 문의 게시판(서버 전용). 카카오로 로그인한 회원이면 결제하지 않아도 글을 쓸 수 있다.
// 목록에는 제목·날짜·답변 여부만 보이고, 내용과 답변은 쓴 본인(로그인)과 관리자만 볼 수 있다(비밀글).
import { randomBytes } from "node:crypto";
import { getStore, requireStore } from "./store";

export class InquiryError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export interface Inquiry {
  id: string;
  title: string;
  text: string;
  name: string;
  /** 답변이 급할 때 연락드릴 곳(선택). 관리 화면에만 보인다. */
  contact?: string;
  /** 글쓴이(회원 번호). 본인만 내용과 답변을 열 수 있다. */
  memberId: string;
  createdAt: string;
  reply?: string;
  repliedAt?: string;
}

/** 목록에 보이는 정보 */
export interface InquiryRow {
  id: string;
  title: string;
  name: string;
  createdAt: string;
  answered: boolean;
  /** 지금 로그인한 회원이 쓴 글 */
  mine: boolean;
}

const key = (id: string) => `inquiry:${id}`;
export const INQUIRY_INDEX = "inquiries:all";
export const LIMITS = { titleMin: 2, titleMax: 40, textMin: 5, textMax: 1000, replyMax: 2000 } as const;

function clean(raw: unknown, multiline = false): string {
  const s = String(raw ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n");
  return (multiline ? s.replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ")).trim();
}

/** 이름 가운데를 가린다: 박정구 → 박*구, 김민 → 김*. 비우면 '손님'. */
export function maskAuthor(raw: string): string {
  const chars = [...raw.replace(/\s+/g, "")];
  if (chars.length === 0) return "손님";
  if (chars.length <= 2) return `${chars[0]}*`;
  return `${chars[0]}${"*".repeat(chars.length - 2)}${chars[chars.length - 1]}`;
}

export async function createInquiry(
  member: { id: string; nickname: string },
  input: { title?: unknown; text?: unknown; contact?: unknown },
  now = new Date(),
): Promise<{ id: string }> {
  const title = clean(input.title);
  const text = clean(input.text, true);
  const name = clean(member.nickname).slice(0, 20);
  const contact = clean(input.contact).slice(0, 60);
  const len = (s: string) => [...s].length;
  if (len(title) < LIMITS.titleMin || len(title) > LIMITS.titleMax) throw new InquiryError(`제목은 ${LIMITS.titleMin}~${LIMITS.titleMax}자로 적어 주세요.`);
  if (len(text) < LIMITS.textMin) throw new InquiryError(`내용을 ${LIMITS.textMin}자 이상 적어 주세요.`);
  if (len(text) > LIMITS.textMax) throw new InquiryError(`내용은 ${LIMITS.textMax}자까지 적을 수 있습니다.`);
  const store = requireStore();
  const id = randomBytes(4).toString("hex");
  const inquiry: Inquiry = {
    id,
    title,
    text,
    name,
    ...(contact ? { contact } : {}),
    memberId: member.id,
    createdAt: now.toISOString(),
  };
  await store.set(key(id), inquiry);
  await store.listPush(INQUIRY_INDEX, id);
  return { id };
}

async function loadMany(limit: number): Promise<Inquiry[]> {
  const store = getStore();
  if (!store) return [];
  try {
    const ids = [...new Set(await store.listRange(INQUIRY_INDEX, 0, limit * 2 - 1))];
    const all = await Promise.all(ids.map((id) => store.get<Inquiry>(key(id))));
    return all.filter((i): i is Inquiry => Boolean(i)).slice(0, limit);
  } catch (error) {
    console.error("문의 목록을 읽지 못했습니다", error);
    return [];
  }
}

/** 손님에게 보이는 목록(내용 없음) */
export async function listInquiryRows(limit = 50, memberId?: string): Promise<InquiryRow[]> {
  return (await loadMany(limit)).map((i) => ({
    id: i.id,
    title: i.title,
    name: maskAuthor(i.name),
    createdAt: i.createdAt,
    answered: Boolean(i.reply),
    mine: Boolean(memberId) && i.memberId === memberId,
  }));
}

/** 관리자: 연락처까지 전부(비밀번호 해시는 뺀다) */
export async function listInquiriesForAdmin(limit = 100): Promise<Omit<Inquiry, "memberId">[]> {
  return (await loadMany(limit)).map(({ memberId: _m, ...rest }) => {
    void _m;
    return rest;
  });
}

async function checkAccess(id: string, memberId: string | undefined): Promise<Inquiry> {
  if (!memberId) throw new InquiryError("로그인이 필요합니다.", 401);
  const inquiry = /^[0-9a-f]{8}$/.test(id) ? await requireStore().get<Inquiry>(key(id)) : null;
  if (!inquiry) throw new InquiryError("글을 찾을 수 없습니다.", 404);
  if (inquiry.memberId !== memberId) throw new InquiryError("쓰신 분만 열 수 있는 글입니다.", 403);
  return inquiry;
}

/** 글 열기(쓴 본인만): 내용과 답변을 돌려준다. */
export async function openInquiry(id: string, memberId: string | undefined) {
  const i = await checkAccess(id, memberId);
  return { id: i.id, title: i.title, text: i.text, name: maskAuthor(i.name), createdAt: i.createdAt, reply: i.reply ?? null, repliedAt: i.repliedAt ?? null };
}

/** 쓴 사람이 지우기 */
export async function deleteInquiry(id: string, memberId: string | undefined): Promise<void> {
  const i = await checkAccess(id, memberId);
  await requireStore().del(key(i.id));
}

/** 관리자 답변 달기·고치기(비우면 답변 취소) */
export async function replyInquiry(id: string, replyRaw: unknown, now = new Date()): Promise<void> {
  const store = requireStore();
  const inquiry = /^[0-9a-f]{8}$/.test(id) ? await store.get<Inquiry>(key(id)) : null;
  if (!inquiry) throw new InquiryError("글을 찾을 수 없습니다.", 404);
  const reply = clean(replyRaw, true);
  if ([...reply].length > LIMITS.replyMax) throw new InquiryError(`답변은 ${LIMITS.replyMax}자까지 적을 수 있습니다.`);
  const { reply: _r, repliedAt: _t, ...rest } = inquiry;
  void _r;
  void _t;
  await store.set(key(id), reply ? { ...rest, reply, repliedAt: now.toISOString() } : rest);
}

/** 관리자 지우기 */
export async function deleteInquiryAsAdmin(id: string): Promise<void> {
  if (/^[0-9a-f]{8}$/.test(id)) await requireStore().del(key(id));
}
