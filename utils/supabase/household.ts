// 로그인한 사람의 우리 집과 자리 2개를 읽음 (없으면 로그인 화면으로)
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "./server";

export async function getMyHousehold() {
  // 요청 때마다 읽는다고 먼저 알려 줌 (로그인 확인이 현재 시각을 써서, 미리 만들기에서 빼야 함)
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: seats } = await supabase.from("seats").select("slot, user_id, name, liked_kinds, liked_self, avoid_ids, allergen_names, avoid_self, allergen_self").order("slot");
  return { user, seats: seats ?? [] };
}
