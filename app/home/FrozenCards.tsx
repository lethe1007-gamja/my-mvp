"use client";
// S19 : 얼려 둔 메뉴 카드 (와이어프레임 "이번 주 담아 둔 주말 메뉴"). [꺼내 먹었어요 +1] (5초 되돌리기 토스트, B8), [수 고치기]
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Card, Stepper, Tick, Toast } from "@/components/ui";

export type FrozenItem = { id: string; recipeId: number; name: string; stored: number; eaten: number };

export default function FrozenCards({ items }: { items: FrozenItem[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [fix, setFix] = useState(false);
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
    else if (delta === 1 && !fix) show(`${item.name} 1번 꺼내 먹었어요`, () => eat(item, -1, true));
    else show("꺼내 먹은 번 수를 고쳤어요");
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-neutral-400">이번 주 담아 둔 주말 메뉴</p>
        <button className="text-[11px] text-neutral-500 underline" onClick={() => setFix(!fix)}>
          {fix ? "닫기" : "수 고치기"}
        </button>
      </div>
      <div className="mt-2 space-y-3">
        {items.map((i) => {
          const left = i.stored - i.eaten;
          return (
            <div key={i.id} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <Link href={`/recipes/${i.recipeId}`} className="text-sm font-semibold">
                  {i.name}
                </Link>
                <div className="mt-1 flex flex-wrap gap-1">
                  {Array.from({ length: i.stored }, (_, k) => (
                    <span key={k} className={"h-1.5 w-5 rounded-full " + (k < i.eaten ? "bg-neutral-800" : "bg-neutral-300")} />
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-neutral-500">{left > 0 ? `담아 둔 ${i.stored}번 중 ${i.eaten}번 먹음 · 남은 ${left}번` : <>{i.stored}번 다 먹었어요 <Tick /></>}</p>
              </div>
              {left > 0 ? (
                <button disabled={busy} onClick={() => eat(i, 1)} className="shrink-0 rounded-lg bg-neutral-800 px-3 py-2 text-xs text-white disabled:opacity-50">
                  꺼내 먹었어요 +1
                </button>
              ) : (
                <span className="shrink-0 rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-500">다 먹음</span>
              )}
            </div>
          );
        })}
      </div>
      {fix && (
        <div className="mt-3 space-y-2 border-t border-neutral-200 pt-3">
          {items.map((i) => (
            <div key={i.id} className="flex items-center justify-between text-xs">
              <span>{i.name} · 꺼내 먹은 번 수</span>
              <Stepper value={i.eaten} min={0} max={i.stored} onChange={(v) => !busy && eat(i, v > i.eaten ? 1 : -1)} />
            </div>
          ))}
        </div>
      )}
      <Toast
        message={toast?.text ?? null}
        onUndo={
          toast?.undo
            ? () => {
                const u = toast.undo!;
                setToast(null);
                u();
              }
            : null
        }
      />
    </Card>
  );
}
