"use client";

import { useState } from "react";

/** 주문 하나를 시험 주문으로 표시/되돌리기. 두 번 눌러 확인한다(앱 WebView는 confirm 창이 뜨지 않는다). */
export function AdminTestOrderButton({ orderId, test }: { orderId: string; test: boolean }) {
  const [armed, setArmed] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done" | "fail">("idle");
  async function go() {
    if (!test && !armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 5000);
      return;
    }
    setState("busy");
    const res = await fetch("/api/admin/test-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, test: !test }) }).catch(() => null);
    if (res?.ok) {
      setState("done");
      location.reload();
    } else setState("fail");
  }
  if (state === "done") return <span className="muted">처리됨</span>;
  return (
    <button type="button" className="btn-link" disabled={state === "busy"} onClick={go}>
      {test ? "시험 주문 표시 풀기" : armed ? "한 번 더 누르면 시험 주문으로 숨김" : "시험 주문으로 숨기기"}
      {state === "fail" ? " (실패, 다시 눌러 주세요)" : ""}
    </button>
  );
}

/** 시험 쿠폰(TEST1204)·심사용 시험 결제로 낸 주문을 한꺼번에 시험 주문으로 숨긴다. */
export function AdminTestOrderBulk() {
  const [armed, setArmed] = useState(false);
  const [msg, setMsg] = useState("");
  async function go() {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 5000);
      return;
    }
    setArmed(false);
    setMsg("처리하는 중입니다…");
    const res = await fetch("/api/admin/test-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bulk: true }) }).catch(() => null);
    const data = ((await res?.json().catch(() => null)) ?? {}) as { count?: number; error?: string };
    if (res?.ok) {
      setMsg(`시험 주문 ${data.count ?? 0}건을 숨겼습니다.`);
      setTimeout(() => location.reload(), 1200);
    } else setMsg(data.error ?? "처리하지 못했습니다. 다시 눌러 주세요.");
  }
  return (
    <div>
      <button type="button" className="btn-secondary" onClick={go}>
        {armed ? "한 번 더 누르면 숨깁니다" : "시험 쿠폰(TEST1204) 주문 한꺼번에 숨기기"}
      </button>
      {msg && <p role="status" className="muted">{msg}</p>}
    </div>
  );
}
