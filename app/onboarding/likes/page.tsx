// S4 : 좋아하는 메뉴 고르기 (온보딩 1). 메뉴 카드와 두 자리의 입맛을 읽어서 고르는 화면에 넘김
import { Suspense } from "react";
import { Header, Screen } from "@/components/ui";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { partnerName } from "@/utils/profile";
import LikesPicker from "./LikesPicker";
import LoadingList from "@/components/Loading";

// S7 : 초대로 막 들어온 사람(?joined=1)에게는 "상대가 적어 둔 내 칸" 안내
export default function Page({ searchParams }: PageProps<"/onboarding/likes">) {
  return (
    <Screen>
      <Header title="1 / 2  좋아하는 메뉴" />
      <Suspense fallback={<LoadingList className="p-4" />}>
        {searchParams.then((sp) => <Picker joined={sp.joined === "1"} fromProfile={sp.from === "profile"} />)}
      </Suspense>
    </Screen>
  );
}

async function Picker({ joined, fromProfile }: { joined: boolean; fromProfile: boolean }) {
  const { seats, mySlot, guest } = await getViewer();
  const supabase = await createClient();
  const { data: kinds } = await supabase.from("menu_kinds").select("id, name, image_url").order("sort");
  const mine = seats.find((s) => s.slot === mySlot);
  const theirs = seats.find((s) => s.slot !== mySlot);
  if (!mine || !theirs) return <p className="p-4 text-sm">우리 집 정보를 찾을 수 없어요. 다시 로그인해 주세요</p>;
  return (
    <LikesPicker
      guest={guest}
      joined={joined}
      fromProfile={fromProfile}
      partnerName={partnerName(seats, mySlot)}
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
