"use client";
// S17 : 장보기 목록 (장보기 시트·장보기 화면이 같이 씀). [재료별 | 메뉴별], 체크는 누르면 바로 바뀌고(낙관적) 실패하면 되돌림
// 체크는 재료 단위로 저장 → 메뉴별 보기에서도 같은 재료는 함께 체크됨
// 12-18 디자인 (design.md 장보기 규칙) : 위 "N개 남았어요" + 진행 막대 → 칩 [재료별 | 메뉴별] → 한 줄씩(왼쪽 원형 체크 · 이름 · 오른쪽 양)
//   담은 줄은 제자리에 그대로(12-18 작성자 : 아래로 옮기지 않음), 흐린 글자 + 취소선, 체크 동그라미는 gray-200 면(검정 면 안 씀)
//   시트 : 머리(제목·서브텍스트·X)는 위에 남고 아래만 스크롤(Sheet header), 끌어서 닫기 없음(Sheet noDrag), 맨 아래 [장보기 완료] (12-18 작성자 요청)
//   inSheet : 흰 시트 안이라 줄을 바로 놓고 구분선만. 화면(회색 바탕)에서는 흰 카드로 묶음
import { useState } from "react";
import { Check, ShoppingBasket } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { Btn, Chip, LinkBtn, Progress } from "@/components/ui";
import type { ShopLine, ShopMenu } from "@/utils/shopping";

export type { ShopLine, ShopMenu };

const LABEL = { today: "오늘 저녁", weekend: "주말 밀프렙" } as const;
// "오늘 저녁 · 김치찌개 · 계란말이" (시트 머리·화면 공통)
export const shopSub = (tab: "weekend" | "today", menus: { name: string }[]) => `${LABEL[tab]} · ${menus.map((m) => m.name).join(" · ")}`;

export default function ShoppingList({ tab, lines, menus, inSheet, onClose }: { tab: "weekend" | "today"; lines: ShopLine[]; menus: ShopMenu[]; inSheet?: boolean; onClose?: () => void }) {
  const [checked, setChecked] = useState(new Set(lines.filter((l) => l.checked).map((l) => l.id)));
  const [view, setView] = useState<"item" | "menu">("item");
  const [error, setError] = useState("");
  const total = lines.length;
  const done = lines.filter((l) => checked.has(l.id)).length;
  const allDone = total > 0 && done === total;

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

  // 한 줄 : 줄 전체가 누르는 곳 (44px 이상)
  const row = (key: string, id: number, name: string, amount: string, sub?: string) => {
    const on = checked.has(id);
    return (
      <li key={key}>
        <button type="button" onClick={() => toggle(id)} aria-pressed={on} className="press flex min-h-[52px] w-full items-center gap-3 py-2.5 text-left">
          <span className={"flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full " + (on ? "bg-gray-200 text-gray-600" : "border-[1.5px] border-gray-300 bg-white")}>
            {on && <Check size={14} strokeWidth={3} aria-hidden />}
          </span>
          <span className="min-w-0 flex-1">
            <span className={"block text-[15px] " + (on ? "text-gray-500 line-through" : "font-semibold text-gray-900")}>{name}</span>
            {sub && <span className="block truncate text-[13px] text-gray-500">{sub}</span>}
          </span>
          {amount && <span className={"shrink-0 text-[13px] " + (on ? "text-gray-500 line-through" : "text-gray-600")}>{amount}</span>}
        </button>
      </li>
    );
  };
  const box = (children: React.ReactNode) => <ul className={"divide-y divide-gray-200 " + (inSheet ? "" : "rounded-card bg-white px-4")}>{children}</ul>;
  const lineRow = (l: ShopLine) => row(String(l.id), l.id, l.name, l.amount, l.menus.length > 1 ? `${l.menus.join(" · ")}에 들어가요` : undefined);

  return (
    <div className="space-y-5">
      {/* 위쪽 : 제목(시트만, 화면은 머리말이 있음) → 어떤 메뉴 장보기인지 → 남은 개수 + 진행 막대 */}
      <div className="space-y-3">
        {/* 시트에서는 제목·서브텍스트·X가 시트 머리(SheetHeader, 스크롤해도 남음)로 감 → 여기서는 화면용 서브텍스트만 */}
        {!inSheet && <p className="pt-1 text-[13px] text-gray-600">{shopSub(tab, menus)}</p>}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <p className="text-[15px] font-semibold">{allDone ? "다 담았어요" : `${total - done}개 남았어요`}</p>
            <p className="text-[13px] text-gray-500">
              {done} / {total}
            </p>
          </div>
          <Progress step={done} total={Math.max(1, total)} />
        </div>
      </div>

      {allDone && (
        <div className={"flex items-center gap-3 rounded-card p-4 " + (inSheet ? "bg-gray-50" : "bg-white")}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100">
            <ShoppingBasket size={20} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">장보기 끝! 다 샀어요</span>
            <span className="block text-[13px] text-gray-600">{tab === "weekend" ? "다 만들면 주말 밀프렙에서 담아 둔 번 수를 적어 주세요" : "맛있게 만들어 드세요"}</span>
          </span>
        </div>
      )}

      <div className="flex gap-2">
        <Chip label="재료별" on={view === "item"} onClick={() => setView("item")} onBg={!inSheet} />
        <Chip label="메뉴별" on={view === "menu"} onClick={() => setView("menu")} onBg={!inSheet} />
      </div>

      {view === "item" ? (
        box(lines.map(lineRow))
      ) : (
        <div className="space-y-5">
          {menus.map((m) => (
            <section key={m.name}>
              <div className="mb-1 flex items-baseline justify-between">
                <h3 className="text-[15px] font-semibold">{m.name}</h3>
                <span className="text-[13px] text-gray-500">
                  {m.items.filter((it) => checked.has(it.id)).length} / {m.items.length}
                </span>
              </div>
              {box(m.items.map((it) => row(m.name + ":" + it.id, it.id, it.name, it.amount)))}
            </section>
          ))}
        </div>
      )}

      {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      <p className="text-[13px] text-gray-500">같은 재료는 합쳐서 보여요 · 짝꿍이 있으면 체크를 같이 봐요</p>
      {/* 맨 아래 [장보기 완료] : 시트는 닫기, 화면은 홈으로 (12-18 작성자 요청) */}
      {inSheet ? (
        <Btn onClick={onClose}>장보기 완료</Btn>
      ) : (
        <LinkBtn href={tab === "today" ? "/home" : "/home?tab=weekend"}>장보기 완료</LinkBtn>
      )}
    </div>
  );
}

// 정한 메뉴가 없을 때
export function ShoppingEmpty({ tab }: { tab: "weekend" | "today" }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
        <ShoppingBasket size={24} aria-hidden />
      </span>
      <p className="text-[15px] font-semibold">{tab === "today" ? "오늘 저녁 메뉴를 먼저 정해 주세요" : "이번 주말 메뉴를 먼저 정해 주세요"}</p>
      <p className="text-[13px] text-gray-500">정한 메뉴의 재료가 여기 모여요</p>
      {/* 12-19 작성자 : 기록·알림 빈 화면처럼 프라이머리 중간 크기, 글자 폭 */}
      <div className="mt-2">
        <LinkBtn href={tab === "today" ? "/home" : "/home?tab=weekend"} size="md" fit>
          {tab === "today" ? "오늘 저녁 고르러 가기" : "주말 메뉴 고르러 가기"}
        </LinkBtn>
      </div>
    </div>
  );
}
