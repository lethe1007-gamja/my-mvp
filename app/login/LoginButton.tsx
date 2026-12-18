"use client";
// [Google로 시작하기] [카카오로 시작하기] : 각 로그인 화면으로 갔다가 /auth/callback 으로 돌아옴
// 카카오는 이메일 없이 닉네임·프로필 사진만 받음 (decisions A5)
// S7 : 초대 링크에서 누르면 코드를 쿠키에 적어 둠 → callback이 /join/[코드]로 돌려보냄
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn } from "@/components/ui";
import { GoogleLogo, KakaoLogo, WithLogo } from "@/components/BrandLogos";
import { JOIN_COOKIE, NEXT_COOKIE } from "@/utils/guest";

export default function LoginButton({ joinCode }: { joinCode?: string }) {
  const sp = useSearchParams();
  const failed = sp.get("error");
  const left = sp.get("left");
  const out = sp.get("out");
  // busy : 누른 버튼을 기억 → 그 버튼만 빛줄기 로딩, 다른 버튼은 회색 없이 모양 그대로 두고 누르는 것만 막음 (12-18)
  const [busy, setBusy] = useState<false | "google" | "kakao">(false);
  const start = async (provider: "google" | "kakao") => {
    if (busy) return;
    setBusy(provider);
    document.cookie = `${NEXT_COOKIE}=; path=/; max-age=0`; // 가입하다 만 기록이 남아 있으면 지움
    document.cookie = joinCode ? `${JOIN_COOKIE}=${joinCode}; path=/; max-age=1800; samesite=lax` : `${JOIN_COOKIE}=; path=/; max-age=0`;
    const { error } = await createClient().auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin + "/auth/callback",
        // Supabase가 scopes에 account_email을 자동으로 덧붙여서(KOE205), scope 쿼리로 통째로 덮어씀
        ...(provider === "kakao" ? { queryParams: { scope: "profile_nickname profile_image" } } : {}),
      },
    });
    if (error) setBusy(false);
  };
  return (
    <>
      {left && <p className="rounded-lg bg-gray-200 p-2 text-center text-xs text-gray-600">탈퇴했어요. 그동안 써 주셔서 고마워요</p>}
      {out && <p className="rounded-lg bg-gray-200 p-2 text-center text-xs text-gray-600">로그아웃했어요</p>}
      {failed && <p className="rounded-lg bg-error-soft p-2 text-center text-xs text-error">로그인하지 못했어요. 다시 시도해 주세요</p>}
      <Btn ghost loading={busy === "google"} onClick={() => start("google")}>
        <WithLogo logo={<GoogleLogo />}>Google로 시작하기</WithLogo>
      </Btn>
      <Btn ghost loading={busy === "kakao"} onClick={() => start("kakao")}>
        <WithLogo logo={<KakaoLogo />}>카카오로 시작하기</WithLogo>
      </Btn>
    </>
  );
}
