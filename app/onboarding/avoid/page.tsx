// S5 : 못 먹는 것·알레르기 고르기. 4단계 중 ②(나) · ④(상대) (app/onboarding/steps.ts)
// 칩 목록과 그 사람 자리의 값을 읽어서 고르는 화면에 넘김
import { Suspense } from "react";
import { Header, Screen } from "@/components/ui";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { partnerName } from "@/utils/profile";
import AvoidPicker from "./AvoidPicker";
import LoadingList from "@/components/Loading";
import { prevUrl, stepTitle, whoOf, type Flow } from "../steps";

export default function Page({ searchParams }: PageProps<"/onboarding/avoid">) {
  return (
    <Suspense
      fallback={
        <Screen>
          <Header title="못 먹는 것" />
          <LoadingList className="p-4" />
        </Screen>
      }
    >
      {searchParams.then((sp) => {
        const who = whoOf(sp.who);
        const flow: Flow = { joined: sp.joined === "1", fromProfile: sp.from === "profile" };
        return (
          <Screen>
            <Header title={stepTitle("avoid", who)} backHref={prevUrl("avoid", who, flow)} />
            <Picker who={who} flow={flow} />
          </Screen>
        );
      })}
    </Suspense>
  );
}

async function Picker({ who, flow }: { who: "me" | "you"; flow: Flow }) {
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
  const seat = who === "me" ? mine : theirs;
  return (
    <>
      {flow.joined && who === "me" && <p className="mx-4 mt-4 rounded-lg bg-gray-200 p-2 text-xs text-gray-600">상대가 적어 둔 내 칸이에요. 알레르기는 꼭 직접 확인해 주세요</p>}
      <AvoidPicker
        key={who}
        guest={guest}
        who={who}
        flow={flow}
        partnerName={partnerName(seats, mySlot)}
        items={items ?? []}
        allergens={(allergens ?? []).map((a) => a.name)}
        seat={{ slot: seat.slot, avoid: seat.avoid_ids ?? [], allergens: seat.allergen_names ?? [] }}
        // 상대가 직접 고친 칸은 보기만 (A2)
        avoidLocked={who === "you" && joined && theirs.avoid_self}
        allergenLocked={who === "you" && joined && theirs.allergen_self}
        partnerJoined={joined}
        // 상대가 세 칸 모두 직접 고쳤으면 ③④를 건너뜀 (볼 수만 있어서)
        partnerAllLocked={joined && theirs.liked_self && theirs.avoid_self && theirs.allergen_self}
      />
    </>
  );
}
