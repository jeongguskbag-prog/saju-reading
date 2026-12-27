import { beforeEach, describe, expect, it } from "vitest";
import { createInquiry, deleteInquiry, listInquiriesForAdmin, listInquiryRows, maskAuthor, openInquiry, replyInquiry } from "@/lib/inquiry";
import { createMemoryStore, setStoreForTest } from "@/lib/store";

const alice = { id: "m-alice", nickname: "박정구" };
const bob = { id: "m-bob", nickname: "김민" };

beforeEach(() => setStoreForTest(createMemoryStore()));

describe("문의 게시판", () => {
  it("글 내용은 쓴 본인만 열 수 있고, 목록에는 제목·가린 이름만 보인다", async () => {
    const { id } = await createInquiry(alice, { title: "감정서가 안 왔어요", text: "주문번호 1234 확인 부탁드려요", contact: "010-0000-0000" });
    const rowsForBob = await listInquiryRows(50, bob.id);
    expect(rowsForBob).toHaveLength(1);
    expect(rowsForBob[0]).toMatchObject({ title: "감정서가 안 왔어요", name: "박*구", answered: false, mine: false });
    expect(JSON.stringify(rowsForBob)).not.toContain("주문번호");
    expect((await listInquiryRows(50, alice.id))[0].mine).toBe(true);
    await expect(openInquiry(id, bob.id)).rejects.toThrow("쓰신 분만");
    await expect(openInquiry(id, undefined)).rejects.toThrow("로그인");
    expect((await openInquiry(id, alice.id)).text).toContain("주문번호");
  });

  it("관리자 답변이 쓴 사람에게 보이고, 연락처는 관리 목록에만 있다", async () => {
    const { id } = await createInquiry(alice, { title: "문의드립니다", text: "내용을 적었어요", contact: "a@b.kr" });
    expect((await openInquiry(id, alice.id)).reply).toBeNull();
    await replyInquiry(id, "확인했습니다. 다시 보내 드렸어요.");
    expect((await openInquiry(id, alice.id)).reply).toContain("다시 보내");
    expect((await listInquiryRows(50, alice.id))[0].answered).toBe(true);
    const admin = await listInquiriesForAdmin();
    expect(admin[0].contact).toBe("a@b.kr");
    expect("memberId" in admin[0]).toBe(false);
    await replyInquiry(id, "");
    expect((await openInquiry(id, alice.id)).reply).toBeNull();
  });

  it("값을 확인하고, 본인만 지울 수 있다", async () => {
    await expect(createInquiry(alice, { title: "가", text: "내용이 충분합니다" })).rejects.toThrow("제목");
    await expect(createInquiry(alice, { title: "제목입니다", text: "짧" })).rejects.toThrow("5자");
    const { id } = await createInquiry(alice, { title: "제목입니다", text: "내용이 충분합니다" });
    await expect(deleteInquiry(id, bob.id)).rejects.toThrow("쓰신 분만");
    await deleteInquiry(id, alice.id);
    expect(await listInquiryRows(50, alice.id)).toHaveLength(0);
  });

  it("이름을 가운데만 가린다", () => {
    expect(maskAuthor("박정구")).toBe("박*구");
    expect(maskAuthor("김민")).toBe("김*");
    expect(maskAuthor("")).toBe("손님");
  });
});
