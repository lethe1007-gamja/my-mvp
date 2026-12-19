"use client";
// 레시피 아래 버튼 : [☆](스크랩 S22) [바로 정하기] [물어보기] (와이어프레임 recipe)
// 정한 뒤 연 주말 레시피·제철 원문 레시피는 [☆] [공유하기] (PRD, S23)
// [12-17] 떠 있는 버튼 줄 : 선·면 없이 화면 아래 16px에 띄움. 별은 흰 동그라미 48px, 버튼은 캡슐형 M 48px(홈과 같은 [바로 정하기 블랙 | 물어보기 주황]), 모두 옅은 그림자
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import LoginSheet from "@/components/LoginSheet";
import AskSheet from "@/components/AskSheet";
import ScrapButton from "@/components/ScrapButton";
import ShareSheet, { type ShareTarget } from "@/components/ShareSheet";
import { Btn, Tick, Toast } from "@/components/ui";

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
  // busy : [바로 정하기]를 누른 동안. 그 버튼만 빛줄기 로딩, 다른 버튼은 회색 없이 누르는 것만 막음 (12-18)
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loginReason, setLoginReason] = useState<string | null>(null);
  const [share, setShare] = useState<ShareTarget | null>(null);
  const shareOnly = tab === "seasonal" || (tab === "weekend" && decided);

  function flash(text: string) {
    setToast(text);
    setTimeout(() => setToast((t) => (t === text ? null : t)), 2500);
  }

  async function decide() {
    if (guest) return setLoginReason("메뉴를 정하려면 비회원으로 계속해 주세요");
    if (room <= 0) return flash(tab === "weekend" ? "주말 메뉴는 3개까지 정할 수 있어요" : "오늘 저녁 메뉴는 3개까지 정할 수 있어요");
    setBusy(true);
    const { error } = await createClient().rpc(tab === "weekend" ? "decide_weekend" : "decide_tonight", { p_recipe_ids: [id] });
    setBusy(false);
    if (error) return flash(error.message.includes("3개") ? "3개까지 정할 수 있어요" : "정하지 못했어요. 다시 시도해 주세요");
    flash(tab === "weekend" ? "이번 주말 메뉴로 정했어요 · 주말 밀프렙 맨 위에 보여요" : "오늘 저녁 메뉴로 정했어요 · 홈 맨 위에 보여요");
    router.refresh();
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 mx-auto flex w-full max-w-md gap-2 px-6 [&>*]:pointer-events-auto">
      <ScrapButton recipeId={id} on={scraped} guest={guest} onToast={flash} size="h-11 w-11" float cream />
      {shareOnly && (
        <div className="flex-1 rounded-full shadow-float">
          <Btn
            pill
            size="md"
            onClick={() => !busy && (guest ? setLoginReason("공유하려면 비회원으로 계속해 주세요") : setShare({ kind: "recipe", recipeId: id, names: [name], weekly: true }))}
          >
            공유하기
          </Btn>
        </div>
      )}
      {!shareOnly && (
        <>
          <div className="flex-1 rounded-full shadow-float">
            {decided ? (
              <Btn ghost pill size="md" disabled>
                결정 메뉴 <Tick />
              </Btn>
            ) : (
              <Btn secondary pill size="md" loading={busy} onClick={decide}>
                바로 정하기
              </Btn>
            )}
          </div>
          <div className="flex-1 rounded-full shadow-float">
            <Btn pill size="md" onClick={() => !busy && (guest ? setLoginReason("짝꿍에게 물어보려면 비회원으로 계속해 주세요") : setSheet(true))}>
              물어보기
            </Btn>
          </div>
        </>
      )}
      <AskSheet recipe={sheet && tab !== "seasonal" ? { id, name, tab } : null} onClose={() => setSheet(false)} onDone={flash} />
      <ShareSheet target={share} onClose={() => setShare(null)} onDone={flash} />
      <LoginSheet reason={loginReason} onClose={() => setLoginReason(null)} />
      <Toast message={toast} />
    </div>
  );
}
