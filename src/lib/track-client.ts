// 화면에서 방문 단계를 알린다(개인정보 없음). 방문자 번호는 이 브라우저에만 남는 임의 값이다.

/** 유입 꼬리표: 주소의 ?src= (또는 utm_source)를 30일 동안 이 브라우저에 기억(처음 온 곳 우선). 2026-12-07 */
export function trafficSource(): string | undefined {
  try {
    const q = new URLSearchParams(location.search);
    const fresh = (q.get("src") || q.get("utm_source") || "").toLowerCase();
    const now = Date.now();
    const saved = JSON.parse(localStorage.getItem("cg-src") || "null") as { s: string; t: number } | null;
    if (saved && now - saved.t < 30 * 86_400_000) return saved.s;
    if (/^[a-z0-9_-]{1,24}$/.test(fresh)) {
      localStorage.setItem("cg-src", JSON.stringify({ s: fresh, t: now }));
      return fresh;
    }
  } catch {
    // 저장 못 해도 손님 흐름은 그대로
  }
  return undefined;
}

export function trackClient(step: "visit" | "chart" | "choose" | "qo_start" | "qo_birth" | "qo_phone" | "qo_agree" | "qo_click" | "qo_error", msg?: string): void {
  try {
    let vid = "";
    try {
      vid = localStorage.getItem("cg-vid") ?? "";
      if (!vid) {
        vid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
        localStorage.setItem("cg-vid", vid);
      }
    } catch {
      vid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    }
    const src = trafficSource();
    const body = JSON.stringify({ step, vid, ...(src ? { src } : {}), ...(msg ? { msg: msg.slice(0, 60) } : {}) });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    else fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch {
    // 측정 실패는 무시
  }
}
