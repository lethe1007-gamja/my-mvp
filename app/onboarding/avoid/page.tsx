// S5 : 못 먹는 것·알레르기 고르기 (온보딩 2). 칩 목록과 두 자리의 값을 읽어서 고르는 화면에 넘김
import { Suspense } from "react";
import { Header, Screen } from "@/components/ui";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import AvoidPicker from "./AvoidPicker";

export default function Page() {
  return (
    <Screen>
      <Header title="2 / 2  못 먹는 것" backHref="/onboarding/likes" />
      <Suspense fallback={<p className="p-4 text-sm">불러오는 중…</p>}>
        <Picker />
      </Suspense>
    </Screen>
  );
}

async function Picker() {
  const { seats, mySlot, guest } = await getViewer();
  const supabase = await createClient();
  const [{ data: items }, { data: allergens }] = await Promise.all([
    supabase.from("avoid_items").select("id, grp, name").order("sort"),
    supabase.from("allergens").select("name").order("sort"),
  ]);
  const mine = seats.find((s) => s.slot === mySlot);
  const theirs = seats.find((s) => s.slot !== mySlot);
  if (!mine || !theirs) return <p className="p-4 text-sm">우리 집 정보를 찾을 수 없어요. 다시 로그인해 주세요</p>;
  const joined = Boolean(theirs.user_id);
  return (
    <AvoidPicker
      guest={guest}
      items={items ?? []}
      allergens={(allergens ?? []).map((a) => a.name)}
      me={{ slot: mine.slot, avoid: mine.avoid_ids ?? [], allergens: mine.allergen_names ?? [] }}
      partner={{
        slot: theirs.slot,
        avoid: theirs.avoid_ids ?? [],
        allergens: theirs.allergen_names ?? [],
        // 상대가 직접 고친 칸은 보기만 (A2)
        avoidLocked: joined && theirs.avoid_self,
        allergenLocked: joined && theirs.allergen_self,
        joined,
      }}
    />
  );
}
