// S10·S20 : 후보 계산 (PRD 큐레이션 규칙 ① 거르기 → 단순 순서). 결과는 저장하지 않음
// 거르기 : 두 자리의 알레르기(재료별 알레르기), 못 먹는 것(재료 이름·묶음 또는 레시피 맛, D2)
// 순서 (S11) : 점수 높은 순 → 같은 점수는 날짜·우리 집 기준으로 섞음 (오늘 저녁은 하루, 주말은 한 주 동안 같은 순서). 점수표는 utils/score.ts
// 멘트 (S12) : 맨 위 3개에만, 실제로 받은 이유 하나로
// 쿨타임 (C1) : 주말 = 최근 4주(28일) 안에 정한 메뉴, 오늘 저녁 = 최근 3일 안에 정한 메뉴를 뺌. 이번에 정한 메뉴도 여기서 빠짐
import type { SupabaseClient } from "@supabase/supabase-js";
import type { RecipeInfo } from "./recipeTags";
import { kstToday } from "./kst";
import type { HomeData } from "./homeData";
import { loadScoreData, scoreAndMent, type Scored } from "./score";

type Kind = "weekend" | "today" | "seasonal";

type SeatTaste = {
  id?: string;
  slot?: number | null;
  name?: string | null;
  liked_kinds: number[] | null;
  avoid_ids: number[] | null;
  allergen_names: string[] | null;
  avoid_recipe_ids?: number[] | null;
};
type Row = {
  id: number;
  kind: Kind;
  name: string;
  minutes: number | null;
  servings: number | null;
  image_url: string | null;
  cookware: string | null;
  cookware_count: number | null;
  freezable: boolean;
  menu_kind: number | null;
  tastes: string[] | null;
  temp: string | null;
  soup: boolean | null;
  cook_method: string | null;
  main_ingredients: string[] | null;
  recipe_ingredients: {
    ingredients: {
      id: number;
      name: string;
      groups: string[] | null;
      ingredient_allergens: { allergen: string }[];
    } | null;
  }[];
};
export type Candidate = RecipeInfo & {
  id: number;
  name: string;
  image_url: string | null;
  recommended: boolean;
  ment: string | null;
  score: number;
  reasons: string[];
};
export type { Row as RecipeRow, SeatTaste };

// 레시피를 읽고 두 자리 입맛으로 거름 (홈 추천·랜덤 메뉴가 같이 씀)
// cooldown : 쿨타임에 걸리는 메뉴를 뺄지 (홈만), dropDisliked : "별로예요"를 받은 메뉴를 뺄지 (랜덤만)
async function filtered(
  supabase: SupabaseClient,
  seats: SeatTaste[],
  kinds: Kind[],
  {
    guest,
    cooldown,
    dropDisliked,
    pre,
  }: { guest: boolean; cooldown?: "weekend" | "today"; dropDisliked?: boolean; pre?: HomeData | null },
) {
  const none = Promise.resolve({ data: null });
  const avoidIds = [...new Set(seats.flatMap((s) => s.avoid_ids ?? []))];
  type Src = {
    recipes: unknown;
    avoidItems: { match_kind: string; match_value: string }[] | null;
    recent: { recipe_id: number }[] | null;
    ratings: unknown;
  };
  const legacy = async () => {
    const [
      { data: recipes },
      { data: avoidItems },
      { data: recent },
      { data: ratings },
    ] = await Promise.all([
      supabase
        .from("recipes")
        .select(
          "id, kind, name, minutes, servings, image_url, cookware, cookware_count, freezable, menu_kind, tastes, temp, soup, cook_method, main_ingredients, recipe_ingredients(ingredients(id, name, groups, ingredient_allergens(allergen)))",
        )
        .in("kind", kinds)
        .order("id"),
      avoidIds.length
        ? supabase
            .from("avoid_items")
            .select("match_kind, match_value")
            .in("id", avoidIds)
        : Promise.resolve({
            data: [] as { match_kind: string; match_value: string }[],
          }),
      // 비회원(S3)은 우리 집 기록이 없음
      guest || !cooldown ? none : recentPicks(supabase, cooldown),
      guest
        ? none
        : supabase
            .from("ratings")
            .select("seat_id, value, prep_items(recipe_id)"),
    ]);
    return { recipes, avoidItems, recent, ratings } as Src;
  };
  // pre : DB 함수 home_data가 한 번에 준 자료 (있으면 그대로 씀, 없으면 위처럼 여러 번 조회)
  const { recipes, avoidItems, recent, ratings }: Src = pre
    ? { recipes: pre.recipes, avoidItems: pre.avoid_items, recent: guest || !cooldown ? null : pre.recent, ratings: guest ? null : pre.ratings }
    : await legacy();
  // 메뉴별 평가 : 좋아요 누른 자리, 별로예요 누른 자리
  const rated = new Map<number, { like: Set<string>; dislike: Set<string> }>();
  for (const r of (ratings ?? []) as unknown as {
    seat_id: string;
    value: string;
    prep_items: { recipe_id: number } | null;
  }[]) {
    const id = r.prep_items?.recipe_id;
    if (id === undefined) continue;
    const cur = rated.get(id) ?? {
      like: new Set<string>(),
      dislike: new Set<string>(),
    };
    (r.value === "like" ? cur.like : cur.dislike).add(r.seat_id); // 못 먹어요(cant)도 별로예요로 셈 (어차피 아래에서 빠짐)
    rated.set(id, cur);
  }
  const cooled = new Set((recent ?? []).map((r) => r.recipe_id as number));

  const allergens = new Set(seats.flatMap((s) => s.allergen_names ?? []));
  // 평가에서 "못 먹어요"를 고른 메뉴 (두 사람 중 한 명이라도)
  const cantEat = new Set(seats.flatMap((s) => s.avoid_recipe_ids ?? []));
  const avoidGroups = new Set(
    (avoidItems ?? [])
      .filter((a) => a.match_kind === "group")
      .map((a) => a.match_value),
  );
  const avoidTastes = new Set(
    (avoidItems ?? [])
      .filter((a) => a.match_kind === "taste")
      .map((a) => a.match_value),
  );

  const passed = ((recipes ?? []) as unknown as Row[]).filter((r) => {
    if (cooled.has(r.id) || cantEat.has(r.id)) return false;
    if (dropDisliked && (rated.get(r.id)?.dislike.size ?? 0) > 0) return false;
    const ings = r.recipe_ingredients
      .map((ri) => ri.ingredients)
      .filter((i) => i !== null);
    if (
      ings.some((i) =>
        i.ingredient_allergens.some((a) => allergens.has(a.allergen)),
      )
    )
      return false;
    if (
      ings.some(
        (i) =>
          avoidGroups.has(i.name) ||
          (i.groups ?? []).some((g) => avoidGroups.has(g)),
      )
    )
      return false;
    if ((r.tastes ?? []).some((t) => avoidTastes.has(t))) return false;
    return true;
  });
  return { passed, rated };
}

const toCard = (r: Row) => ({
  id: r.id,
  name: r.name,
  minutes: r.minutes,
  servings: r.servings,
  image_url: r.image_url,
  cookware: r.cookware,
  cookware_count: r.cookware_count,
  freezable: r.freezable,
});

export const TODAY_MAX_MINUTES = 60;

// me : 내 자리 id (멘트 "내가 좋아했던" / "{이름}님이 좋아했던"을 가리려고)
export async function candidates(
  supabase: SupabaseClient,
  seats: SeatTaste[],
  kind: "weekend" | "today",
  guest = false,
  me: string | null = null,
  pre: HomeData | null = null,
): Promise<Candidate[]> {
  // 후보 거르기와 점수 자료 읽기를 동시에 시작
  const [{ passed, rated }, data] = await Promise.all([
    filtered(supabase, seats, [kind], { guest, cooldown: kind, pre }),
    loadScoreData(supabase, kind, guest, pre),
  ]);
  // 오늘 저녁은 60분 넘는 메뉴를 목록에서 뺌 (12-19 작성자 "60분 넘는 메뉴 빼기"). 30분 넘음 −3점은 그대로 (31~60분은 뒤로만)
  // 빠진 메뉴(샐러드돈가스 110분 등)는 랜덤메뉴·제철·레시피 상세에서는 그대로 보임
  const rows = kind === "today" ? passed.filter((r) => r.minutes === null || r.minutes <= TODAY_MAX_MINUTES) : passed;
  const scored: Scored[] = await scoreAndMent({
    data,
    rows,
    rated,
    seats,
    kind,
    me,
  });
  return scored.map((x, i) => ({
    ...toCard(x.row),
    recommended: i < 3, // 맨 위 3개만 "이번 주말 추천"·"오늘의 추천" (지킬 것 4 : 선택지 3개 이하)
    ment: i < 3 ? x.ment : null,
    score: x.score,
    reasons: x.reasons,
  }));
}

// S28·S29 : 랜덤 메뉴·제철 화면 후보. 오늘 저녁·주말·제철(원문) 레시피 모두,
// 거부권(알레르기·못 먹는 것·못 먹어요) + "별로예요" 받은 메뉴 뺌
// 점수·쿨타임은 쓰지 않음 (홈 추천과 성격이 겹치지 않게). 섞는 건 화면에서
export type RandomCard = RecipeInfo & {
  id: number;
  kind: Kind;
  name: string;
  image_url: string | null;
  ingredient_ids: number[];
};
export async function randomPool(
  supabase: SupabaseClient,
  seats: SeatTaste[],
  guest = false,
): Promise<RandomCard[]> {
  const { passed } = await filtered(
    supabase,
    seats,
    ["today", "weekend", "seasonal"],
    { guest, dropDisliked: true },
  );
  return passed.map((r) => ({
    ...toCard(r),
    kind: r.kind,
    ingredient_ids: r.recipe_ingredients.flatMap((ri) =>
      ri.ingredients ? [ri.ingredients.id] : [],
    ),
  }));
}

// 쿨타임에 걸리는 최근 결정 메뉴
async function recentPicks(
  supabase: SupabaseClient,
  kind: "weekend" | "today",
) {
  if (kind === "weekend") {
    const since = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString();
    return supabase
      .from("prep_items")
      .select("recipe_id")
      .gte("created_at", since);
  }
  // 오늘 포함 3일 (그날 = 새벽 4시 기준)
  const from = new Date(`${kstToday()}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 2);
  return supabase
    .from("tonight_picks")
    .select("recipe_id")
    .is("removed_at", null)
    .gte("day", from.toISOString().slice(0, 10));
}
