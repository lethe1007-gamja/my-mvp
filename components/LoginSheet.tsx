"use client";
// S3 : 비회원이 저장하는 버튼을 누르면 뜨는 "로그인이 필요해요" 바텀시트
// 로그인하면 고른 입맛을 가져가고 홈으로 감 (하려던 일 이어 하기는 나중, 2026-12-10 결정)
import { createClient } from "@/utils/supabase/client";
import { Btn, Sheet } from "@/components/ui";

export default function LoginSheet({ reason, onClose }: { reason: string | null; onClose: () => void }) {
  const start = async () => {
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback" },
    });
  };
  return (
    <Sheet open={reason !== null} onClose={onClose}>
      <p className="text-sm font-semibold">{reason}</p>
      <p className="pb-1 text-xs text-neutral-500">로그인하면 지금 고른 입맛을 그대로 가져가요</p>
      <Btn onClick={start}>Google로 시작하기</Btn>
      <Btn ghost onClick={onClose}>나중에</Btn>
    </Sheet>
  );
}
