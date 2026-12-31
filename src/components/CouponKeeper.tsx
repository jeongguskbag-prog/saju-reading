"use client";

import { useEffect } from "react";
import { rememberRef } from "@/lib/ref-client";

/** 어느 페이지로 들어오든 주소의 ?coupon=코드 를 기억해 두었다가, 주문 화면에서 자동으로 쓰게 한다. */
export default function CouponKeeper() {
  useEffect(() => {
    try {
      rememberRef(new URLSearchParams(location.search).get("ref"));
      const q = new URLSearchParams(location.search).get("coupon");
      if (q && /^[A-Za-z0-9가-힣_-]{3,24}$/.test(q)) sessionStorage.setItem("chk-coupon", q);
    } catch { /* 무시 */ }
  }, []);
  return null;
}
