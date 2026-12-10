"use client";
// S3 : [비회원으로 시작하기] → 입맛을 쿠키에 담을 준비. 이미 고른 입맛이 있으면 바로 홈
import { useRouter } from "next/navigation";
import { emptyGuest, readGuest, writeGuest } from "@/utils/guest";

export default function GuestButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        const g = readGuest();
        if (g && g.me.liked.length > 0) return router.push("/home");
        writeGuest(g ?? emptyGuest());
        router.push("/onboarding/likes");
      }}
      className="w-full py-2 text-center text-sm text-neutral-500 underline"
    >
      비회원으로 시작하기
    </button>
  );
}
