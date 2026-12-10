// S1 : 구글 로그인 후 돌아오는 주소. 로그인 처리 → 처음이면 우리 집을 만들고 온보딩, 아니면 홈
// S3 : 비회원으로 고른 입맛(쿠키)이 있으면 처음 만든 우리 집 자리로 옮기고 온보딩을 건너뜀. 이미 있던 계정이면 계정 입맛을 씀 (A3)
import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { GUEST_COOKIE, JOIN_COOKIE, parseGuest } from "@/utils/guest";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // 돌아갈 주소 : 브라우저가 연 주소(host) 기준 (내 PC 서버는 request.url이 0.0.0.0으로 잡혀서)
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  const origin = host ? `${proto}://${host}` : new URL(request.url).origin;
  const code = searchParams.get("code");
  if (!code) return NextResponse.redirect(origin + "/login?error=1");

  const supabase = await createClient();
  const { data: auth, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(origin + "/login?error=1");

  const jar = await cookies();

  // S7 : 초대 링크에서 로그인했으면 우리 집을 새로 만들지 않고 초대 확인 화면으로 (들어갈지는 거기서 정함)
  const joinCode = jar.get(JOIN_COOKIE)?.value;
  if (joinCode) {
    jar.delete(JOIN_COOKIE);
    if (/^[A-Z0-9]{6}$/.test(joinCode)) return NextResponse.redirect(origin + "/join/" + joinCode);
  }

  // 처음 로그인이면 true (우리 집 + 자리 2개 생성)
  const { data: created, error: hhError } = await supabase.rpc("ensure_household");
  if (hhError) return NextResponse.redirect(origin + "/login?error=1");

  const guest = parseGuest(jar.get(GUEST_COOKIE)?.value);
  if (!guest) return NextResponse.redirect(origin + (created ? "/onboarding/likes" : "/home"));

  // 비회원 입맛 옮기기 : 새로 만든 우리 집이고, 비회원 온보딩을 마쳤을 때만
  let moved = false;
  if (created && guest.me.liked.length > 0) {
    const { data: seats } = await supabase.from("seats").select("slot, user_id").not("slot", "is", null).order("slot");
    const me = seats?.find((s) => s.user_id === auth.user.id);
    const you = seats?.find((s) => s.slot !== me?.slot);
    if (me) {
      const saves = [
        supabase.rpc("save_liked_kinds", { p_slot: me.slot, p_ids: guest.me.liked }),
        supabase.rpc("save_avoid", { p_slot: me.slot, p_avoid_ids: guest.me.avoid, p_allergens: guest.me.allergens }),
      ];
      if (you && !guest.skipPartner) {
        saves.push(
          supabase.rpc("save_liked_kinds", { p_slot: you.slot, p_ids: guest.you.liked }),
          supabase.rpc("save_avoid", { p_slot: you.slot, p_avoid_ids: guest.you.avoid, p_allergens: guest.you.allergens }),
        );
      }
      const results = await Promise.all(saves);
      moved = results.every((r) => !r.error);
    }
  }
  // 옮겼거나 계정 입맛을 쓰기로 했으면 브라우저 쪽은 지움 (옮기다 실패하면 남겨 두고 온보딩)
  if (moved || !created) jar.delete(GUEST_COOKIE);
  return NextResponse.redirect(origin + (created && !moved ? "/onboarding/likes" : "/home"));
}
