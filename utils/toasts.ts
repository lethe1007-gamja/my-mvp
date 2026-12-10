// S25 : 토스트 문구 중 여러 화면이 같이 쓰는 것 (decisions B8)
import type { SupabaseClient } from "@supabase/supabase-js";

// 그 탭에 열린 물어보기가 있는지 (새로 물어보면 닫힘, B3)
export async function hasOpenAsk(supabase: SupabaseClient, tab: "today" | "weekend") {
  const { count } = await supabase
    .from("asks")
    .select("id", { count: "exact", head: true })
    .eq("tab", tab)
    .is("closed_at", null)
    .gt("expires_at", new Date().toISOString());
  return (count ?? 0) > 0;
}

// 물어보기 보낸 뒤 : 이전 질문을 닫았으면 그 안내가 "답이 오면 알려 드려요"보다 먼저
export function askedToast(copied: boolean, closedPrev: boolean) {
  return `${copied ? "링크를 복사했어요" : "물어봤어요"} · ${closedPrev ? "이전 질문은 닫았어요" : "답이 오면 알려 드려요"}`;
}

// 이번 주 첫 주말 메뉴를 정했을 때, 지난 회차에 장보기 체크가 있었으면 "비웠어요" (B6 : 체크는 회차에 붙어서 새 회차엔 안 보임)
export async function hadLastRoundChecks(supabase: SupabaseClient) {
  const { data: rounds } = await supabase.from("prep_rounds").select("id").order("week_start", { ascending: false }).limit(2);
  const prev = rounds?.[1];
  if (!prev) return false;
  const { count } = await supabase.from("shopping_checks").select("id", { count: "exact", head: true }).eq("scope", `round:${prev.id}`);
  return (count ?? 0) > 0;
}
