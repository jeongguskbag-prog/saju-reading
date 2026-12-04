import { beforeEach, describe, expect, it } from "vitest";
import { getOrder, listPaidOrders, markTestOrdersInBulk, orderKey, PAID_INDEX, setTestOrder, type Order } from "@/lib/orders";
import { createMemoryStore, requireStore, setStoreForTest } from "@/lib/store";
import type { BirthInput } from "@/lib/saju/calc";

const input: BirthInput = { name: "홍길동", gender: "male", calendar: "solar", year: 1990, month: 5, day: 15, hour: 10, minute: 30 };

async function put(id: string, extra: Partial<Order> = {}) {
  const o = { id, customerKey: "k", input, email: "a@b.co", amount: 0, orderName: "x", status: "paid", createdAt: "2026-12-04T00:00:00Z", ...extra } as Order;
  await requireStore().set(orderKey(id), o);
  await requireStore().listPush(PAID_INDEX, id);
}

beforeEach(() => setStoreForTest(createMemoryStore()));

describe("시험 주문 숨기기", () => {
  it("표시한 주문은 목록에서 빠지고, 풀면 돌아온다", async () => {
    await put("ORD-AAAAAA");
    await put("ORD-BBBBBB");
    expect((await listPaidOrders()).length).toBe(2);
    expect(await setTestOrder("ORD-AAAAAA", true)).toBe(true);
    expect((await listPaidOrders()).map((o) => o.id)).toEqual(["ORD-BBBBBB"]);
    expect((await listPaidOrders(500, 0, { testOnly: true })).map((o) => o.id)).toEqual(["ORD-AAAAAA"]);
    await setTestOrder("ORD-AAAAAA", false);
    expect((await listPaidOrders()).length).toBe(2);
    expect((await getOrder("ORD-AAAAAA"))?.testOrder).toBeUndefined();
  });
  it("없는 주문은 false", async () => {
    expect(await setTestOrder("ORD-NOPE00", true)).toBe(false);
  });
  it("한꺼번에: TEST1204 쿠폰·심사용 주문만 표시하고 진짜 주문은 둔다", async () => {
    await put("ORD-REAL01", { amount: 19900 });
    await put("ORD-TEST01", { coupon: { code: "TEST1204" } as Order["coupon"] });
    await put("ORD-REVIEW", { reviewTest: true });
    await put("ORD-OTHER1", { coupon: { code: "FRIEND" } as Order["coupon"] });
    expect(await markTestOrdersInBulk()).toBe(2);
    expect((await listPaidOrders()).map((o) => o.id).sort()).toEqual(["ORD-OTHER1", "ORD-REAL01"]);
    expect(await markTestOrdersInBulk()).toBe(0);
  });
});
