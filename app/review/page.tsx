// S26 : 지난 주말 메뉴 평가. 메뉴마다 나·상대 반응, 꺼내 먹은 번 수 확인
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { pendingReviewRound } from "@/utils/review";
import ReviewForm from "./ReviewForm";

export default function Page() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-4">
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <Review />
      </Suspense>
    </main>
  );
}

async function Review() {
  await connection();
  const { user, seats } = await getMyHousehold();
  const supabase = await createClient();
  const round = await pendingReviewRound(supabase);
  if (!round)
    return (
      <div className="space-y-3 text-center">
        <p className="pt-10 font-semibold">평가할 지난 주말 메뉴가 없어요</p>
        <Link href="/home" className="text-xs text-neutral-500 underline">
          홈으로
        </Link>
      </div>
    );

  const { data: ate } = await supabase
    .from("events")
    .select("prep_item_id, amount")
    .eq("type", "ate")
    .in("prep_item_id", round.items.map((i) => i.id));
  const eaten = new Map<string, number>();
  for (const e of ate ?? []) eaten.set(e.prep_item_id as string, (eaten.get(e.prep_item_id as string) ?? 0) + (e.amount ?? 0));

  const { data: seatIds } = await supabase.from("seats").select("id, slot, user_id").order("slot");
  const me = seatIds?.find((s) => s.user_id === user.id);
  const partner = seatIds?.find((s) => s.id !== me?.id);
  if (!me || !partner || seats.length < 2) return <p className="text-sm">우리 집 정보를 찾을 수 없어요</p>;

  return (
    <ReviewForm
      roundId={round.id}
      meSeat={me.id}
      partnerSeat={partner.id}
      items={round.items.map((i) => ({ id: i.id, name: i.recipes?.name ?? "메뉴", stored: i.stored_count ?? 0, eaten: eaten.get(i.id) ?? 0 }))}
    />
  );
}
