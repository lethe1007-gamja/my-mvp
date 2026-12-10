// 로그인한 사람의 우리 집과 자리 2개를 읽음 (없으면 로그인 화면으로)
import { cache } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { GUEST_COOKIE, parseGuest } from "@/utils/guest";
import { createClient } from "./server";

const SEAT_COLS = "id, slot, user_id, name, avatar, liked_kinds, liked_self, avoid_ids, allergen_names, avoid_self, allergen_self, avoid_recipe_ids";

export async function getMyHousehold() {
  // 요청 때마다 읽는다고 먼저 알려 줌 (로그인 확인이 현재 시각을 써서, 미리 만들기에서 빼야 함)
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: seats } = await supabase.from("seats").select(SEAT_COLS).not("slot", "is", null).order("slot");
  return { user, seats: seats ?? [] };
}

// 누구나 보는 화면(레시피)용 : 로그인도 비회원도 아니면 null (로그인 화면으로 보내지 않음)
export const getViewerOrNull = cache(async () => {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) return getViewer();
  return parseGuest((await cookies()).get(GUEST_COOKIE)?.value) ? getViewer() : null;
});

// S3 : 로그인했으면 우리 집 자리, 비회원이면 쿠키 입맛으로 만든 자리 2개 (slot 1 = 나, 2 = 상대). 둘 다 없으면 로그인 화면으로
// 비회원도 볼 수 있는 화면(온보딩·홈)에서만 씀. 저장하는 화면은 getMyHousehold
// 한 번 요청 안에서 여러 번 불러도 한 번만 읽음 (cache)
export const getViewer = cache(async () => {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: seats } = await supabase.from("seats").select(SEAT_COLS).not("slot", "is", null).order("slot");
    return { user, guest: false as const, seats: seats ?? [], mySlot: (seats ?? []).find((s) => s.user_id === user.id)?.slot ?? null };
  }
  const g = parseGuest((await cookies()).get(GUEST_COOKIE)?.value);
  if (!g) redirect("/login");
  const seat = (slot: number, s: typeof g.me) => ({
    id: `guest-${slot}`,
    slot,
    user_id: null,
    name: null,
    avatar: null as string | null,
    liked_kinds: s.liked,
    liked_self: false,
    avoid_ids: s.avoid,
    allergen_names: s.allergens,
    avoid_self: false,
    allergen_self: false,
    avoid_recipe_ids: [] as number[],
  });
  return { user: null, guest: true as const, seats: [seat(1, g.me), seat(2, g.skipPartner ? { liked: [], avoid: [], allergens: [] } : g.you)], mySlot: 1 };
});
