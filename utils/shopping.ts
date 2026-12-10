// S17·S23 : 장보기 목록 계산 (저장 안 함). 장보기 화면과 공유 화면이 같이 씀
// 같은 재료는 한 줄로. 같은 단위끼리 더하고, 단위가 다르면 나란히 (예 : 대파 2대 + 1단)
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

// 메뉴별 보기 : 메뉴마다 원래 적힌 양 그대로
export function byMenu(recipes: MenuRecipe[]) {
  return recipes.map((r) => ({
    name: r.name,
    items: r.recipe_ingredients.map((ri) => ({
      id: ri.ingredient_id,
      text: `${ri.ingredients?.name ?? "재료"} ${ri.amount !== null ? fmt(Number(ri.amount)) + (ri.unit ?? "") : ""}${ri.note ? ` (${ri.note})` : ""}`.trim(),
    })),
  }));
}
