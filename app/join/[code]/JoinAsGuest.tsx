"use client";
// 초대 링크로 들어온 사람 : 가입 없이 [비회원으로 들어가기] (2026-12-16 테스트용)
// 이 기기 전용 익명 계정만 만들고(우리 집은 안 만듦) 화면을 새로 그림 → "들어갈까요?" + [들어가기]가 나옴
import { useState } from "react";
import { useRouter } from "next/navigation";
import { startGuest } from "@/utils/startGuest";
import { Btn } from "@/components/ui";

export default function JoinAsGuest() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      <Btn
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          const r = await startGuest({ household: false });
          if (!r.ok) {
            setBusy(false);
            return setError(r.message);
          }
          router.refresh();
        }}
      >
        {busy ? "준비하는 중…" : "비회원으로 들어가기"}
      </Btn>
    </>
  );
}
