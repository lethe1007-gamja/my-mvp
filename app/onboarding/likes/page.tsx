// S4 : 좋아하는 메뉴 고르기. 4단계 중 ①(나) · ③(상대) (app/onboarding/steps.ts)
// 메뉴 카드와 그 사람 자리의 입맛을 읽어서 고르는 화면에 넘김
import { Suspense } from "react";
import { Header, Screen } from "@/components/ui";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { partnerName } from "@/utils/profile";
import LikesPicker from "./LikesPicker";
import LoadingList from "@/components/Loading";
import { prevUrl, stepTitle, whoOf, type Flow } from "../steps";

// S7 : 초대로 막 들어온 사람(?joined=1)에게는 "상대가 적어 둔 내 칸" 안내
export default function Page({ searchParams }: PageProps<"/onboarding/likes">) {
  return (
    <Suspense
      fallback={
        <Screen>
          <Header title="좋아하는 메뉴" />
          <LoadingList className="p-4" />
        </Screen>
      }
    >
      {searchParams.then((sp) => {
        const who = whoOf(sp.who);
        const flow: Flow = { joined: sp.joined === "1", fromProfile: sp.from === "profile" };
        return (
          <Screen>
            <Header title={stepTitle("likes", who)} backHref={prevUrl("likes", who, flow)} />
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
  const { data: kinds } = await supabase.from("menu_kinds").select("id, name, image_url").order("sort");
  const mine = seats.find((s) => s.slot === mySlot);
  const theirs = seats.find((s) => s.slot !== mySlot);
  if (!mine || !theirs) return <p className="p-4 text-sm">우리 집 정보를 찾을 수 없어요. 다시 로그인해 주세요</p>;
  const seat = who === "me" ? mine : theirs;
  return (
    <LikesPicker
      key={who}
      guest={guest}
      who={who}
      flow={flow}
      partnerName={partnerName(seats, mySlot)}
      kinds={kinds ?? []}
      seat={{ slot: seat.slot, liked: seat.liked_kinds ?? [] }}
      // 상대가 직접 고른 칸은 보기만 (A2)
      locked={who === "you" && Boolean(theirs.user_id) && theirs.liked_self}
      partnerJoined={Boolean(theirs.user_id)}
    />
  );
}
