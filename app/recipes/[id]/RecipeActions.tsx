"use client";
// 레시피 아래 버튼 : [☆](스크랩 S22, 아직 없음) [바로 정하기] [물어보기] (와이어프레임 recipe)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import LoginSheet from "@/components/LoginSheet";
import { Btn, Sheet, Toast } from "@/components/ui";

const ASK = { today: "오늘 저녁 뭐 먹을까?", weekend: "이번 주말 뭐 만들까?" } as const;

export default function RecipeActions({ id, name, tab, guest, decided, room }: { id: number; name: string; tab: "today" | "weekend"; guest: boolean; decided: boolean; room: number }) {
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

  async function send(how: "share" | "copy") {
    setBusy(true);
    const { data: token, error } = await createClient().rpc("create_ask", { p_tab: tab, p_recipe_ids: [id] });
    if (error || !token) {
      setBusy(false);
      return flash("보내지 못했어요. 다시 시도해 주세요");
    }
    const url = `${window.location.origin}/ask/${token}`;
    try {
      if (how === "share" && navigator.share) await navigator.share({ text: `${ASK[tab]} ${name} 어때?`, url });
      else await navigator.clipboard.writeText(url);
    } catch {
      // 공유 창을 닫은 경우 : 물어보기는 이미 만들어짐
    }
    setBusy(false);
    setSheet(false);
    flash(how === "copy" || !navigator.share ? "링크를 복사했어요 · 답이 오면 알려 드려요" : "물어봤어요 · 답이 오면 알려 드려요");
  }

  return (
    <div className="flex shrink-0 gap-2 border-t border-neutral-200 p-4">
      <button aria-label="스크랩 (준비 중)" disabled className="flex h-12 w-12 shrink-0 cursor-not-allowed items-center justify-center rounded-xl border border-neutral-300 bg-white text-lg text-neutral-700 opacity-40">
        ☆
      </button>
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
      <Sheet open={sheet} onClose={() => !busy && setSheet(false)}>
        <p className="text-sm font-semibold">{name} 물어보기</p>
        <p className="text-[11px] text-neutral-500">{tab === "weekend" ? "상대가 고르면 주말 밀프렙 맨 위에 보여요" : "상대가 답하면 홈 맨 위에 보여요"}</p>
        <Btn disabled={busy} onClick={() => send("share")}>
          카카오톡·메신저로 물어보기
        </Btn>
        <Btn ghost disabled={busy} onClick={() => send("copy")}>
          링크 복사
        </Btn>
        <p className="pt-1 text-[11px] text-neutral-400">링크를 받은 사람은 로그인 없이 마음에 드는 걸 고를 수 있어요</p>
      </Sheet>
      <LoginSheet reason={loginReason} onClose={() => setLoginReason(null)} />
      <Toast message={toast} />
    </div>
  );
}
