"use client";
// 다른 화면에서 넘겨 준 토스트를 홈에서 2.5초 보여 줌 (utils/flash.ts)
import { useEffect, useState } from "react";
import { Toast } from "@/components/ui";
import { takeFlash } from "@/utils/flash";

export default function FlashToast() {
  const [msg, setMsg] = useState<string | null>(null);
  // 12-19 lint(react-hooks/set-state-in-effect) : 효과 안에서 바로 바꾸지 않고 다음 틱에 읽음.
  // sessionStorage는 브라우저에만 있어서 첫 그림(서버)에서는 못 읽음 → 화면이 뜬 뒤 읽는 건 그대로
  useEffect(() => {
    const id = setTimeout(() => {
      const t = takeFlash();
      if (t) setMsg(t);
    }, 0);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(null), 2500);
    return () => clearTimeout(id);
  }, [msg]);
  return <Toast message={msg} />;
}
