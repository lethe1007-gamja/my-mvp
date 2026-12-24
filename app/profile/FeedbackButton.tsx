"use client";
// 사용 후기 카드의 [후기 쓰기] → 바텀시트에서 쓰기 → [후기 보내기] → 메일 (2026-12-25 작성자 요청, app/api/feedback)
// 시트를 닫거나 보내지 못해도 쓰던 글은 남겨 둠
import { useState } from "react";
import { Btn, Sheet, SheetHeader, Textarea, Toast } from "@/components/ui";
import { FEEDBACK_MAX } from "@/utils/feedback";

const ERRORS: Record<number, string> = {
  401: "로그인이 풀렸어요. 다시 로그인한 뒤 보내 주세요",
  429: "방금 보냈어요. 1분 뒤에 다시 보내 주세요",
};

export default function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const close = () => !busy && setOpen(false);

  async function send() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError(ERRORS[res?.status ?? 0] ?? "후기를 보내지 못했어요. 잠시 뒤 다시 보내 주세요");
    setText("");
    setOpen(false);
    setToast("후기를 보냈어요 · 고마워요");
    setTimeout(() => setToast(null), 3000);
  }

  return (
    <>
      <Btn secondary pill fit size="md" onClick={() => setOpen(true)}>
        후기 쓰기
      </Btn>
      <Sheet open={open} onClose={close} noDrag header={<SheetHeader title="사용 후기" sub="좋았던 점이나 불편했던 점을 편하게 적어 주세요" onClose={close} />}>
        <Textarea
          onCard
          rows={6}
          maxLength={FEEDBACK_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={busy}
          aria-label="사용 후기"
          placeholder="예 : 메뉴 고르는 시간이 줄었어요"
          error={error}
        />
        <p className="text-[13px] leading-[1.5] text-gray-600">이름과 이메일은 함께 보내지 않아요. 답장이 필요하면 연락처를 같이 적어 주세요</p>
        <Btn onClick={send} loading={busy} disabled={!text.trim()}>
          후기 보내기
        </Btn>
      </Sheet>
      <Toast message={toast} />
    </>
  );
}
