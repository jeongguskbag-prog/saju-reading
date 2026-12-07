import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findOrCreateMember, getMember, setDailyTarot } from "@/lib/member";
import { dailyCardIndex, dailyTarotMail, sendDailyTarotMails, unsubscribeDailySig } from "@/lib/daily-tarot-mail";
import { createMemoryStore, setStoreForTest } from "@/lib/store";
import { GET as unsubscribe } from "@/app/api/daily-tarot/unsubscribe/route";

const MORNING = new Date("2026-12-08T00:00:00Z"); // 한국 오전 9시
const NIGHT = new Date("2026-12-07T13:00:00Z"); // 한국 밤 10시

beforeEach(() => {
  setStoreForTest(createMemoryStore());
  vi.stubEnv("MEMBER_SESSION_SECRET", "x".repeat(40));
  vi.stubEnv("KAKAO_REST_API_KEY", "k");
  vi.stubEnv("RESEND_API_KEY", "re_x");
  vi.stubEnv("MAIL_FROM", "천기록 <no-reply@chungirok.com>");
  vi.stubEnv("MONTHLY_MAIL_GAP_MS", "0");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const mk = async () => (await findOrCreateMember("kakao", `k-${Math.random()}`, "테스터")).member;

describe("오늘의 타로 메일", () => {
  it("같은 날엔 같은 카드, 날이 바뀌면 달라질 수 있다", () => {
    expect(dailyCardIndex("abcdefghij", "2026-12-08")).toBe(dailyCardIndex("abcdefghij", "2026-12-08"));
    const set = new Set(Array.from({ length: 30 }, (_, i) => dailyCardIndex("abcdefghij", `2026-12-${String(i + 1).padStart(2, "0")}`)));
    expect(set.size).toBeGreaterThan(5);
  });

  it("동의한 회원에게만, 하루 한 번 보낸다", async () => {
    const a = await mk();
    const b = await mk();
    await setDailyTarot(a.id, "a@example.com");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const r1 = await sendDailyTarotMails("https://chungirok.com", MORNING);
    expect(r1.sent).toBe(1);
    const r2 = await sendDailyTarotMails("https://chungirok.com", MORNING);
    expect(r2.sent).toBe(1); // 합산 기록, 새로 보내지 않음
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, { body: string }])[1].body);
    expect(body.subject).toContain("(광고)");
    expect(body.html).toContain("수신 거부");
    expect(b.dailyTarot).toBeUndefined();
  });

  it("밤에는 보내지 않는다", async () => {
    const a = await mk();
    await setDailyTarot(a.id, "a@example.com");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const r = await sendDailyTarotMails("https://chungirok.com", NIGHT);
    expect(r.sent).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("수신 거부 링크로 끌 수 있고 잘못된 서명은 거부한다", async () => {
    const a = await mk();
    await setDailyTarot(a.id, "a@example.com");
    const bad = await unsubscribe(new Request(`https://x.com/api/daily-tarot/unsubscribe?m=${a.id}&s=wrong`));
    expect(bad.status).toBe(400);
    const ok = await unsubscribe(new Request(`https://x.com/api/daily-tarot/unsubscribe?m=${a.id}&s=${unsubscribeDailySig(a.id)}`));
    expect(ok.status).toBe(200);
    expect((await getMember(a.id))?.dailyTarot).toBeUndefined();
    expect(dailyTarotMail((await getMember(a.id))!, "https://chungirok.com", MORNING)).toBeNull();
  });
});
