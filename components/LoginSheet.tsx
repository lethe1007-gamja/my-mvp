"use client";
// S3 : 예전 방식(쿠키만) 비회원이 저장하는 버튼을 누르면 뜨는 창
// 2026-12-16 테스트용으로 바꿈 : 로그인 대신 [비회원으로 계속하기] → 이 기기 전용 익명 계정을 만들고 고른 입맛을 옮긴 뒤 화면을 새로 그림
// 그 뒤로는 회원과 같은 기능을 다 씀. 가입은 상대를 초대할 때만 (app/invite)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { startGuest } from "@/utils/startGuest";
import { Btn, Sheet, SheetHeader } from "@/components/ui";

export default function LoginSheet({ reason, onClose }: { reason: string | null; onClose: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const start = async () => {
    setBusy(true);
    setError("");
    const r = await startGuest();
    setBusy(false);
    if (!r.ok) return setError(r.message);
    onClose();
    if (r.next === "/onboarding/likes") router.push(r.next);
    router.refresh();
  };
  return (
    // 12-18 : 시트 머리를 장보기 시트와 같게(SheetHeader + X)
    <Sheet open={reason !== null} onClose={onClose} noDrag header={<SheetHeader title={reason} sub="가입 없이 이 기기에 저장하며 쓸 수 있어요. 고른 입맛도 그대로 가져가요" onClose={onClose} />}>
      {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      <Btn onClick={start} loading={busy}>비회원으로 계속하기</Btn>
      <Btn ghost onClick={onClose}>나중에</Btn>
    </Sheet>
  );
}
