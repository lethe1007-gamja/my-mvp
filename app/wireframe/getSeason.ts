// 제철 식재료를 Supabase seasonal 표에서 읽어 옴 (서버에서만 실행, 화면에는 결과만 넘어감)
// 누구나 읽는 공개 데이터라 로그인 쿠키 없이 publishable 키로 읽음. 결과는 1시간 기억해 두고 다시 씀
// 순서 : sort 칸(작을수록 앞) → 없으면 넣은 순서(id). sort는 "많이 찾을 것 같은 순서" [가정]
import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";

export type SeasonIng = { name: string; recipes: string[]; source: string }; // source : 재료·레시피 출처 (표의 source 칸)
export type SeasonMonths = Record<number, SeasonIng[]>;
export type SeasonData = { veg: SeasonMonths; sea: SeasonMonths; fruit: SeasonMonths; error: string | null };

type Row = { id: number; month: number; display_name: string; category: string; official_recipes: string[]; source: string; sort?: number | null };

export const EMPTY_SEASON = (error: string): SeasonData => ({ veg: {}, sea: {}, fruit: {}, error });

// 못 읽으면 오류를 던짐 (오류 결과가 1시간 기억되지 않게). 받는 쪽(page.tsx)에서 빈 화면으로 바꿈
export async function getSeason(): Promise<SeasonData> {
  "use cache";
  cacheLife("hours");

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { data, error } = await supabase.from("seasonal").select("*").eq("featured", true);
  if (error) throw new Error(error.message);

  const rows = (data as Row[]).sort((a, b) => a.month - b.month || (a.sort ?? 999) - (b.sort ?? 999) || a.id - b.id);
  const out: SeasonData = { veg: {}, sea: {}, fruit: {}, error: null };
  const key = { "채소·고기": "veg", 수산물: "sea", 과일: "fruit" } as const;
  for (const r of rows) {
    const k = key[r.category as keyof typeof key];
    if (!k) continue;
    (out[k][r.month] ??= []).push({ name: r.display_name, recipes: r.official_recipes ?? [], source: r.source ?? "" });
  }
  return out;
}
