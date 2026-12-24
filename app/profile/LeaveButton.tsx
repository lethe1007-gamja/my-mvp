"use client";
// S31 : [탈퇴하기] → 확인 창 → 계정 지우기 (decisions A7). 지운 뒤 브라우저 쪽 로그인·비회원 쿠키도 지우고 로그인 화면으로
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { GUEST_COOKIE } from "@/utils/guest";
import { Btn, Sheet, SheetHeader } from "@/components/ui";

export default function LeaveButton({ partner }: { partner: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function leave() {
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error: e } = await supabase.rpc("leave_account");
    if (e) {
      setBusy(false);
      setError("탈퇴하지 못했어요. 다시 시도해 주세요");
      return;
    }
    // 계정은 이미 지워졌으니 이 브라우저의 로그인 정보만 지움 (서버에 알릴 필요 없음)
    await supabase.auth.signOut({ scope: "local" });
    document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0`;
    router.replace("/login?left=1");
    router.refresh();
  }

  return (
    <>
      {/* 글자 링크 → 캡슐 (2026-12-25 작성자) */}
      <Btn ghost pill fit size="md" onClick={() => setOpen(true)}>
        탈퇴하기
      </Btn>
      {/* 확인 창 (12-19 작성자 : 바텀시트 가이드로 통일. 머리 SheetHeader 18px + X, 설명 15px, 프라이머리 [탈퇴하기] + 터셔리 [취소]) */}
      <Sheet
        open={open}
        onClose={() => !busy && setOpen(false)}
        noDrag
        header={<SheetHeader title="정말 탈퇴할까요?" onClose={() => !busy && setOpen(false)} />}
      >
        <ul className="list-disc space-y-1.5 pb-2 pl-5 text-[15px] leading-[1.5] text-gray-700">
          <li>내 계정·입맛·이미지·부르는 이름이 지워져요</li>
          <li>{partner ? `우리 집 기록은 "떠난 사람"으로 ${partner}에게 남고, 내 자리는 비어요` : "혼자 쓰던 우리 집과 기록도 모두 지워져요"}</li>
          <li>같은 계정으로 다시 가입하면 처음부터 시작해요</li>
        </ul>
        {error && <p className="rounded-mid bg-error-soft p-3 text-[13px] text-error">{error}</p>}
        <Btn onClick={leave} loading={busy}>
          탈퇴하기
        </Btn>
        <Btn ghost onClick={() => setOpen(false)} disabled={busy}>
          취소
        </Btn>
      </Sheet>
    </>
  );
}
