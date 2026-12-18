// 홈 화면 자료를 DB 함수 home_data 한 번으로 받음 (supabase/migrations/20261214120000_home_data.sql)
// 함수가 아직 없거나 실패하면 null → 화면 코드가 예전 방식(여러 번 조회)으로 읽음
import { cache } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { currentUser } from "@/utils/supabase/user";
import type { RecipeRow } from "./recommend";

export type HomeAsk = {
  token: string;
  recipe_ids: number[];
  answer_liked: number[] | null;
  answer_all_bad: boolean;
  answered_at: string | null;
  names: { id: number; name: string; image_url?: string | null }[]; // image_url : 20261219 migration부터 (없으면 후보 목록에서 찾음)
};

type RecipeBits = { name: string; minutes: number | null; servings: number | null; cookware: string | null; cookware_count: number | null; freezable: boolean; image_url: string | null };

export type HomeData = {
  recipes: RecipeRow[];
  avoid_items: { match_kind: string; match_value: string }[];
  recent: { recipe_id: number }[];
  ratings: { seat_id: string; value: string; prep_items: { recipe_id: number } | null }[];
  popular: { recipe_id: number; scraps: number }[];
  seasonal: { ingredient_id: number; display_name: string }[];
  asks_answered: { recipe_ids: number[]; answer_liked: number[] | null; answer_all_bad: boolean }[];
  yesterday: { recipes: { cook_method: string | null; main_ingredients: string[] | null } | null }[];
  week_round: {
    prep_items: {
      id: string;
      recipe_id: number;
      stored_count: number | null;
      done_at: string | null;
      created_at: string;
      recipes: (RecipeBits & { main_ingredients: string[] | null }) | null;
    }[];
  } | null;
  ate: { prep_item_id: string; amount: number | null; at: string }[];
  open_ask: HomeAsk | null;
  picks: { id: string; recipe_id: number; created_at: string; recipes: RecipeBits | null }[];
  frozen: { id: string; recipe_id: number; stored_count: number | null; done_at: string; recipes: { name: string; image_url?: string | null } | null }[]; // image_url : 20261219 migration부터
  weekend_ask: { answered_at: string | null } | null;
};

// 한 번 요청 안에서 여러 번 불러도 한 번만 읽음. 비회원은 DB 함수 권한이 없어서 부르지 않고 바로 null (예전 방식으로 읽음)
export const loadHomeData = cache(async (tab: "today" | "weekend"): Promise<HomeData | null> => {
  try {
    // 요청 때마다 읽는다고 먼저 알려 줌 (이게 없으면 현재 시각을 쓰는 코드가 미리 만들기에서 오류가 남)
    await connection();
    const supabase = await createClient();
    // 비회원(로그인 토큰 없음)은 함수를 부르면 권한 오류만 나므로 건너뜀. 토큰 확인은 서버에서 바로 함
    if (!(await currentUser(supabase))) return null;
    const { data, error } = await supabase.rpc("home_data", { p_tab: tab });
    if (error || !data) {
      // 예전 방식으로 대신 읽음. 서버 기록에 남겨서 함수 오류를 알아챌 수 있게 함
      if (error) console.error("home_data 실패 → 예전 방식으로 읽음 :", error.message);
      return null;
    }
    return data as HomeData;
  } catch (e) {
    console.error("home_data 예외 → 예전 방식으로 읽음 :", e);
    return null;
  }
});
