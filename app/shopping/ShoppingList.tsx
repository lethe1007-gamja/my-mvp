"use client";
// S17 : 체크박스. 누르면 바로 바뀌고(낙관적), 실패하면 되돌림
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

export type ShopLine = { id: number; name: string; amount: string; menus: string[]; checked: boolean };

export default function ShoppingList({ tab, lines }: { tab: "weekend" | "today"; lines: ShopLine[] }) {
  const [checked, setChecked] = useState(new Set(lines.filter((l) => l.checked).map((l) => l.id)));
  const [error, setError] = useState("");
  const allDone = lines.length > 0 && lines.every((l) => checked.has(l.id));

  async function toggle(id: number) {
    const on = !checked.has(id);
    const next = new Set(checked);
    if (on) next.add(id);
    else next.delete(id);
    setChecked(next);
    setError("");
    const { error } = await createClient().rpc("set_shopping_check", { p_tab: tab, p_ingredient_id: id, p_checked: on });
    if (error) {
      setChecked(checked);
      setError("저장하지 못했어요. 다시 시도해 주세요");
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-neutral-500">
        {allDone ? "장보기 끝! 다 샀어요" : `${lines.length}개 중 ${checked.size}개 샀어요`}
      </p>
      <ul className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
        {lines.map((l) => {
          const on = checked.has(l.id);
          return (
            <li key={l.id}>
              <label className="flex cursor-pointer items-start gap-3 p-3">
                <input type="checkbox" checked={on} onChange={() => toggle(l.id)} className="mt-0.5 h-4 w-4" />
                <div className="min-w-0 flex-1">
                  <p className={"text-sm " + (on ? "text-neutral-400 line-through" : "")}>
                    {l.name} <span className="text-neutral-500">{l.amount}</span>
                  </p>
                  <p className="text-[11px] text-neutral-400">{l.menus.join(" · ")}</p>
                </div>
              </label>
            </li>
          );
        })}
      </ul>
      {error && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
