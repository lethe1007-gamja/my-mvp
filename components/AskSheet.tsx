"use client";
// 메뉴 하나 물어보기 창 : [카카오톡·메신저로 물어보기] [링크 복사] (S13). 레시피 화면·랜덤 메뉴가 같이 씀
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Btn, Sheet } from "@/components/ui";
import { askedToast, hasOpenAsk } from "@/utils/toasts";

const ASK = { today: "오늘 저녁 뭐 먹을까?", weekend: "이번 주말 뭐 만들까?" } as const;

export default function AskSheet({
  recipe,
  onClose,
  onDone,
}: {
  recipe: { id: number; name: string; tab: "today" | "weekend" } | null;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  // busy : 누른 버튼("share"·"copy")을 기억 → 그 버튼만 빛줄기 로딩, 다른 버튼은 모양 그대로 두고 누르는 것만 막음 (12-18)
  const [busy, setBusy] = useState<false | "share" | "copy">(false);

  async function send(how: "share" | "copy") {
    if (!recipe) return;
    setBusy(how);
    const supabase = createClient();
    const closedPrev = await hasOpenAsk(supabase, recipe.tab);
    const { data: token, error } = await supabase.rpc("create_ask", { p_tab: recipe.tab, p_recipe_ids: [recipe.id] });
    if (error || !token) {
      setBusy(false);
      return onDone("보내지 못했어요. 다시 시도해 주세요");
    }
    const url = `${window.location.origin}/ask/${token}`;
    try {
      if (how === "share" && navigator.share) await navigator.share({ text: `${ASK[recipe.tab]} ${recipe.name} 어때?`, url });
      else await navigator.clipboard.writeText(url);
    } catch {
      // 공유 창을 닫은 경우 : 물어보기는 이미 만들어짐
    }
    setBusy(false);
    onClose();
    onDone(askedToast(how === "copy" || !navigator.share, closedPrev));
  }

  return (
    <Sheet open={recipe !== null} onClose={() => !busy && onClose()}>
      <p className="text-sm font-semibold">{recipe?.name} 물어보기</p>
      <p className="text-xs text-gray-600">{recipe?.tab === "weekend" ? "짝꿍이 고르면 주말 밀프렙 맨 위에 보여요" : "짝꿍이 답하면 홈 맨 위에 보여요"}</p>
      <Btn loading={busy === "share"} onClick={() => !busy && send("share")}>
        카카오톡·메신저로 물어보기
      </Btn>
      <Btn ghost loading={busy === "copy"} onClick={() => !busy && send("copy")}>
        링크 복사
      </Btn>
      <p className="pt-1 text-xs text-gray-500">링크를 받은 사람은 로그인 없이 마음에 드는 걸 고를 수 있어요</p>
    </Sheet>
  );
}
