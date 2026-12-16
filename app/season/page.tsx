// S29 : 제철 식재료 (와이어프레임 season · seasonList). 누구나 봄
// 월 탭(처음엔 이번 달, 한국 시간) → 채소·고기 / 수산물 / 과일 재료 → 재료를 누르면 그 재료로 만드는 레시피
// 재료는 "볼 수 있는 레시피가 있는 것만" 보여 줌 (막다른 화면 방지). 내 알레르기 재료·레시피는 뺌
// 레시피 거르기는 랜덤 메뉴와 같음 (utils/recommend.ts randomPool). 로그인도 비회원도 아니면 거르지 않음
// 2026-12-11 : 와이어프레임처럼 공공데이터 "이달의 레시피" 이름이 있는 재료도 모두 보여 줌. 실제 레시피가 공개된 것만 눌리고, 나머지는 이름만 흐리게 "준비 중" (막다른 화면 방지)
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getViewerOrNull } from "@/utils/supabase/household";
import { randomPool, type RandomCard } from "@/utils/recommend";
import { recipeTags } from "@/utils/recipeTags";
import { BackHeader, BottomNav, Header, Screen, Tags, Thumb } from "@/components/ui";
import { ChevronRight } from "lucide-react";

type Seasonal = {
  id: number;
  ingredient_id: number;
  display_name: string;
  category: "채소·고기" | "수산물" | "과일";
  source: string;
  official_recipes: string[] | null;
  sort: number | null;
  ingredients: { ingredient_allergens: { allergen: string }[] } | null;
};

const CATEGORIES = ["채소·고기", "수산물", "과일"] as const;
const KIND_LABEL: Record<string, string> = { today: "오늘 저녁", weekend: "주말 밀프렙", seasonal: "제철 원문" };

export default function Page({ searchParams }: PageProps<"/season">) {
  return (
    <Screen>
      <Suspense fallback={<Header title="제철 식재료" />}>
        {searchParams.then((sp) => (
          <Body month={Number(sp.m)} ing={Number(sp.ing)} />
        ))}
      </Suspense>
      <BottomNav />
    </Screen>
  );
}

// 이번 달 (한국 시간)
function thisMonth() {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).getUTCMonth() + 1;
}

async function Body({ month: m0, ing }: { month: number; ing: number }) {
  // 요청 때마다 새로 그린다고 먼저 알려 줌 (이번 달 계산이 지금 시각을 써서, 미리 만들기에서 빼야 함)
  await connection();
  const month = m0 >= 1 && m0 <= 12 ? m0 : thisMonth();
  const viewer = await getViewerOrNull();
  const supabase = await createClient();
  const [{ data }, pool] = await Promise.all([
    supabase
      .from("seasonal")
      .select("id, ingredient_id, display_name, category, source, official_recipes, sort, ingredients(ingredient_allergens(allergen))")
      .eq("featured", true)
      .eq("month", month),
    randomPool(supabase, viewer?.seats ?? [], viewer?.guest ?? true),
  ]);
  const allergens = new Set((viewer?.seats ?? []).flatMap((s) => s.allergen_names ?? []));
  const rows = ((data ?? []) as unknown as Seasonal[])
    .filter((r) => !(r.ingredients?.ingredient_allergens ?? []).some((a) => allergens.has(a.allergen)))
    .sort((a, b) => (a.sort ?? 999) - (b.sort ?? 999) || a.id - b.id);
  // 아직 레시피 화면이 없는 공공데이터 레시피 이름 (고른 알레르기 이름이 들어간 것은 뺌, 이미 공개된 같은 이름은 뺌)
  const key = (s: string) => s.replace(/\s|\([^)]*\)/g, "");
  // 이 재료의 레시피 : 공공데이터 "이달의 레시피" 이름과 같은 공개 레시피 + 우리 레시피(오늘 저녁·주말) 중 이 재료를 쓰는 것
  // (제철 원문 레시피는 이름으로만 이어 줌 : 마늘·소금처럼 어디에나 들어가는 재료로 잡으면 수백 개가 붙음)
  const recipesOf = (r: Seasonal) => {
    const official = new Set((r.official_recipes ?? []).map(key));
    return pool.filter((p) => official.has(key(p.name)) || (p.kind !== "seasonal" && p.ingredient_ids.includes(r.ingredient_id)));
  };
  const pendingOf = (r: Seasonal) => {
    const real = new Set(recipesOf(r).map((x) => key(x.name)));
    return (r.official_recipes ?? []).filter((n) => !real.has(key(n)) && ![...allergens].some((a) => a.length >= 2 && n.includes(a)));
  };
  const countOf = (r: Seasonal) => recipesOf(r).length + pendingOf(r).length;
  const shown = rows.filter((r) => countOf(r) > 0);

  const picked = shown.find((r) => r.ingredient_id === ing);
  if (picked) return <IngredientRecipes row={picked} month={month} recipes={recipesOf(picked)} pending={pendingOf(picked)} />;

  return (
    <>
      <Header title="제철 식재료" />
      <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-neutral-200 bg-white px-3 py-2">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
          <Link
            key={n}
            href={`/season?m=${n}`}
            replace
            scroll={false}
            className={"shrink-0 rounded-full px-3 py-1 text-xs " + (month === n ? "bg-neutral-800 font-semibold text-white" : "bg-neutral-100 text-neutral-500")}
          >
            {n}월
          </Link>
        ))}
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <div>
          <p className="text-sm font-semibold">{month}월 제철 식재료</p>
          <p className="text-[11px] text-neutral-400">재료를 누르면 그 재료로 만드는 레시피가 나와요 · 레시피가 있는 재료만 보여요</p>
          {allergens.size > 0 && <p className="text-[11px] text-neutral-500">고른 알레르기와 관련된 재료·레시피는 빼고 보여 드려요</p>}
        </div>
        {shown.length === 0 ? (
          <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">{month}월 제철 레시피를 준비하고 있어요 · 다른 달도 둘러보세요</p>
        ) : (
          CATEGORIES.map((c) => {
            const items = shown.filter((r) => r.category === c);
            if (items.length === 0) return null;
            return (
              <div key={c} className="space-y-2">
                <p className="text-xs font-semibold text-neutral-500">{c}</p>
                <div className="grid grid-cols-3 gap-2">
                  {items.map((r) => (
                    <Link key={r.id} href={`/season?m=${month}&ing=${r.ingredient_id}`} className="text-left">
                      <Thumb name="재료 사진" size="aspect-square w-full" />
                      <p className="mt-1 text-xs text-neutral-700">{r.display_name}</p>
                      <p className="text-[10px] text-neutral-400">레시피 {countOf(r)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })
        )}
        <p className="text-[11px] text-neutral-400">알레르기 재료는 확인용 안내예요. 최종 확인은 직접 해 주세요</p>
        <p className="text-[11px] text-neutral-400">출처 : 농촌진흥청 국립식량과학원 농식품 올바로 「이달의 식재료」 · 해양수산부 「이달의 수산물」</p>
      </div>
    </>
  );
}

function IngredientRecipes({ row, month, recipes, pending }: { row: Seasonal; month: number; recipes: RandomCard[]; pending: string[] }) {
  return (
    <>
      <BackHeader title={`${row.display_name} 레시피`} fallback={`/season?m=${month}`} />
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
        {recipes.map((r) => (
          <Link key={r.id} href={`/recipes/${r.id}`} className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3">
            <Thumb src={r.image_url} name={r.name} />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-neutral-400">{KIND_LABEL[r.kind]}</p>
              <p className="truncate text-sm font-semibold">{r.name}</p>
              <Tags items={recipeTags(r)} />
            </div>
            <ChevronRight size={20} className="shrink-0 text-gray-500" aria-hidden />
          </Link>
        ))}
        {pending.map((n) => (
          <div key={n} className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3 opacity-60">
            <Thumb name={n} />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-neutral-400">공공데이터 레시피 (원문) · 준비 중</p>
              <p className="truncate text-sm font-semibold">{n}</p>
            </div>
          </div>
        ))}
        <p className="pt-2 text-[11px] text-neutral-400">제철 원문 레시피는 고치지 않고 원문 그대로 보여 드려요 · 출처는 레시피 화면 맨 아래에 있어요</p>
      </div>
    </>
  );
}
