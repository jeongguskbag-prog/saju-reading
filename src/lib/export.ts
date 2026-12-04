// 결과 화면을 PDF 또는 HTML 파일로 내보낸다.
// - 웹: 브라우저 인쇄 창(대상: "PDF로 저장")
// - Android 앱: WebView는 window.print()를 지원하지 않으므로 앱이 넣어 준 AndroidBridge로 시스템 인쇄(PDF 저장)를 연다.

interface AndroidBridge {
  print(jobName: string): void;
  /** 0.6.0 이후 앱에만 있다. */
  saveHtml?(fileName: string, html: string): void;
  /** 앱 전용 화면(/app)의 무료 풀이용 접근 키. 앱 1.0 이후에만 있다. */
  appKey?(): string;
}

declare global {
  interface Window {
    AndroidBridge?: AndroidBridge;
  }
}

/**
 * 관리자용 천기록 앱("천기록 관리")인지. 관리자용 앱에만 앱 접근 키가 들어 있고,
 * 사용자용 앱("천기록")은 같은 AndroidBridge(PDF·HTML 저장)를 쓰지만 키는 비어 있다.
 */
export const isOwnerApp = () => typeof window !== "undefined" && Boolean(window.AndroidBridge?.appKey?.());

/** 파일 이름으로 쓸 수 없는 문자를 걷어 낸다. */
export function resultFileName(name: string | undefined, solarDate: string, t: { brand: string; fileResult: string } = { brand: "천기록", fileResult: "결과" }): string {
  const who = (name ?? "").replace(/[\\/:*?"<>|\s]+/g, "").slice(0, 20) || t.fileResult;
  return `${t.brand}_${who}_${solarDate}`;
}

export function exportPdf(fileName: string) {
  if (window.AndroidBridge) {
    window.AndroidBridge.print(fileName);
    return;
  }
  // 대부분의 브라우저는 문서 제목을 PDF 기본 파일 이름으로 쓴다.
  const previous = document.title;
  document.title = fileName;
  const restore = () => {
    document.title = previous;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);
  window.print();
}

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** 현재 화면의 스타일시트 내용을 모은다(같은 출처의 CSS만 읽을 수 있다). */
function collectCss(): string {
  const parts: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      parts.push(Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n"));
    } catch {
      // 다른 출처의 스타일시트는 건너뛴다.
    }
  }
  return parts.join("\n");
}

/**
 * 결과 영역을 하나의 HTML 파일로 만든다. 스타일을 파일 안에 넣어 인터넷 연결 없이도 같은 모양으로 열린다.
 * 버튼 등 화면 전용 요소는 빼고, PDF에만 나오던 출력 정보와 작성 방식 박스는 포함한다.
 */
export function buildResultHtml(result: HTMLElement, title: string, lang = "ko"): string {
  const clone = result.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  clone.querySelectorAll(".no-print, .tip").forEach((el) => el.remove());
  const css = collectCss();
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
${css}
.print-only { display: block !important; }
.no-print { display: none !important; }
.tsz { position: fixed; right: 12px; bottom: 12px; z-index: 50; display: flex; gap: 4px; padding: 6px; border-radius: 999px; background: rgba(255,255,255,.95); box-shadow: 0 2px 10px rgba(0,0,0,.25); font-family: inherit; }
.tsz button { border: 1px solid #c9c2b2; background: #fff; color: #222; border-radius: 999px; padding: 6px 12px; font-size: 15px; font-weight: 700; cursor: pointer; }
.tsz button.on { background: #b0262c; border-color: #b0262c; color: #fff; }
.zoomed .donut-wrap { grid-template-columns: 1fr !important; justify-items: center; gap: 12px; }
.zoomed .legend { width: 100%; }
@media print { .tsz { display: none !important; } main { zoom: 1 !important; max-width: none !important; } }
</style>
</head>
<body>
<main class="container${lang === "zh-Hant" ? " zh" : lang === "zh-Hans" ? " zh-hans" : lang === "en" ? " en" : ""}">
${clone.outerHTML}
</main>
<div class="tsz" role="group" aria-label="글씨 크기">
<button type="button" data-z="1">보통</button><button type="button" data-z="L">크게</button><button type="button" data-z="XL">아주 크게</button>
</div>
<script>
(function(){
  var key="chungirok-zoom", lv="L";
  try { var sv = localStorage.getItem(key); if (sv === "1") lv = "1"; else if (sv === "XL" || sv === "1.6") lv = "XL"; } catch(e) {}
  // '크게'는 PDF와 같은 크기·줄 나눔(PDF 한 쪽 = 너비 344 기준 2배). 좁은 화면(휴대폰)에서는 최소 1.3배.
  function scale(l){
    if (l === "1") return 1;
    var base = Math.max(1.3, Math.min(window.innerWidth, 752) / 376);
    return l === "XL" ? base * 1.23 : base;
  }
  function apply(l, save){
    var m = document.querySelector("main"), z = scale(l);
    m.style.zoom = z; m.style.maxWidth = z > 1 ? "376px" : "";
    m.className = m.className.replace(/ ?zoomed/g, "") + (z > 1 ? " zoomed" : "");
    var bs = document.querySelectorAll(".tsz button");
    for (var i=0;i<bs.length;i++) bs[i].className = bs[i].getAttribute("data-z")===l ? "on" : "";
    lv = l;
    if (save) { try { localStorage.setItem(key, l); } catch(e) {} }
  }
  var bs = document.querySelectorAll(".tsz button");
  for (var i=0;i<bs.length;i++) bs[i].addEventListener("click", function(){ apply(this.getAttribute("data-z"), true); });
  window.addEventListener("resize", function(){ apply(lv, false); });
  apply(lv, false);
})();
</script>
</body>
</html>
`;
}

/**
 * @param fileName 앱 저장 화면에 보여 줄 이름(한글 가능)
 * @param asciiName 브라우저 다운로드용 이름. 일부 브라우저는 한글 파일 이름을 무시하고 확장자 없는 "download"로 저장해
 *   받는 사람이 파일을 열 수 없게 되므로, 웹 다운로드에는 영문 이름을 쓴다.
 */
export function exportHtml(fileName: string, asciiName: string, html: string) {
  if (window.AndroidBridge && typeof window.AndroidBridge.saveHtml === "function") {
    window.AndroidBridge.saveHtml(fileName, html);
    return;
  }
  fileName = asciiName;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileName}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
