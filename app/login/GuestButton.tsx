"use client";
// S3 : [비회원으로 시작하기] → 이 기기 전용 익명 계정 + 우리 집을 만들고 온보딩 (2026-12-16 테스트용, utils/startGuest.ts)
// 이미 비회원으로 쓰던 기기면 바로 홈
import { useState } from "react";
import { useRouter } from "next/navigation";
import { startGuest } from "@/utils/startGuest";

export default function GuestButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      {error && <p className="rounded-lg bg-error-soft p-2 text-center text-xs text-error">{error}</p>}
      <button
        type="button"
        disabled={busy}
        aria-busy={busy || undefined}
        onClick={async () => {
          setBusy(true);
          setError("");
          const r = await startGuest();
          if (!r.ok) {
            setBusy(false);
            return setError(r.message);
          }
          router.push(r.next);
          router.refresh();
        }}
        className={"!mb-6 w-full py-2 text-center text-xs text-gray-600 underline" + (busy ? " link-loading" : "")}
      >
        비회원으로 시작하기
      </button>
    </>
  );
}
