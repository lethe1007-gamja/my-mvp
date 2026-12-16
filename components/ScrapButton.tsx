"use client";
// S22 : 별(Star) 스크랩 버튼 (레시피 화면·랜덤 메뉴). 누를 때마다 켜고 끔, 비회원이면 로그인 창
// 모양 : 꺼짐 = gray-200 면 + 검정 선 별, 켜짐 = 검정 면 + 흰 선 별 ("고른 것 = 검정 면", 속 채운 아이콘은 안 씀)
// 결과 문구는 onToast로 화면의 토스트에 띄움 (B8)
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import LoginSheet from "@/components/LoginSheet";
import { Star } from "lucide-react";

export default function ScrapButton({
  recipeId,
  on: on0,
  guest,
  onToast,
  onChange,
  size = "h-12 w-12",
}: {
  recipeId: number;
  on: boolean;
  guest: boolean;
  onToast: (message: string) => void;
  onChange?: (on: boolean) => void;
  size?: string;
}) {
  const [on, setOn] = useState(on0);
  const [busy, setBusy] = useState(false);
  const [loginReason, setLoginReason] = useState<string | null>(null);

  async function toggle() {
    if (guest) return setLoginReason("스크랩한 레시피를 모아 보려면 로그인이 필요해요");
    setBusy(true);
    const { data, error } = await createClient().rpc("toggle_scrap", { p_recipe_id: recipeId });
    setBusy(false);
    if (error) return onToast("스크랩하지 못했어요. 다시 시도해 주세요");
    setOn(Boolean(data));
    onChange?.(Boolean(data));
    onToast(data ? "스크랩했어요 · 프로필에서 모아 봐요" : "스크랩을 뺐어요");
  }

  return (
    <>
      <button
        type="button"
        aria-label={on ? "스크랩 빼기" : "스크랩"}
        aria-pressed={on}
        disabled={busy}
        onClick={toggle}
        className={size + " press flex shrink-0 items-center justify-center rounded-cta " + (on ? "bg-primary text-white" : "bg-gray-200 text-gray-900")}
      >
        <Star size={22} />
      </button>
      <LoginSheet reason={loginReason} onClose={() => setLoginReason(null)} />
    </>
  );
}
