// S26 : 지난 주말 메뉴 평가. 메뉴마다 나·상대 반응, 꺼내 먹은 번 수 확인
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { pendingReviewRound } from "@/utils/review";
import { BackHeader, LinkBtn, Screen } from "@/components/ui";
import ReviewForm from "./ReviewForm";
import { partnerName } from "@/utils/profile";
import LoadingList from "@/components/Loading";

export default function Page() {
  return (
    <Screen>
      <BackHeader title="지난 주말 메뉴" />
      <Suspense fallback={<LoadingList className="p-4" />}>
        <Review />
      </Suspense>
    </Screen>
  );
}

async function Review() {
  await connection();
  const { user, seats } = await getMyHousehold();
  const supabase = await createClient();
  const round = await pendingReviewRound(supabase);
  if (!round)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="font-semibold">평가할 지난 주말 메뉴가 없어요</p>
        <div className="w-full pt-2">
          <LinkBtn href="/home" ghost>
            홈으로
          </LinkBtn>
        </div>
      </div>
    );

  const { data: ate } = await supabase
    .from("events")
    .select("prep_item_id, amount")
    .eq("type", "ate")
    .in("prep_item_id", round.items.map((i) => i.id));
  const eaten = new Map<string, number>();
  for (const e of ate ?? []) eaten.set(e.prep_item_id as string, (eaten.get(e.prep_item_id as string) ?? 0) + (e.amount ?? 0));

  const { data: seatIds } = await supabase.from("seats").select("id, slot, user_id").not("slot", "is", null).order("slot");
  const me = seatIds?.find((s) => s.user_id === user.id);
  const partner = seatIds?.find((s) => s.id !== me?.id);
  if (!me || !partner || seats.length < 2) return <p className="p-4 text-sm">우리 집 정보를 찾을 수 없어요</p>;

  return (
    <ReviewForm
      roundId={round.id}
      meSeat={me.id}
      partnerSeat={partner.id}
      partnerName={partnerName(seats, seats.find((s) => s.user_id === user.id)?.slot ?? null)}
      items={round.items.map((i) => ({ id: i.id, name: i.recipes?.name ?? "메뉴", stored: i.stored_count ?? 0, eaten: eaten.get(i.id) ?? 0 }))}
    />
  );
}
