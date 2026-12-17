// S28 : 랜덤 메뉴 (와이어프레임 shorts, PRD "별도 메뉴 : 랜덤 메뉴"). 비회원도 봄
// 머리말 제목 없음, 오른쪽 알림 종만 (12-17 작성자 : 제목 "랜덤 메뉴" 뺐다가 다시 넣었다가 최종 뺌)
// 거부권 + "별로예요" 거르기 → 들어올 때마다 섞음. 넘기기는 기록하지 않음
import Bell from "@/components/Bell";
import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { randomPool, type RandomCard } from "@/utils/recommend";
import { BottomNav, Header, LinkBtn, Screen } from "@/components/ui";
import RandomDeck from "./RandomDeck";
import LoadingList from "@/components/Loading";

export default function Page() {
  return (
    <Screen>
      <Header title="" right={<Suspense><Bell /></Suspense>} />
      <Suspense fallback={<LoadingList className="flex-1 p-4" />}>
        <Deck />
      </Suspense>
      <BottomNav />
    </Screen>
  );
}

// 섞기 (Fisher–Yates). 요청마다 새로 섞음
function shuffle(list: RandomCard[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function Deck() {
  const { guest, seats } = await getViewer();
  const supabase = await createClient();
  const pool = await randomPool(supabase, seats, guest);
  if (pool.length === 0)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-gray-600">두 사람에게 맞는 메뉴가 아직 없어요</p>
        <p className="text-xs text-gray-500">못 먹는 것을 줄이면 더 보여요</p>
        <div className="w-full pt-2">
          <LinkBtn href="/onboarding/avoid" ghost>
            못 먹는 것 고치기
          </LinkBtn>
        </div>
      </div>
    );
  const { data: scraps } = guest ? { data: [] } : await supabase.from("scraps").select("recipe_id");
  return <RandomDeck first={shuffle(pool)} guest={guest} scrapedIds={(scraps ?? []).map((s) => s.recipe_id as number)} />;
}
