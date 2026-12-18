// S17·S23 : 장보기 목록 계산 (저장 안 함). 장보기 화면과 공유 화면이 같이 씀
// 같은 재료는 한 줄로. 같은 단위끼리 더하고, 단위가 다르면 나란히 (예 : 대파 2대 + 1단)
import type { SupabaseClient } from "@supabase/supabase-js";
import { kstToday, kstWeekStart } from "./kst";

export type MenuRecipe = {
  name: string;
  recipe_ingredients: { ingredient_id: number; amount: number | null; unit: string | null; note: string | null; ingredients: { name: string } | null }[];
};
export type MergedLine = { id: number; name: string; amount: string; menus: string[] };

export const RECIPE_FOR_SHOPPING = "name, recipe_ingredients(ingredient_id, amount, unit, note, ingredients(name))";

const fmt = (n: number) => String(Math.round(n * 100) / 100);

export function mergeIngredients(recipes: MenuRecipe[]): MergedLine[] {
  const lines = new Map<number, { name: string; amounts: Map<string, number>; extras: string[]; menus: string[] }>();
  for (const r of recipes) {
    for (const ri of r.recipe_ingredients) {
      const line = lines.get(ri.ingredient_id) ?? { name: ri.ingredients?.name ?? "재료", amounts: new Map<string, number>(), extras: [] as string[], menus: [] as string[] };
      if (ri.amount !== null) {
        const unit = ri.unit ?? "";
        line.amounts.set(unit, (line.amounts.get(unit) ?? 0) + Number(ri.amount));
      } else if (ri.note) line.extras.push(ri.note);
      if (!line.menus.includes(r.name)) line.menus.push(r.name);
      lines.set(ri.ingredient_id, line);
    }
  }
  return [...lines.entries()]
    .map(([id, l]) => ({ id, name: l.name, amount: [...[...l.amounts.entries()].map(([u, n]) => fmt(n) + u), ...l.extras].join(" + "), menus: l.menus }))
    .sort((a, b) => a.name.localeCompare(b.name, "ko"));
}

// 메뉴별 보기 : 메뉴마다 원래 적힌 양 그대로. name·amount는 장보기 줄(이름 왼쪽 · 양 오른쪽, 12-18), text는 한 줄로 쓸 때
export function byMenu(recipes: MenuRecipe[]) {
  return recipes.map((r) => ({
    name: r.name,
    items: r.recipe_ingredients.map((ri) => ({
      id: ri.ingredient_id,
      name: ri.ingredients?.name ?? "재료",
      amount: `${ri.amount !== null ? fmt(Number(ri.amount)) + (ri.unit ?? "") : ""}${ri.note ? `${ri.amount !== null ? " " : ""}${ri.note}` : ""}`.trim(),
      text: `${ri.ingredients?.name ?? "재료"} ${ri.amount !== null ? fmt(Number(ri.amount)) + (ri.unit ?? "") : ""}${ri.note ? ` (${ri.note})` : ""}`.trim(),
    })),
  }));
}

// ---------- 장보기 화면·장보기 시트가 같이 씀 (12-18) ----------
export type ShopLine = MergedLine & { checked: boolean };
export type ShopMenu = ReturnType<typeof byMenu>[number];
export type ShopData = { lines: ShopLine[]; menus: ShopMenu[] };

// 장보기 목록 읽기. 서버(장보기 화면)·브라우저(홈 장보기 시트) 어느 Supabase 연결로도 씀. 정한 메뉴가 없으면 null
// 주말 = 이번 주 회차 메뉴, 오늘 저녁 = 그날 결정 메뉴. 체크는 우리 집이 같이 봄 (shopping_checks)
export async function loadShopping(supabase: SupabaseClient, tab: "weekend" | "today"): Promise<ShopData | null> {
  const { data: scope } = await supabase.rpc("shopping_scope", { p_tab: tab });
  if (!scope) return null;
  const RECIPE = `recipes(${RECIPE_FOR_SHOPPING})`;
  const [menusRes, { data: checks }] = await Promise.all([
    tab === "weekend"
      ? supabase.from("prep_rounds").select(`prep_items(${RECIPE})`).eq("week_start", kstWeekStart()).maybeSingle()
      : supabase.from("tonight_picks").select(RECIPE).eq("day", kstToday()).is("removed_at", null),
    supabase.from("shopping_checks").select("ingredient_id").eq("scope", scope as string),
  ]);
  const menus = (tab === "weekend" ? ((menusRes.data as { prep_items?: unknown[] } | null)?.prep_items ?? []) : (menusRes.data ?? [])) as unknown as { recipes: MenuRecipe | null }[];
  if (menus.length === 0) return null;
  const recipes = menus.flatMap((m) => (m.recipes ? [m.recipes] : []));
  const checked = new Set((checks ?? []).map((c) => c.ingredient_id as number));
  return { lines: mergeIngredients(recipes).map((l) => ({ ...l, checked: checked.has(l.id) })), menus: byMenu(recipes) };
}
