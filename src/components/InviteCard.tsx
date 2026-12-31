"use client";

import { useState } from "react";

interface Props {
  url: string;
  rewarded: number;
  max: number;
  questions: number;
  rewardPerFriend: number;
  friendOff: number;
}

/** 마이: 친구 초대. 링크를 복사하거나 공유하면, 친구가 감정서를 결제할 때마다 AI 상담 질문권을 드린다. */
export default function InviteCard({ url, rewarded, max, questions, rewardPerFriend, friendOff }: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const text = `천기록에서 내 사주를 풀어 봤는데 정말 자세해요. 이 링크로 들어가면 감정서가 ${friendOff.toLocaleString("ko-KR")}원 할인돼요.`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMsg("초대 링크를 복사했어요. 카톡이나 문자에 붙여 넣어 보내 주세요.");
    } catch {
      setMsg("복사하지 못했어요. 아래 주소를 길게 눌러 복사해 주세요.");
    }
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "천기록 친구 초대", text, url });
        return;
      } catch {
        /* 사용자가 닫았거나 공유를 못 한 경우 복사로 넘어간다 */
      }
    }
    await copy();
  }

  return (
    <section className="card invite-card" aria-labelledby="invite-h">
      <h2 id="invite-h">🎁 친구 초대</h2>
      <p>
        친구에게 이 링크를 보내 주세요. 친구는 감정서가 <b>{friendOff.toLocaleString("ko-KR")}원 할인</b>되고,
        친구가 결제를 마치면 나에게 <b>AI 상담 질문 {rewardPerFriend}회</b>를 드립니다.
      </p>
      <p className="muted small">
        한 사람당 최대 {max}명까지 드립니다. 5,000원 이상 감정서를 결제한 친구만 해당하며, 결제를 취소하면 질문권도 거둡니다.
      </p>
      <div className="invite-actions">
        <button type="button" className="btn-primary" onClick={share}>친구에게 보내기</button>
        <button type="button" className="btn-secondary" onClick={copy}>링크 복사</button>
      </div>
      <p className="invite-url" data-testid="invite-url">{url}</p>
      {msg && <p className="notice" role="status">{msg}</p>}
      <p className="muted">
        지금까지 보상받은 친구 <b>{rewarded}명</b> / {max}명{questions > 0 ? ` · 받은 질문권 ${questions}회` : ""}
      </p>
    </section>
  );
}
