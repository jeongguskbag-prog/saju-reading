"use client";

import { useEffect, useState } from "react";

/** 홈 가입 안내: 로그인하지 않은 손님에게만 "무료 3회 받고 시작하기" 버튼을 보여 준다. */
export default function JoinBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    fetch("/api/tarot", { cache: "no-store" })
      .then((r) => setShow(r.status === 401))
      .catch(() => setShow(false));
  }, []);
  if (!show) return null;
  return (
    <section className="lp-section">
      <div className="lp-inner">
        <div className="join-banner">
          <b>🎁 가입하면 무료 상담 3회</b>
          <span>AI 상담·타로 상담·꿈 풀이를 바로 써 보세요. 아이디·비밀번호 없이 3초면 돼요.</span>
          <a className="kakao-login" href="/api/auth/kakao?next=/my">카카오로 3초 만에 시작하기</a>
        </div>
      </div>
    </section>
  );
}
