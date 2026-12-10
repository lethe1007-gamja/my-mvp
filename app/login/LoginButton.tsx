"use client";
// [Google로 시작하기] : 구글 화면으로 갔다가 /auth/callback 으로 돌아옴
import { useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn } from "@/components/ui";

export default function LoginButton() {
  const failed = useSearchParams().get("error");
  const start = async () => {
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback" },
    });
  };
  return (
    <>
      {failed && <p className="rounded-lg bg-red-50 p-2 text-center text-xs text-red-600">로그인하지 못했어요. 다시 시도해 주세요</p>}
      <Btn onClick={start}>Google로 시작하기</Btn>
    </>
  );
}
