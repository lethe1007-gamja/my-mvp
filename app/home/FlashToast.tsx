"use client";
// 다른 화면에서 넘겨 준 토스트를 홈에서 2.5초 보여 줌 (utils/flash.ts)
import { useEffect, useState } from "react";
import { Toast } from "@/components/ui";
import { takeFlash } from "@/utils/flash";

export default function FlashToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    const t = takeFlash();
    if (t) setMsg(t);
  }, []);
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(null), 2500);
    return () => clearTimeout(id);
  }, [msg]);
  return <Toast message={msg} />;
}
