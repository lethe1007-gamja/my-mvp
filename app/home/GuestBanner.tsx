"use client";
// S3 : 비회원 띠 "비회원으로 둘러보는 중이에요 · 로그인하기" → 로그인 필요 시트
import { useState } from "react";
import LoginSheet from "@/components/LoginSheet";
import { ChevronRight } from "lucide-react";

export default function GuestBanner() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="flex w-full items-center justify-between rounded-lg bg-gray-200 px-3 py-2 text-xs text-gray-600">
        <span>둘러보는 중이에요 · 저장하며 쓰기</span>
        <ChevronRight size={16} aria-hidden />
      </button>
      <LoginSheet reason={open ? "고른 메뉴와 기록을 이 기기에 저장하며 써요" : null} onClose={() => setOpen(false)} />
    </>
  );
}
