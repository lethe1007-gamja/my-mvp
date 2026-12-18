// S28 : 랜덤 메뉴 (와이어프레임 shorts, PRD "별도 메뉴 : 랜덤 메뉴"). 비회원도 봄
// 머리말 없음 (12-17 작성자 : 제목 "랜덤 메뉴" 뺐다가 다시 넣었다가 최종 뺌, 이어서 알림 종까지 머리말 통째로 뺌)
// 거부권 + "별로예요" 거르기 → 들어올 때마다 섞음. 넘기기는 기록하지 않음
import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { randomPool, type RandomCard } from "@/utils/recommend";
import { BottomNav, LinkBtn, Screen } from "@/components/ui";
import RandomDeck from "./RandomDeck";
import { Skeleton } from "@/components/Loading";

export default function Page() {
  return (
    <Screen>
      <Suspense fallback={<RandomLoading />}>
        <Deck />
      </Suspense>
      <BottomNav />
    </Screen>
  );
}

// 불러오는 동안 : 안내 문구 두 줄 · 메뉴 이름 · 정사각 카드 · 버튼 자리 (제철 식재료와 같은 회색 박스, 12-17)
function RandomLoading() {
  return (
    <div role="status" aria-label="불러오는 중이에요" className="flex min-h-0 flex-1 flex-col items-center gap-3 px-6 pb-[calc(112px+env(safe-area-inset-bottom))] pt-10">
      <Skeleton className="h-5 w-56" />
      <Skeleton className="h-3.5 w-44" />
      <div className="flex w-full flex-1 flex-col items-center justify-center gap-3">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="mt-2 aspect-square max-h-[330px] w-[88%] rounded-card" />
        <Skeleton className="mt-2 h-11 w-32 rounded-full" />
      </div>
    </div>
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
  // 후보와 스크랩을 동시에 읽음 (12-18 속도)
  const [pool, { data: scraps }] = await Promise.all([
    randomPool(supabase, seats, guest),
    guest ? Promise.resolve({ data: [] as { recipe_id: number }[] }) : supabase.from("scraps").select("recipe_id"),
  ]);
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
  return <RandomDeck first={shuffle(pool)} guest={guest} scrapedIds={(scraps ?? []).map((s) => s.recipe_id as number)} />;
}
