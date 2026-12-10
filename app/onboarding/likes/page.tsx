// S4 : 좋아하는 메뉴 고르기 (온보딩 1). 메뉴 카드와 두 자리의 입맛을 읽어서 고르는 화면에 넘김
import { Suspense } from "react";
import LogoutButton from "../../LogoutButton";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import LikesPicker from "./LikesPicker";

export default function Page() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col">
      <div className="flex items-center justify-between p-4">
        <h1 className="text-base font-semibold">1 / 2 좋아하는 메뉴</h1>
        <LogoutButton />
      </div>
      <Suspense fallback={<p className="p-4 text-sm">불러오는 중…</p>}>
        <Picker />
      </Suspense>
    </main>
  );
}

async function Picker() {
  const { user, seats } = await getMyHousehold();
  const supabase = await createClient();
  const { data: kinds } = await supabase.from("menu_kinds").select("id, name, image_url").order("sort");
  const mine = seats.find((s) => s.user_id === user.id);
  const theirs = seats.find((s) => s.slot !== mine?.slot);
  if (!mine || !theirs) return <p className="p-4 text-sm">우리 집 정보를 찾을 수 없어요. 다시 로그인해 주세요</p>;
  return (
    <LikesPicker
      kinds={kinds ?? []}
      me={{ slot: mine.slot, liked: mine.liked_kinds ?? [] }}
      partner={{
        slot: theirs.slot,
        liked: theirs.liked_kinds ?? [],
        // 상대가 직접 고른 칸은 보기만 (A2)
        locked: Boolean(theirs.user_id) && theirs.liked_self,
      }}
    />
  );
}
