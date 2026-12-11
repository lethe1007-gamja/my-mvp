"use client";
// 임시 [로그아웃] 버튼 (S1)
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await createClient().auth.signOut();
        router.replace("/login?out=1");
        router.refresh();
      }}
      className="text-xs text-neutral-500 underline"
    >
      로그아웃
    </button>
  );
}
