"use client";
// S3 : 비회원 띠 "비회원으로 둘러보는 중이에요 · 로그인하기" → 로그인 필요 시트
import { useState } from "react";
import LoginSheet from "@/components/LoginSheet";
import { ChevronRight } from "lucide-react";

export default function GuestBanner() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="flex w-full items-center justify-between rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600">
        <span>비회원으로 둘러보는 중이에요 · 로그인하기</span>
        <ChevronRight size={16} aria-hidden />
      </button>
      <LoginSheet reason={open ? "로그인하면 고른 메뉴와 기록이 저장돼요" : null} onClose={() => setOpen(false)} />
    </>
  );
}
