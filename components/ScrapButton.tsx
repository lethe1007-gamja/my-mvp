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
  float,
  cream,
}: {
  recipeId: number;
  on: boolean;
  guest: boolean;
  onToast: (message: string) => void;
  onChange?: (on: boolean) => void;
  size?: string;
  // cream : 꺼졌을 때 흰 면 대신 채도 없는 연한 회색 #EFEFEF (레시피 상세 아래 버튼 줄, 흰 카드와 겹쳐도 보이게. 12-19 작성자 : 미색 → 회색)
  cream?: boolean;
  // float : 사진 위에 뜨는 동그라미 (랜덤 메뉴 카드, 12-17). 꺼짐 = 흰 면 + 검정 선 별, 켜짐 = 검정 면 + 흰 선 별
  float?: boolean;
}) {
  const [on, setOn] = useState(on0);
  const [busy, setBusy] = useState(false);
  const [loginReason, setLoginReason] = useState<string | null>(null);

  async function toggle() {
    if (guest) return setLoginReason("스크랩하려면 비회원으로 계속해 주세요");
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
        className={
          size +
          " press flex shrink-0 items-center justify-center " +
          (float ? "rounded-full shadow-float " + (on ? "bg-primary text-white" : (cream ? "bg-[#EFEFEF]" : "bg-white/90") + " text-gray-900") : "rounded-cta " + (on ? "bg-primary text-white" : "bg-gray-200 text-gray-900"))
        }
      >
        <Star size={float ? 20 : 22} />
      </button>
      <LoginSheet reason={loginReason} onClose={() => setLoginReason(null)} />
    </>
  );
}
