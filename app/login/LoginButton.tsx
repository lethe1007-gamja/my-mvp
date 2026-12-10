"use client";
// [Google로 시작하기] : 구글 화면으로 갔다가 /auth/callback 으로 돌아옴
import { useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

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
      {failed && <p className="rounded bg-red-50 p-2 text-sm text-red-700">로그인하지 못했어요. 다시 시도해 주세요</p>}
      <button onClick={start} className="rounded-lg border border-neutral-300 px-4 py-3 text-sm font-medium">
        Google로 시작하기
      </button>
    </>
  );
}
