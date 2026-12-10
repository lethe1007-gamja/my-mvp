// S17 : 장보기 목록. 결정 메뉴의 재료를 합쳐 보여 주고(저장 안 함), 체크는 우리 집이 같이 봄
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { BackHeader, Screen } from "@/components/ui";
import ShoppingList, { type ShopLine, type ShopMenu } from "./ShoppingList";

export default function Page({ searchParams }: PageProps<"/shopping">) {
  return (
    <Screen>
      <BackHeader title="장보기" />
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <Suspense fallback={<p className="text-sm text-neutral-500">불러오는 중…</p>}>
          {searchParams.then((s) => (
            <Shopping tab={s.tab === "today" ? "today" : "weekend"} />
          ))}
        </Suspense>
      </div>
    </Screen>
  );
}

type Menu = {
  recipes: {
    name: string;
    recipe_ingredients: { ingredient_id: number; amount: number | null; unit: string | null; note: string | null; ingredients: { name: string } | null }[];
  } | null;
};

const RECIPE = "recipes(name, recipe_ingredients(ingredient_id, amount, unit, note, ingredients(name)))";

async function Shopping({ tab }: { tab: "weekend" | "today" }) {
  await connection();
  await getMyHousehold(); // 로그인 확인
  const supabase = await createClient();
  const [{ data: scope }, { data: weekStart }, { data: today }] = await Promise.all([
    supabase.rpc("shopping_scope", { p_tab: tab }),
    supabase.rpc("kst_week_start"),
    supabase.rpc("kst_today"),
  ]);
  const none = <p className="rounded-lg bg-neutral-100 p-4 text-sm text-neutral-500">{tab === "today" ? "오늘 저녁 메뉴를 먼저 정해 주세요" : "이번 주말 메뉴를 먼저 정해 주세요"}</p>;
  const fmt = (n: number) => String(Math.round(n * 100) / 100);
  if (!scope) return none;

  // 주말 = 이번 주 회차 메뉴, 오늘 저녁 = 그날 결정 메뉴
  const [menusRes, { data: checks }] = await Promise.all([
    tab === "weekend"
      ? supabase.from("prep_rounds").select(`prep_items(${RECIPE})`).eq("week_start", weekStart as string).maybeSingle()
      : supabase.from("tonight_picks").select(RECIPE).eq("day", today as string).is("removed_at", null),
    supabase.from("shopping_checks").select("ingredient_id").eq("scope", scope as string),
  ]);
  const menus = (tab === "weekend" ? ((menusRes.data as { prep_items?: unknown[] } | null)?.prep_items ?? []) : (menusRes.data ?? [])) as unknown as Menu[];
  if (menus.length === 0) return none;

  // 같은 재료는 한 줄로. 같은 단위끼리 더하고, 단위가 다르면 나란히 (예 : 대파 2대 + 1단)
  const lines = new Map<number, { name: string; amounts: Map<string, number>; extras: string[]; menus: string[] }>();
  for (const it of menus) {
    if (!it.recipes) continue;
    for (const ri of it.recipes.recipe_ingredients) {
      const line = lines.get(ri.ingredient_id) ?? { name: ri.ingredients?.name ?? "재료", amounts: new Map<string, number>(), extras: [] as string[], menus: [] as string[] };
      if (ri.amount !== null) {
        const unit = ri.unit ?? "";
        line.amounts.set(unit, (line.amounts.get(unit) ?? 0) + Number(ri.amount));
      } else if (ri.note) line.extras.push(ri.note);
      if (!line.menus.includes(it.recipes.name)) line.menus.push(it.recipes.name);
      lines.set(ri.ingredient_id, line);
    }
  }
  const checked = new Set((checks ?? []).map((c) => c.ingredient_id as number));
  const list: ShopLine[] = [...lines.entries()]
    .map(([id, l]) => ({
      id,
      name: l.name,
      amount: [...[...l.amounts.entries()].map(([u, n]) => fmt(n) + u), ...l.extras].join(" + "),
      menus: l.menus,
      checked: checked.has(id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "ko"));

  // 메뉴별 보기 : 메뉴마다 원래 적힌 양 그대로
  const byMenu: ShopMenu[] = menus
    .filter((m) => m.recipes)
    .map((m) => ({
      name: m.recipes!.name,
      items: m.recipes!.recipe_ingredients.map((ri) => ({
        id: ri.ingredient_id,
        text: `${ri.ingredients?.name ?? "재료"} ${ri.amount !== null ? fmt(Number(ri.amount)) + (ri.unit ?? "") : ""}${ri.note ? ` (${ri.note})` : ""}`.trim(),
      })),
    }));

  return <ShoppingList tab={tab} lines={list} menus={byMenu} />;
}
