// 친구 초대 링크(?ref=코드)로 들어온 코드를 브라우저에 30일 동안 기억해 두었다가 주문 때 서버로 보낸다.
const KEY = "chk-ref";
const DAYS = 30;

export function rememberRef(raw: string | null): void {
  if (!raw || !/^F[0-9A-Fa-f]{7}$/.test(raw)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ code: raw.toUpperCase(), at: Date.now() }));
  } catch { /* 무시 */ }
}

export function storedRef(): string | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as { code?: string; at?: number } | null;
    if (v?.code && typeof v.at === "number" && Date.now() - v.at < DAYS * 86_400_000) return v.code;
  } catch { /* 무시 */ }
  return undefined;
}
