// S26 : 평가할 지난 주말 회차 (지난주 회차 중 다 만든 메뉴가 있고 아직 평가·건너뛰기를 안 한 것)
import type { SupabaseClient } from "@supabase/supabase-js";

export async function pendingReviewRound(supabase: SupabaseClient) {
  const { data: weekStart } = await supabase.rpc("kst_week_start");
  if (!weekStart) return null;
  const last = new Date(`${weekStart}T00:00:00Z`);
  last.setUTCDate(last.getUTCDate() - 7);
  const { data: round } = await supabase
    .from("prep_rounds")
    .select("id, reviewed_at, prep_items(id, recipe_id, stored_count, done_at, recipes(name))")
    .eq("week_start", last.toISOString().slice(0, 10))
    .is("reviewed_at", null)
    .maybeSingle();
  if (!round) return null;
  type Item = { id: string; recipe_id: number; stored_count: number | null; done_at: string | null; recipes: { name: string } | null };
  const items = ((round.prep_items ?? []) as unknown as Item[]).filter((i) => i.done_at);
  if (items.length === 0) return null;
  return { id: round.id as string, items };
}
