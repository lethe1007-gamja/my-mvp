"use client";
// 레시피 아래 버튼 : [☆](스크랩 S22) [바로 정하기] [물어보기] (와이어프레임 recipe). 제철 원문 레시피는 [☆]만 (PRD)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import LoginSheet from "@/components/LoginSheet";
import AskSheet from "@/components/AskSheet";
import ScrapButton from "@/components/ScrapButton";
import { Btn, Toast } from "@/components/ui";

export default function RecipeActions({
  id,
  name,
  tab,
  guest,
  decided,
  room,
  scraped,
}: {
  id: number;
  name: string;
  tab: "today" | "weekend" | "seasonal";
  guest: boolean;
  decided: boolean;
  room: number;
  scraped: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loginReason, setLoginReason] = useState<string | null>(null);

  function flash(text: string) {
    setToast(text);
    setTimeout(() => setToast((t) => (t === text ? null : t)), 2500);
  }

  async function decide() {
    if (guest) return setLoginReason("메뉴를 정하려면 로그인이 필요해요");
    if (room <= 0) return flash(tab === "weekend" ? "주말 메뉴는 3개까지 정할 수 있어요" : "오늘 저녁 메뉴는 3개까지 정할 수 있어요");
    setBusy(true);
    const { error } = await createClient().rpc(tab === "weekend" ? "decide_weekend" : "decide_tonight", { p_recipe_ids: [id] });
    setBusy(false);
    if (error) return flash(error.message.includes("3개") ? "3개까지 정할 수 있어요" : "정하지 못했어요. 다시 시도해 주세요");
    flash(tab === "weekend" ? "이번 주말 메뉴로 정했어요 · 주말 밀프렙 맨 위에 보여요" : "오늘 저녁 메뉴로 정했어요 · 홈 맨 위에 보여요");
    router.refresh();
  }

  return (
    <div className="flex shrink-0 gap-2 border-t border-neutral-200 p-4">
      <ScrapButton recipeId={id} on={scraped} guest={guest} onToast={flash} />
      {tab === "seasonal" && <p className="flex-1 self-center text-[11px] text-neutral-400">제철 원문 레시피는 스크랩만 할 수 있어요</p>}
      {tab !== "seasonal" && (
        <>
          <div className="flex-1">
            {decided ? (
              <Btn ghost disabled>
                결정 메뉴 ✓
              </Btn>
            ) : (
              <Btn ghost disabled={busy} onClick={decide}>
                바로 정하기
              </Btn>
            )}
          </div>
          <div className="flex-1">
            <Btn disabled={busy} onClick={() => (guest ? setLoginReason("상대에게 물어보려면 로그인이 필요해요") : setSheet(true))}>
              물어보기
            </Btn>
          </div>
        </>
      )}
      <AskSheet recipe={sheet && tab !== "seasonal" ? { id, name, tab } : null} onClose={() => setSheet(false)} onDone={flash} />
      <LoginSheet reason={loginReason} onClose={() => setLoginReason(null)} />
      <Toast message={toast} />
    </div>
  );
}
