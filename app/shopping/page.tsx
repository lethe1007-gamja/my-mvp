// S17 : 장보기 목록. 결정 메뉴의 재료를 합쳐 보여 주고(저장 안 함), 체크는 우리 집이 같이 봄
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { BackHeader, Screen } from "@/components/ui";
import ShoppingList, { type ShopLine, type ShopMenu } from "./ShoppingList";
import { byMenu, mergeIngredients, RECIPE_FOR_SHOPPING, type MenuRecipe } from "@/utils/shopping";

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

type Menu = { recipes: MenuRecipe | null };

const RECIPE = `recipes(${RECIPE_FOR_SHOPPING})`;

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

  const recipes = menus.flatMap((m) => (m.recipes ? [m.recipes] : []));
  const checked = new Set((checks ?? []).map((c) => c.ingredient_id as number));
  const list: ShopLine[] = mergeIngredients(recipes).map((l) => ({ ...l, checked: checked.has(l.id) }));
  const menusView: ShopMenu[] = byMenu(recipes);

  return <ShoppingList tab={tab} lines={list} menus={menusView} />;
}
