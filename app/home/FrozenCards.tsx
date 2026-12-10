"use client";
// S19 : 얼려 둔 메뉴 카드. [꺼내 먹었어요 +1] (5초 되돌리기 토스트, B8), −1 고치기, 막대
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export type FrozenItem = { id: string; recipeId: number; name: string; stored: number; eaten: number };

export default function FrozenCards({ items }: { items: FrozenItem[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);

  function show(text: string, undo?: () => void) {
    setToast({ text, undo });
    setTimeout(() => setToast((t) => (t?.text === text ? null : t)), undo ? 5000 : 2500);
  }

  async function eat(item: FrozenItem, delta: 1 | -1, fromUndo = false) {
    setBusy(true);
    const { error } = await createClient().rpc("eat_prep_item", { p_item_id: item.id, p_delta: delta });
    setBusy(false);
    if (error) return show("저장하지 못했어요. 다시 시도해 주세요");
    router.refresh();
    if (fromUndo) show("되돌렸어요");
    else if (delta === 1) show(`${item.name} 1번 꺼내 먹었어요`, () => eat(item, -1, true));
    else show("1번 줄였어요");
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-neutral-500">얼려 둔 주말 메뉴</p>
      {items.map((i) => {
        const left = i.stored - i.eaten;
        return (
          <div key={i.id} className="space-y-2 rounded-xl bg-neutral-900 p-3 text-white">
            <div className="flex items-baseline justify-between">
              <Link href={`/recipes/${i.recipeId}`} className="text-sm font-semibold">
                {i.name}
              </Link>
              <span className="text-xs text-neutral-300">{left > 0 ? `${left}번 남음` : "다 먹었어요 ✓"}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full bg-white" style={{ width: `${i.stored ? (i.eaten / i.stored) * 100 : 0}%` }} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-300">
                {i.stored}번 중 {i.eaten}번
              </span>
              {i.eaten > 0 && (
                <button disabled={busy} onClick={() => eat(i, -1)} aria-label="1번 줄이기" className="h-7 w-7 rounded-full bg-white/15 text-sm disabled:opacity-50">
                  −
                </button>
              )}
              {left > 0 && (
                <button disabled={busy} onClick={() => eat(i, 1)} className="ml-auto rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 disabled:opacity-50">
                  꺼내 먹었어요 +1
                </button>
              )}
            </div>
          </div>
        );
      })}
      {toast && (
        <div className="fixed inset-x-0 bottom-6 z-20 mx-auto flex w-fit items-center gap-3 rounded-full bg-neutral-900 px-4 py-2 text-xs text-white shadow-lg">
          <span>{toast.text}</span>
          {toast.undo && (
            <button
              onClick={() => {
                const u = toast.undo!;
                setToast(null);
                u();
              }}
              className="font-semibold underline"
            >
              되돌리기
            </button>
          )}
        </div>
      )}
    </div>
  );
}
