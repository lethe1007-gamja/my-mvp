"use client";
// S23 : 공유 창 [카카오톡·메신저로 보내기] [링크 복사]. 물어보기와 달리 답을 받지 않고 알리기만 함 (PRD)
// 받은 사람은 로그인 없이 그 공유 1건만 봄 (A4). 결정 메뉴 머리글·레시피 화면이 같이 씀
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Btn, Sheet, SheetHeader } from "@/components/ui";

// weekly : 링크가 그 주 일요일까지 (주말 결정 메뉴, 주말·제철 레시피). 아니면 그날 끝까지
export type ShareTarget = { kind: "today" | "weekend" | "recipe"; recipeId?: number; names: string[]; weekly: boolean };

const LEAD = { today: "오늘 저녁은", weekend: "이번 주말엔", recipe: "이 레시피 어때?" } as const;

export default function ShareSheet({ target, onClose, onDone }: { target: ShareTarget | null; onClose: () => void; onDone: (message: string) => void }) {
  // busy : 누른 버튼("share"·"copy")을 기억 → 그 버튼만 빛줄기 로딩, 다른 버튼은 모양 그대로 두고 누르는 것만 막음 (12-18)
  const [busy, setBusy] = useState<false | "share" | "copy">(false);

  async function send(how: "share" | "copy") {
    if (!target) return;
    setBusy(how);
    const { data: token, error } = await createClient().rpc("create_share", { p_kind: target.kind, p_recipe_id: target.recipeId ?? null });
    if (error || !token) {
      setBusy(false);
      return onDone("공유하지 못했어요. 다시 시도해 주세요");
    }
    const url = `${window.location.origin}/share/${token}`;
    const text = target.kind === "recipe" ? `${LEAD.recipe} ${target.names[0]}` : `${LEAD[target.kind]} ${target.names.join(", ")}!`;
    let copied = how === "copy" || !navigator.share;
    try {
      if (!copied) await navigator.share({ text, url });
      else await navigator.clipboard.writeText(url);
    } catch {
      copied = false; // 공유 창을 닫은 경우 : 링크는 이미 만들어짐
    }
    setBusy(false);
    onClose();
    onDone(copied ? "링크를 복사했어요" : "공유했어요");
  }

  const title = target?.kind === "today" ? "오늘 저녁 결정 메뉴 공유" : target?.kind === "weekend" ? "주말 결정 메뉴 공유" : `${target?.names[0] ?? ""} 공유`;
  return (
    // 12-18 : 시트 머리를 장보기 시트와 같게(SheetHeader 20px 제목 + X, 끌어서 닫기 없음)
    <Sheet
      open={target !== null}
      onClose={() => !busy && onClose()}
      noDrag
      header={
        <SheetHeader
          title={title}
          sub={target?.kind === "recipe" ? "레시피와 장보기 목록을 보내요" : `${target?.names.join(" · ")} · 레시피와 장보기 목록을 보내요`}
          onClose={() => !busy && onClose()}
        />
      }
    >
      <Btn loading={busy === "share"} onClick={() => !busy && send("share")}>
        카카오톡·메신저로 보내기
      </Btn>
      <Btn ghost loading={busy === "copy"} onClick={() => !busy && send("copy")}>
        링크 복사
      </Btn>
      <p className="pt-1 text-center text-[12px] text-gray-500">링크를 받은 사람은 로그인 없이 볼 수 있어요 · {target?.weekly ? "이번 주 일요일까지" : "오늘 하루만"}</p>
    </Sheet>
  );
}
