// 비회원 시작 (2026-12-16 테스트용으로 바꿈) : 이 기기 전용 익명 계정(Supabase anonymous sign-in)을 만들어
// 회원과 같은 기능을 다 쓰게 함. 기록은 DB에 남지만 이 브라우저의 로그인 정보로만 열 수 있음
// 초대할 때만 구글·카카오를 이 계정에 연결(가입)함 → 기록이 그대로 이어짐 (app/invite/SignUpCard.tsx)
import { createClient } from "@/utils/supabase/client";
import { GUEST_COOKIE, readGuest } from "@/utils/guest";

export type GuestStart = { ok: true; next: "/home" | "/onboarding/likes" } | { ok: false; message: string };

// household=false : 초대 링크로 들어온 사람. 우리 집은 만들지 않고 로그인만 함 (들어가기에서 상대 집에 붙음)
export async function startGuest({ household = true }: { household?: boolean } = {}): Promise<GuestStart> {
  const supabase = createClient();
  const { data: s } = await supabase.auth.getSession();
  if (!s.session) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) return { ok: false, message: "비회원으로 시작하지 못했어요. 잠시 뒤 다시 시도해 주세요" };
  }
  if (!household) return { ok: true, next: "/home" };

  // 처음이면 true (우리 집 + 자리 2개 생성)
  const { data: created, error } = await supabase.rpc("ensure_household");
  if (error) return { ok: false, message: "우리 집을 만들지 못했어요. 다시 시도해 주세요" };

  // 예전 방식(쿠키)으로 골라 둔 입맛이 있으면 새 우리 집 자리로 옮김 (A3과 같은 규칙)
  const g = readGuest();
  let moved = false;
  if (created && g && g.me.liked.length > 0) {
    const uid = (await supabase.auth.getUser()).data.user?.id;
    const { data: seats } = await supabase.from("seats").select("slot, user_id").not("slot", "is", null).order("slot");
    const me = seats?.find((x) => x.user_id === uid);
    const you = seats?.find((x) => x.slot !== me?.slot);
    if (me) {
      const saves = [
        supabase.rpc("save_liked_kinds", { p_slot: me.slot, p_ids: g.me.liked }),
        supabase.rpc("save_avoid", { p_slot: me.slot, p_avoid_ids: g.me.avoid, p_allergens: g.me.allergens }),
      ];
      if (you && !g.skipPartner && g.you.liked.length > 0) {
        saves.push(
          supabase.rpc("save_liked_kinds", { p_slot: you.slot, p_ids: g.you.liked }),
          supabase.rpc("save_avoid", { p_slot: you.slot, p_avoid_ids: g.you.avoid, p_allergens: g.you.allergens }),
        );
      }
      moved = (await Promise.all(saves)).every((r) => !r.error);
    }
  }
  if (moved || !created) document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0`;
  return { ok: true, next: created && !moved ? "/onboarding/likes" : "/home" };
}
