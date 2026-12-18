"use client";
// 비회원(익명 계정)이 상대를 초대하려고 할 때 : 구글·카카오를 지금 계정에 연결(= 가입) → /invite 로 돌아와 코드 만들기 (2026-12-16)
// 새 계정을 만드는 게 아니라 지금 계정에 붙이는 거라 고른 입맛·메뉴·기록이 그대로 남음
// Supabase 설정 필요 : Anonymous sign-ins, Manual linking 켜기
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { NEXT_COOKIE } from "@/utils/guest";
import { Btn, Card } from "@/components/ui";
import { GoogleLogo, KakaoLogo, WithLogo } from "@/components/BrandLogos";

export default function SignUpCard({ failed }: { failed: boolean }) {
  // busy : 누른 버튼을 기억 → 그 버튼만 빛줄기 로딩, 다른 버튼은 회색 없이 모양 그대로 두고 누르는 것만 막음 (12-18)
  const [busy, setBusy] = useState<false | "google" | "kakao">(false);
  const [error, setError] = useState(failed ? "연결하지 못했어요. 이미 가입한 계정이면 다른 구글·카카오 계정으로 해 주세요" : "");

  async function link(provider: "google" | "kakao") {
    setBusy(provider);
    setError("");
    document.cookie = `${NEXT_COOKIE}=/invite; path=/; max-age=300; samesite=lax`;
    const { error: e } = await createClient().auth.linkIdentity({
      provider,
      options: {
        redirectTo: window.location.origin + "/auth/callback",
        // 카카오는 이메일 없이 닉네임·프로필 사진만 받음 (decisions A5, LoginButton과 같음)
        ...(provider === "kakao" ? { queryParams: { scope: "profile_nickname profile_image" } } : {}),
      },
    });
    if (e) {
      setBusy(false);
      setError("가입 화면을 열지 못했어요. 잠시 뒤 다시 시도해 주세요");
    }
  }

  return (
    <Card>
      <p className="text-lg font-semibold">짝꿍을 초대하려면 가입이 필요해요</p>
      <p className="mt-1 text-sm text-gray-600">
        지금까지 고른 입맛·메뉴·기록은 그대로 이어져요. 가입하면 초대 링크와 6자리 코드를 바로 만들어요
      </p>
      {error && <p className="mt-3 rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      <div className="mt-4 space-y-2">
        <Btn ghost loading={busy === "google"} onClick={() => !busy && link("google")}>
          <WithLogo logo={<GoogleLogo />}>Google로 가입하기</WithLogo>
        </Btn>
        <Btn ghost loading={busy === "kakao"} onClick={() => !busy && link("kakao")}>
          <WithLogo logo={<KakaoLogo />}>카카오로 가입하기</WithLogo>
        </Btn>
      </div>
    </Card>
  );
}
