"use client";
// [Google로 시작하기] : 구글 화면으로 갔다가 /auth/callback 으로 돌아옴
// S7 : 초대 링크에서 누르면 코드를 쿠키에 적어 둠 → callback이 /join/[코드]로 돌려보냄
import { useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn } from "@/components/ui";
import { JOIN_COOKIE } from "@/utils/guest";

export default function LoginButton({ joinCode }: { joinCode?: string }) {
  const sp = useSearchParams();
  const failed = sp.get("error");
  const left = sp.get("left");
  const out = sp.get("out");
  const start = async () => {
    document.cookie = joinCode ? `${JOIN_COOKIE}=${joinCode}; path=/; max-age=1800; samesite=lax` : `${JOIN_COOKIE}=; path=/; max-age=0`;
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback" },
    });
  };
  return (
    <>
      {left && <p className="rounded-lg bg-neutral-100 p-2 text-center text-xs text-neutral-600">탈퇴했어요. 그동안 써 주셔서 고마워요</p>}
      {out && <p className="rounded-lg bg-neutral-100 p-2 text-center text-xs text-neutral-600">로그아웃했어요</p>}
      {failed && <p className="rounded-lg bg-red-50 p-2 text-center text-xs text-red-600">로그인하지 못했어요. 다시 시도해 주세요</p>}
      <Btn onClick={start}>Google로 시작하기</Btn>
    </>
  );
}