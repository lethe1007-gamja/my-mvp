"use client";
// S17 : 장보기 (와이어프레임 장보기 창). [재료별 | 메뉴별], 체크는 누르면 바로 바뀌고(낙관적) 실패하면 되돌림
// 체크는 재료 단위로 저장 → 메뉴별 보기에서도 같은 재료는 함께 체크됨
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Card, LinkBtn } from "@/components/ui";

export type ShopLine = { id: number; name: string; amount: string; menus: string[]; checked: boolean };
export type ShopMenu = { name: string; items: { id: number; text: string }[] };

export default function ShoppingList({ tab, lines, menus }: { tab: "weekend" | "today"; lines: ShopLine[]; menus: ShopMenu[] }) {
  const [checked, setChecked] = useState(new Set(lines.filter((l) => l.checked).map((l) => l.id)));
  const [view, setView] = useState<"item" | "menu">("item");
  const [error, setError] = useState("");
  const allDone = lines.length > 0 && lines.every((l) => checked.has(l.id));

  async function toggle(id: number) {
    const on = !checked.has(id);
    const prev = checked;
    const next = new Set(checked);
    if (on) next.add(id);
    else next.delete(id);
    setChecked(next);
    setError("");
    const { error } = await createClient().rpc("set_shopping_check", { p_tab: tab, p_ingredient_id: id, p_checked: on });
    if (error) {
      setChecked(prev);
      setError("저장하지 못했어요. 다시 시도해 주세요");
    }
  }

  const row = (key: string, id: number, label: React.ReactNode, sub?: string) => {
    const on = checked.has(id);
    return (
      <label key={key} className="flex cursor-pointer items-start gap-2 py-1.5 text-sm">
        <input type="checkbox" className="mt-1" checked={on} onChange={() => toggle(id)} />
        <span className="flex-1">
          <span className={on ? "text-neutral-400 line-through" : ""}>{label}</span>
          {sub && <span className="block text-[11px] text-neutral-400">{sub}</span>}
        </span>
      </label>
    );
  };

  return (
    <>
      <div>
        <p className="text-sm font-semibold">
          {tab === "today" ? "오늘 저녁" : "주말 밀프렙"} 결정 메뉴 {menus.length}개
        </p>
        <p className="mt-0.5 text-[11px] text-neutral-500">
          {menus.map((m) => m.name).join(" + ")} · {checked.size}/{lines.length} 담음
        </p>
      </div>

      {allDone && (
        <Card>
          <p className="text-sm font-semibold">장보기 끝! 다 샀어요</p>
          <p className="mt-0.5 text-xs text-neutral-500">{tab === "weekend" ? "다 만들면 주말 밀프렙 탭에서 담아 둔 번 수를 적어 주세요" : "맛있게 만들어 드세요"}</p>
          <div className="mt-2">
            <LinkBtn href={tab === "today" ? "/home" : "/home?tab=weekend"} ghost>
              홈으로
            </LinkBtn>
          </div>
        </Card>
      )}

      <div className="flex gap-1.5">
        {(
          [
            ["item", "재료별"],
            ["menu", "메뉴별"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} className={"rounded-full px-3 py-1 text-xs " + (view === k ? "bg-neutral-800 text-white" : "border border-neutral-300 text-neutral-500")}>
            {l}
          </button>
        ))}
      </div>

      {view === "item" ? (
        <div>{lines.map((l) => row(String(l.id), l.id, `${l.name} ${l.amount}`.trim(), l.menus.length > 1 ? l.menus.join(" · ") : undefined))}</div>
      ) : (
        <div className="space-y-3">
          {menus.map((m) => (
            <div key={m.name}>
              <p className="text-[11px] text-neutral-400">{m.name}</p>
              {m.items.map((it) => row(m.name + ":" + it.id, it.id, it.text))}
            </div>
          ))}
        </div>
      )}

      {error && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">{error}</p>}
      <p className="text-[11px] text-neutral-400">같은 재료는 합쳐서 보여요 · 두 사람이 같은 체크 상태를 봐요</p>
    </>
  );
}
