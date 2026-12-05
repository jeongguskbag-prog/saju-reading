"use client";
import { useEffect } from "react";

/** 예전 링크(/#price, /#extras)로 들어온 분을 새 화면으로 보낸다. */
export default function HashRedirect() {
  useEffect(() => {
    const to = { "#price": "/reports", "#extras": "/fortune" }[location.hash as "#price" | "#extras"];
    if (to) location.replace(to);
  }, []);
  return null;
}
