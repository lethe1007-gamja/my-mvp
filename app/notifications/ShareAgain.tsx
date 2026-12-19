"use client";
// "링크 다시 보내기" (12-19 작성자) : 누르면 물어보기 링크로 휴대폰 공유 창. 공유 창이 없는 곳(PC 등)에서는 링크 복사
// 홈 물어보기 보내기(CandidateList send)와 같은 방식. 모양은 작은 터셔리 버튼 (흰 면 · 13px SemiBold · 높이 32px · 모서리 10px)
import { useState } from "react";
import { Toast } from "@/components/ui";

export default function ShareAgain({ label, path, text }: { label: string; path: string; text: string }) {
  const [msg, setMsg] = useState<string | null>(null);
  async function send() {
    const url = `${window.location.origin}${path}`;
    let copied = !navigator.share;
    try {
      if (!copied) await navigator.share({ text, url });
      else await navigator.clipboard.writeText(url);
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return; // 공유 창을 닫음
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {
        setMsg("보내지 못했어요. 다시 시도해 주세요");
        return;
      }
    }
    setMsg(copied ? "링크를 복사했어요" : null);
    if (copied) setTimeout(() => setMsg(null), 2500);
  }
  return (
    <>
      <button type="button" onClick={send} className="press flex h-8 w-fit items-center rounded-[10px] bg-white px-3 text-[13px] font-semibold text-gray-900">
        {label}
      </button>
      <Toast message={msg} />
    </>
  );
}
