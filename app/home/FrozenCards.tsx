"use client";
// S19 : 보관 중인 주말 메뉴 카드 (예전 이름 "이번 주 담아 둔 주말 메뉴"·"얼려 둔 주말 메뉴"). [꺼내 먹었어요] (5초 되돌리기 토스트, B8), [편집]
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { ChevronRight } from "lucide-react";
import { Stepper, Tick, Toast } from "@/components/ui";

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

  const leftAll = items.reduce((a, i) => a + Math.max(i.stored - i.eaten, 0), 0);

  // 12-18 정리 (작성자) : 이름 "보관 중인 주말 메뉴", [수 고치기] → [편집], 카드 높이 줄임
  // 머리 한 줄(15px Bold + 남은 합계) · 메뉴 줄 두 줄(이름 / 칸 막대 + "남은 N/M번") · 오른쪽 [꺼내 먹었어요] 알약 32px
  return (
    <div className="mb-7 rounded-card bg-white px-5 pb-1 pt-3.5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 text-[15px] font-bold tracking-[-0.02em]">
          보관 중인 주말 메뉴{leftAll > 0 && <span className="ml-1.5 font-semibold text-gray-500">남은 {leftAll}번</span>}
        </h2>
        <button className="press -my-1.5 shrink-0 py-1.5 text-[13px] font-semibold text-gray-600" onClick={() => setFix(!fix)}>
          {fix ? "완료" : "편집"}
        </button>
      </div>
      <ul className="mt-1 divide-y divide-gray-100">
        {items.map((i) => {
          const left = i.stored - i.eaten;
          return (
            <li key={i.id} className="py-2.5">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <Link href={`/recipes/${i.recipeId}`} className="inline-flex max-w-full items-center text-[15px] font-semibold">
                    <span className="truncate">{i.name}</span>
                    <ChevronRight size={16} className="shrink-0 text-gray-400" aria-hidden />
                  </Link>
                  {/* 칸 막대 : 한 칸 = 두 사람이 한 번 먹는 양. 남은 칸 검정, 먹은 칸 연회색 */}
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex w-24 gap-0.5" aria-hidden>
                      {Array.from({ length: i.stored }, (_, k) => (
                        <span key={k} className={"h-1.5 flex-1 rounded-full " + (k < i.eaten ? "bg-gray-200" : "bg-primary")} />
                      ))}
                    </div>
                    <span className="text-[12px] text-gray-500">
                      {left > 0 ? (
                        <>
                          <b className="font-semibold text-gray-900">남은 {left}</b>/{i.stored}번
                        </>
                      ) : (
                        <>
                          다 먹었어요 <Tick />
                        </>
                      )}
                    </span>
                  </div>
                </div>
                {left > 0 ? (
                  <button disabled={busy || fix} onClick={() => eat(i, 1)} className="press h-8 shrink-0 rounded-full bg-primary px-3 text-[13px] font-semibold text-white disabled:opacity-40">
                    꺼내 먹었어요
                  </button>
                ) : (
                  <span className="flex h-8 shrink-0 items-center rounded-full bg-gray-100 px-3 text-[13px] font-semibold text-gray-500">다 먹음</span>
                )}
              </div>
              {fix && (
                <div className="mt-2 flex items-center justify-between rounded-xl bg-gray-50 py-1.5 pl-3 pr-2 text-[13px]">
                  <span className="text-gray-600">꺼내 먹은 번 수</span>
                  <Stepper value={i.eaten} min={0} max={i.stored} onChange={(v) => !busy && eat(i, v > i.eaten ? 1 : -1)} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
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
    </div>
  );
}
