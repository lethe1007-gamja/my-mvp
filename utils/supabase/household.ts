// 로그인한 사람의 우리 집과 자리 2개를 읽음 (없으면 로그인 화면으로)
import { redirect } from "next/navigation";
import { createClient } from "./server";

export async function getMyHousehold() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: seats } = await supabase.from("seats").select("slot, user_id, name, liked_kinds, liked_self").order("slot");
  return { user, seats: seats ?? [] };
}
