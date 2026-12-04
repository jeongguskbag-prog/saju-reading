"use client";

import { useEffect, useRef, useState } from "react";
import type { SajuChart } from "@/lib/saju/calc";
import type { ChapterKey, ReportPartKey as PartKey, PartResult } from "@/lib/report-shared";
import ReportView, { BackCover, type PartStates } from "./ReportView";
import TextSize from "./TextSize";
import NamingReport from "./NamingReport";
import ExtraReport from "./extras/ExtraReport";
import { isExtraKind } from "@/lib/extras/kinds";
import { josa } from "@/lib/josa";
import { buildResultHtml } from "@/lib/export";
import { externalOpenUrl, inAppBrowser, isMobile, type InAppKind } from "@/lib/inapp";
import ReviewForm, { type MyReview } from "./ReviewForm";
import ConsultFollow from "./ConsultFollow";
import NextProducts from "./NextProducts";
import type { ProductId } from "@/lib/product";
import GradeCard from "./GradeCard";
import { DaeunCard, ElementCard, PillarsCard, YearFlowCard } from "./ChartView";
import KakaoChannelAdd from "./KakaoChannelAdd";
import CustomerCancel from "./CustomerCancel";
import ReportSummaryCard from "./ReportSummaryCard";

interface Props {
  token: string;
  /** 상품에 담긴 파트 */
  partKeys: PartKey[];
  productName: string;
  productId: ProductId;
  /** 열람 마감(ISO) */
  expiresAt: string;
  /** 회원 보관함의 감정서(열람 기간 없음) */
  kept?: boolean;
  chart: SajuChart;
  initialParts: Partial<Record<PartKey, PartResult>>;
  justPaid: boolean;
  /** 완성 링크를 보낼 곳(이메일, 가린 휴대폰 번호). 보낼 수 없으면 null */
  sendTo: string | null;
  orderId: string;
  /** 파일을 보낼 시각(ISO). 발송을 예약하지 않았으면 null(완성 즉시 발송) */
  deliverAt: string | null;
  /** 화면에 감정서를 펼치기까지 남은 시간(ms). 상품별 대기 시간이 지나야 본문을 연다. 0이면 바로 보여 준다. */
  revealInMs: number;
  /** 결제 후 보내기까지 걸리는 시간(예: "1시간") */
  waitText: string;
  /** 이 주문으로 남긴 후기(없으면 null) */
  initialReview: MyReview | null;
  /** 발송 전 손님이 직접 취소할 수 있으면 결제 금액 문구(예: "19,900원"), 아니면 null */
  cancelAmount?: string | null;
}

/** 서버가 만든 감정서 파일(PDF·HTML)을 내려받는 버튼. 만드는 데 몇 초 걸려 그동안 버튼에 표시한다. */
function FileButtons({ token, ready, productName, personName }: { token: string; ready: boolean; productName: string; personName: string }) {
  const fileBase = `천기록_${personName.replace(/[\\/:*?"<>|\s]+/g, "") || "감정서"}_${productName.replace(/^천기록 /, "").replace(/\s+/g, "")}`;
  const [making, setMaking] = useState<"pdf" | "html" | null>(null);
  const [error, setError] = useState<string | null>(null);
  // 카카오톡 등 앱 안의 브라우저는 파일 저장을 막는 경우가 많아 바깥 브라우저로 여는 길을 안내한다.
  const [env, setEnv] = useState<{ inApp: InAppKind; mobile: boolean; ourApp: boolean }>({ inApp: null, mobile: false, ourApp: false });
  useEffect(() => {
    // 우리 천기록 앱(AndroidBridge)은 앱이 직접 PDF·HTML 저장을 해 주므로 바깥 브라우저 안내를 띄우지 않는다.
    const ourApp = Boolean(window.AndroidBridge);
    setEnv({ inApp: ourApp ? null : inAppBrowser(navigator.userAgent), mobile: isMobile(navigator.userAgent), ourApp });
  }, []);
  const external = env.inApp ? externalOpenUrl(env.inApp, location.href.split("#")[0]) : null;
  /** 받은 내용을 파일로 내려받게 한다 */
  function download(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }

  async function save(ext: "pdf" | "html") {
    setError(null);
    // 천기록 앱: 앱이 넣어 준 저장 기능을 쓴다(PDF는 시스템 인쇄 창의 "PDF로 저장", HTML은 파일 저장 창).
    if (env.ourApp && window.AndroidBridge) {
      fetch(`/r/${token}/saved`, { method: "POST" }).catch(() => {});
      if (ext === "pdf") return window.AndroidBridge.print(fileBase);
      const result = document.getElementById("result");
      if (result && typeof window.AndroidBridge.saveHtml === "function") return window.AndroidBridge.saveHtml(fileBase, buildResultHtml(result, productName, "ko"));
    }
    // 휴대폰: 파일 주소로 바로 이동해 내려받는다(앱 안 브라우저·휴대폰 브라우저에서 blob 저장이 안 되는 경우가 있다).
    // 서버가 첨부파일로 돌려주므로 화면은 그대로 남는다.
    if (env.mobile || env.inApp) {
      setMaking(ext);
      fetch(`/r/${token}/saved`, { method: "POST" }).catch(() => {});
      location.href = `/r/${token}/${ext}?nav=1`;
      setTimeout(() => setMaking(null), 15_000);
      return;
    }
    // HTML 문서는 지금 화면을 그대로 담아 브라우저에서 바로 만든다(서버를 거치지 않아 빠르고 실패하지 않는다).
    if (ext === "html") {
      const result = document.getElementById("result");
      if (!result) return;
      download(new Blob([buildResultHtml(result, productName, "ko")], { type: "text/html;charset=utf-8" }), `${fileBase}.html`);
      fetch(`/r/${token}/saved`, { method: "POST" }).catch(() => {});
      return;
    }
    setMaking(ext);
    try {
      const res = await fetch(`/r/${token}/pdf`);
      if (!res.ok) throw new Error((await res.text().catch(() => "")) || "파일을 만들지 못했습니다.");
      download(await res.blob(), `${fileBase}.pdf`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setMaking(null);
    }
  }
  return (
    <div className="file-buttons no-print">
      {env.inApp && (
        <div className="inapp-note">
          <p>
            <b>지금 앱 안의 브라우저로 보고 계십니다.</b> 카카오톡·네이버·인스타그램 같은 앱 안에서는 파일 저장이 막혀 있을 수 있습니다.
            {external ? " 아래 버튼으로 크롬·사파리에서 열어 저장해 주세요." : " 오른쪽 위 ··· 메뉴에서 'Safari로 열기'(또는 '다른 브라우저로 열기')를 눌러 저장해 주세요."}
          </p>
          {external && (
            <a className="btn-secondary" href={external}>
              크롬·사파리에서 열기
            </a>
          )}
        </div>
      )}
      <div className="action-buttons">
        <button type="button" className="btn-primary" disabled={!ready || making !== null} onClick={() => save("pdf")}>
          {making === "pdf" ? "PDF 파일을 만드는 중…" : "PDF 파일 저장"}
        </button>
        <button type="button" className="btn-secondary" disabled={!ready || making !== null} onClick={() => save("html")}>
          {making === "html" ? "HTML 문서를 만드는 중…" : "HTML 문서 저장"}
        </button>
      </div>
      <p className="muted">
        {ready
          ? "PDF는 책자 모양 그대로 인쇄·보관용, HTML 문서는 인터넷 없이도 브라우저로 여는 보관용입니다. 파일을 만드는 데 10초쯤 걸릴 수 있습니다."
          : "감정서를 다 쓰면 저장 버튼이 켜집니다."}
      </p>
      {error && (
        <p className="error" role="alert">
          {error}{" "}
          <button type="button" className="btn-link" onClick={() => window.print()}>
            브라우저 인쇄로 PDF 저장
          </button>
        </p>
      )}
    </div>
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 저장된 파트는 바로 보여 주고, 없는 파트만 서버에 써 달라고 한다.
 * - 다른 창에서 같은 파트를 쓰는 중이면(202) 잠시 뒤 다시 묻는다.
 * - 휴대폰에서 다른 앱으로 넘어가거나 화면이 꺼져 연결이 끊기면(네트워크 오류) 서버는 계속 쓰고 있으므로,
 *   잠시 뒤 다시 연결해 저장된 결과를 받아 온다. 사용자가 버튼을 누를 필요가 없다.
 */
async function fetchPart(token: string, part: PartKey): Promise<PartResult> {
  let networkFailures = 0;
  for (let attempt = 0; attempt < 80; attempt++) {
    let res: Response;
    try {
      res = await fetch("/api/reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, part }),
      });
    } catch {
      // 연결 끊김. 화면이 다시 보일 때까지 기다렸다가 점점 간격을 늘려 다시 시도한다.
      networkFailures++;
      if (networkFailures > 20) throw new Error("인터넷 연결을 확인한 뒤 '이 파트 다시 작성'을 눌러 주세요.");
      await whenVisible();
      await sleep(Math.min(2000 * networkFailures, 10_000));
      continue;
    }
    networkFailures = 0;
    const data = await res.json().catch(() => ({}));
    if (res.status === 202) {
      await sleep(5000);
      continue;
    }
    // 504 등 서버 시간 초과: 서버가 이어서 저장했을 수 있으니 잠시 뒤 다시 묻는다.
    if (res.status === 504 || (res.status === 502 && !data.error)) {
      await sleep(5000);
      continue;
    }
    if (!res.ok) throw new Error(data.error ?? "풀이를 불러오지 못했습니다.");
    return data as PartResult;
  }
  throw new Error("풀이 작성이 오래 걸리고 있습니다. 잠시 뒤 새로고침해 주세요.");
}

/** 탭이 백그라운드면 다시 보일 때까지 기다린다(백그라운드에서는 요청이 끊기기 쉽다). */
function whenVisible(): Promise<void> {
  if (typeof document === "undefined" || document.visibilityState === "visible") return Promise.resolve();
  return new Promise((resolve) => {
    const on = () => {
      if (document.visibilityState === "visible") {
        document.removeEventListener("visibilitychange", on);
        resolve();
      }
    };
    document.addEventListener("visibilitychange", on);
  });
}

export default function ReportClient({ token, partKeys, productName, productId, expiresAt, kept = false, chart, initialParts, justPaid, sendTo, orderId, deliverAt, revealInMs, waitText, initialReview, cancelAmount = null }: Props) {
  const [parts, setParts] = useState<PartStates>(() =>
    Object.fromEntries(Object.entries(initialParts).map(([k, result]) => [k, { status: "done", result }])),
  );
  const [copied, setCopied] = useState(false);
  // 결제 직후 몇 분은 작성 중 화면을 보여 주고, 그 뒤에 감정서를 펼친다(작성은 그동안에도 계속된다).
  const [waitMs, setWaitMs] = useState(revealInMs);
  useEffect(() => {
    if (revealInMs <= 0) return;
    const openAt = Date.now() + revealInMs;
    const timer = setInterval(() => {
      const left = Math.max(0, openAt - Date.now());
      setWaitMs(left);
      if (!left) {
        clearInterval(timer);
        // 공개 시각이 되면 서버에서 본문을 받아 오도록 새로 연다.
        location.reload();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [revealInMs]);
  const waiting = waitMs > 0;
  const started = useRef(false);

  function load(part: PartKey) {
    setParts((prev) => ({ ...prev, [part]: { status: "loading" } }));
    fetchPart(token, part)
      .then((result) => setParts((prev) => ({ ...prev, [part]: { status: "done", result } })))
      .catch((err: Error) => setParts((prev) => ({ ...prev, [part]: { status: "error", message: err.message } })));
  }

  useEffect(() => {
    // 공개 전에는 본문을 받아 오지 않는다(서버도 공개 전에는 본문을 주지 않는다).
    if (revealInMs > 0 || started.current) return;
    started.current = true;
    partKeys.filter((p) => !initialParts[p]).forEach(load);
    // 결제 직후 주소의 ?new=1은 지워 두어, 링크를 복사해도 깔끔하게 한다.
    if (justPaid) history.replaceState(null, "", location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 화면으로 돌아왔을 때 오류로 멈춘 파트가 있으면 자동으로 다시 시도한다.
  const partsRef = useRef(parts);
  partsRef.current = parts;
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      partKeys.filter((p) => partsRef.current[p]?.status === "error").forEach(load);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const busy = Object.values(parts).some((p) => p?.status === "loading");
  const doneCount = partKeys.filter((p) => parts[p]?.status === "done").length;

  // 서버가 감정서를 파일로 만들 때(헤드리스 크롬) 쓰는 함수: 다 쓰인 뒤에만 연다.
  useEffect(() => {
    if (waiting || doneCount !== partKeys.length) return;
    const w = window as unknown as { __reportHtml?: () => string };
    w.__reportHtml = () => buildResultHtml(document.getElementById("result")!, productName, "ko");
    return () => {
      delete w.__reportHtml;
    };
  }, [waiting, doneCount, partKeys.length, productName]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${location.origin}/r/${token}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const until = new Date(new Date(expiresAt).getTime() + 9 * 3_600_000);
  const untilText = `${until.getUTCFullYear()}년 ${until.getUTCMonth() + 1}월 ${until.getUTCDate()}일`;
  const sendAt = deliverAt ? new Date(new Date(deliverAt).getTime() + 9 * 3_600_000) : null;
  const sendAtText = sendAt
    ? `${sendAt.getUTCMonth() + 1}월 ${sendAt.getUTCDate()}일 ${sendAt.getUTCHours() < 12 ? "오전" : "오후"} ${sendAt.getUTCHours() % 12 || 12}시${sendAt.getUTCMinutes() ? ` ${sendAt.getUTCMinutes()}분` : ""}`
    : "";
  const lookupNote = "감정서 주소를 잃어버리셔도 사이트 아래 '주문 조회'에서 주문번호와 연락처로 다시 찾을 수 있습니다. ";
  const delivery = sendTo
    ? sendAt && sendAt.getTime() - 9 * 3_600_000 > Date.now()
      ? `${sendAtText}에 ${sendTo}(으)로 감정서 PDF 파일과 HTML 문서를 보내 드립니다. ${lookupNote}`
      : `${lookupNote}`
    : `이 페이지 주소가 감정서 열쇠입니다. 파일을 저장하고, 주소도 복사해 두세요. ${lookupNote}`;
  const notice = (
    <section className="card report-notice no-print" aria-live="polite">
      {justPaid && <h2>신청이 접수되었습니다</h2>}
      <p>
        {busy
          ? `${josa(productName, "을", "를")} 쓰고 있습니다(${doneCount}/${partKeys.length}). 각 부의 풀이를 쓰고 책자로 엮고 있으니 잠시만 기다려 주세요. 이 창을 닫아도 작성은 이어집니다.`
          : `${josa(productName, "이", "가")} 완성되었습니다.`}
      </p>
      <p className="muted">
        {delivery}
        이 감정서는 무작위가 아니라, 입력하신 정보로 계산한 명식·점수 데이터를 근거로 작성했습니다(근거 표는 본문에 함께 실었습니다). {kept ? "이 감정서는 회원 보관함에 있어 기간 없이 '마이'에서 다시 열 수 있습니다." : `감정서는 ${untilText}까지 열 수 있으니 기간 안에 PDF로 저장해 두세요.`} 링크를 아는 사람은 누구나 볼 수 있으니 공유에
        주의해 주세요. 주문번호 {orderId}
      </p>
      <FileButtons token={token} ready={!busy && doneCount === partKeys.length} productName={productName} personName={chart.input.name ?? ""} />
      <button type="button" className="btn-link" onClick={copyLink}>
        {copied ? "감정서 주소를 복사했습니다" : "감정서 주소 복사"}
      </button>
    </section>
  );

  if (waiting) {
    const isNewyear = partKeys.includes("newyear");
    const withDaeun = !partKeys.some(isExtraKind) || partKeys.includes("ziwei");
    return (
      <div id="result">
        <section className="card report-waiting report-hold no-print" aria-live="polite">
          <p className="eyebrow">감정서 신청이 접수되었습니다</p>
          <h2>
            {josa(productName, "은", "는")} 약 {waitText} 후 보내 드립니다
          </h2>
          <p>
            {sendTo ? (
              <>
                선택하신 <b>{sendTo}</b>(으)로 감정서와 PDF·HTML 파일을 보내 드리며, 그때부터 이 화면에서도 열립니다.
              </>
            ) : (
              <>그때부터 이 화면에서 열립니다. 아래 버튼으로 이 화면 주소를 꼭 복사해 두세요.</>
            )}
          </p>
          {/* 기다리는 이유를 보여 준다: 즉시 나오는 운세에 익숙한 분이 '멈춘 것'으로 오해하지 않도록. */}
          <ol className="wait-steps" aria-label="감정서 준비 순서">
            <li className="done">
              <b>명식 계산</b> 절기 시각·출생지 경도(진태양시)·서머타임 보정
            </li>
            {withDaeun && (
              <li className="done">
                <b>{isNewyear ? "세운·월운 계산" : "대운·세운 계산"}</b> {isNewyear ? "한 해의 간지와 열두 달 흐름" : "10년 대운과 가까운 해의 흐름"}
              </li>
            )}
            <li className="now">
              <b>풀이 작성·검수</b> 계산값을 근거로 장마다 문장을 쓰고 다시 확인합니다
            </li>
            <li>
              <b>발송</b> 약 {waitText} 뒤, 접수 순서대로
            </li>
          </ol>
          <p className="muted">
            이 창은 닫으셔도 됩니다. 사이트 아래 &apos;주문 조회&apos;에서 주문번호와 연락처로 언제든 다시 찾을 수 있습니다. 주문번호 {orderId}
          </p>
          <button type="button" className="btn-secondary" onClick={copyLink}>
            {copied ? "감정서 주소를 복사했습니다" : "감정서 주소 복사"}
          </button>
          {cancelAmount && <CustomerCancel token={token} amountText={cancelAmount} />}
        </section>
        <section className="report-preview" aria-labelledby="preview-h">
          <h2 id="preview-h" className="report-preview-h">
            먼저 보시는 명식 미리보기
          </h2>
          <p className="muted report-preview-lead">감정서 본문은 아래 계산값을 근거로 작성됩니다.</p>
          <PillarsCard chart={chart} />
          <ElementCard chart={chart} />
          <GradeCard chart={chart} />
          {withDaeun && <DaeunCard chart={chart} />}
          {isNewyear && <YearFlowCard chart={chart} />}
        </section>
        <KakaoChannelAdd text="채널을 추가해 두시면 감정서 문의와 신년 운세·할인 소식을 카카오톡으로 받으실 수 있습니다." />
      </div>
    );
  }

  const extraKind = partKeys.find(isExtraKind);
  const introResult = parts.intro?.status === "done" ? parts.intro.result : null;
  const coverKeywords = introResult && "intro" in introResult ? introResult.intro.coverKeywords : [];
  return (
    <div id="result">
      {!busy && doneCount === partKeys.length && <TextSize targetId="result" />}
      {!extraKind && !partKeys.includes("naming") && <ReportSummaryCard chart={chart} keywords={coverKeywords} />}
      {extraKind ? (
        <ExtraReport kind={extraKind} chart={chart} parts={parts} onRetry={() => load(extraKind)} notice={notice} title={productName} />
      ) : partKeys.includes("naming") ? (
        <NamingReport chart={chart} parts={parts} onRetry={() => load("naming")} notice={notice} title={productName} />
      ) : (
        <ReportView
          chart={chart}
          aiEnabled
          parts={parts}
          onRetry={load}
          afterGrade={notice}
          include={partKeys.filter((p): p is ChapterKey => p.startsWith("part"))}
          title={productName}
        />
      )}
      {!busy && doneCount === partKeys.length && <BackCover />}
      <section className="card report-files no-print">
        <h2>감정서 저장</h2>
        <FileButtons token={token} ready={!busy && doneCount === partKeys.length} productName={productName} personName={chart.input.name ?? ""} />
      </section>
      {!busy && doneCount === partKeys.length && <ConsultFollow kept={kept} />}
      {!busy && doneCount === partKeys.length && <NextProducts productId={productId} />}
      {!busy && doneCount === partKeys.length && <KakaoChannelAdd />}
      {!busy && doneCount === partKeys.length && <ReviewForm token={token} initial={initialReview} />}
    </div>
  );
}
