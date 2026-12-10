// S17 : 장보기 목록. 결정 메뉴의 재료를 합쳐 보여 주고(저장 안 함), 체크는 우리 집이 같이 봄
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import ShoppingList, { type ShopLine } from "./ShoppingList";

export default function Page() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-4">
      <div className="flex items-center justify-between">
        <Link href="/home?tab=weekend" className="text-xs text-neutral-500 underline">
          주말 탭으로
        </Link>
      </div>
      <h1 className="text-base font-semibold">이번 주말 장보기</h1>
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <Weekend />
      </Suspense>
    </main>
  );
}

type Item = {
  recipes: {
    name: string;
    recipe_ingredients: { ingredient_id: number; amount: number | null; unit: string | null; note: string | null; ingredients: { name: string } | null }[];
  } | null;
};

async function Weekend() {
  await connection();
  await getMyHousehold(); // 로그인 확인
  const supabase = await createClient();
  const [{ data: scope }, { data: weekStart }] = await Promise.all([supabase.rpc("shopping_scope", { p_tab: "weekend" }), supabase.rpc("kst_week_start")]);
  if (!scope) return <p className="rounded-lg bg-neutral-100 p-4 text-sm text-neutral-500">이번 주말 메뉴를 먼저 정해 주세요</p>;

  const [{ data: round }, { data: checks }] = await Promise.all([
    supabase
      .from("prep_rounds")
      .select("prep_items(recipes(name, recipe_ingredients(ingredient_id, amount, unit, note, ingredients(name))))")
      .eq("week_start", weekStart as string)
      .maybeSingle(),
    supabase.from("shopping_checks").select("ingredient_id").eq("scope", scope as string),
  ]);

  // 같은 재료는 한 줄로. 같은 단위끼리 더하고, 단위가 다르면 나란히 (예 : 대파 2대 + 1단)
  const lines = new Map<number, { name: string; amounts: Map<string, number>; extras: string[]; menus: string[] }>();
  for (const it of (round?.prep_items ?? []) as unknown as Item[]) {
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
  const fmt = (n: number) => String(Math.round(n * 100) / 100);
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

  return <ShoppingList tab="weekend" lines={list} />;
}
