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
import { ingredientImg, smallImg } from "@/utils/thumbs";
import { BackHeader, BottomNav, Screen, Tags, Thumb } from "@/components/ui";
import { ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/Loading";
import MonthStrip from "./MonthStrip";

type Seasonal = {
  id: number;
  ingredient_id: number;
  display_name: string;
  category: "채소·고기" | "수산물" | "과일";
  source: string;
  official_recipes: string[] | null;
  sort: number | null;
  recipe_id?: number | null; // 대표 레시피 1개 (12-17). 칸이 아직 없으면 undefined
  ingredients: { ingredient_allergens: { allergen: string }[] } | null;
};

const CATEGORIES = ["채소·고기", "수산물", "과일"] as const;
const KIND_LABEL: Record<string, string> = { today: "오늘 저녁", weekend: "주말 밀프렙", seasonal: "제철 레시피" }; // 12-19 작성자 : "원문" 같은 관리용 표현 뺌

export default function Page({ searchParams }: PageProps<"/season">) {
  return (
    <Screen>
      <Suspense fallback={<SeasonLoading />}>
        {searchParams.then((sp) => (
          <Body month={Number(sp.m)} ing={Number(sp.ing)} />
        ))}
      </Suspense>
      <BottomNav />
    </Screen>
  );
}

// 불러오는 동안 : 실제 화면과 같은 틀(월 탭 자리 · 제목 자리 · 재료 3칸)을 회색 박스로 먼저 보여 줌 (12-17)
// 머리말만 있으면 내용 자리가 비어 화면이 덜컹거려서
function SeasonLoading() {
  return (
    <>
      <div role="status" aria-label="불러오는 중이에요" className="min-h-0 flex-1 space-y-4 overflow-hidden p-4 pt-6">
        <div className="flex gap-1.5">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="h-[60px] w-[56px] shrink-0 rounded-cta" />
          ))}
        </div>
        <div className="flex items-center justify-between pt-6">
          <Skeleton className="h-11 w-16" />
          <Skeleton className="h-9 w-28" />
        </div>
        <Skeleton className="h-5 w-20" />
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="aspect-[4/5] w-full rounded-card" />
          ))}
        </div>
      </div>
    </>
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
      .select("*, ingredients(ingredient_allergens(allergen))")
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
  // 12-17 작성자 결정 : 재료마다 대표 레시피 1개만 (seasonal.recipe_id). 칸이 아직 없는 DB면 아래 예전 방식
  const onePick = rows.some((r) => r.recipe_id !== undefined);
  const recipesOf = (r: Seasonal) => {
    if (onePick) return pool.filter((p) => p.id === r.recipe_id);
    const official = new Set((r.official_recipes ?? []).map(key));
    return pool.filter((p) => official.has(key(p.name)) || (p.kind !== "seasonal" && p.ingredient_ids.includes(r.ingredient_id)));
  };
  const pendingOf = (r: Seasonal) => {
    if (onePick) return [];
    const real = new Set(recipesOf(r).map((x) => key(x.name)));
    return (r.official_recipes ?? []).filter((n) => !real.has(key(n)) && ![...allergens].some((a) => a.length >= 2 && n.includes(a)));
  };
  const countOf = (r: Seasonal) => recipesOf(r).length + pendingOf(r).length;
  const shown = rows.filter((r) => countOf(r) > 0);

  // 오른쪽 위 문구 (12-17 작성자 결정) : 이번 달이면 "오늘이", 다른 달이면 "N월이"로 앞말만 바꿈
  const lead = month === thisMonth() ? "오늘이" : `${month}월이`;
  const picked = shown.find((r) => r.ingredient_id === ing);
  if (picked) return <IngredientRecipes row={picked} month={month} recipes={recipesOf(picked)} pending={pendingOf(picked)} />;

  return (
    <>
      {/* 머리말 없음 (12-17 작성자 : 헤더 빼기). 월 탭이 맨 위 */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 pt-6">
        <MonthStrip month={month} />
        {/* 제목 (월 탭 아래, 12-17 작성자 요청으로 탭 위 → 아래, 참고 이미지 "Tue • January 09") : 왼쪽 큰 숫자("월" 없이, 12-17) + 숫자 오른쪽 아래 따뜻한 점, 탭과 사이 40px, 오른쪽 짧은 글 두 줄(13px 레귤러 gray-500), 큰 숫자 50px */}
        <div className="flex items-center justify-between pt-6">
          <div className="flex items-end gap-1.5" aria-label={`${month}월`}>
            <span className="text-[50px] font-extrabold leading-none tracking-[-0.03em]">{month}</span>
            <span className="mb-[6px] h-3 w-3 rounded-full bg-warm-b" aria-hidden />
          </div>
          <div className="text-right leading-tight">
            <p className="text-xs text-gray-500">{lead} 가장 신선하고</p>
            <p className="text-xs text-gray-500">맛도 제일 좋아요</p>
          </div>
        </div>
        {allergens.size > 0 && <p className="text-xs text-gray-600">고른 알레르기와 관련된 재료·레시피는 빼고 보여 드려요</p>}
        {shown.length === 0 ? (
          <p className="rounded-card bg-white px-5 py-6 text-center text-[13px] text-gray-500">{month}월 제철 레시피를 준비하고 있어요 · 다른 달도 둘러보세요</p>
        ) : (
          CATEGORIES.map((c) => {
            const items = shown.filter((r) => r.category === c);
            if (items.length === 0) return null;
            return (
              // 분류 묶음 (12-18 작성자 : 묶음 상자 없이 바탕 위에 머리, 재료마다 카드 하나) : 머리 17px Bold + 오른쪽 "N개" 13px
              // 재료 카드 : 흰 카드(모서리 20) 안에 정사각 그림(그림이 흰 바탕이라 카드와 이어짐) + 아래 이름 13px SemiBold 가운데. 3열 사이 8px. 레시피 개수는 안 보임(12-17 작성자 결정)
              <section key={c} className="pt-3">
                <div className="flex items-baseline justify-between px-1">
                  <h2 className="text-[17px] font-bold tracking-[-0.02em]">{c}</h2>
                  <span className="text-[13px] text-gray-500">{items.length}개</span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {items.map((r) => (
                    <Link key={r.id} href={`/season?m=${month}&ing=${r.ingredient_id}`} className="press block overflow-hidden rounded-card bg-white text-center">
                      <span className="flex aspect-square w-full items-center justify-center text-[12px] font-semibold text-gray-400">
                        {ingredientImg(r.ingredient_id) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={smallImg(ingredientImg(r.ingredient_id)) ?? undefined} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        ) : (
                          "그림 준비 중"
                        )}
                      </span>
                      <span className="block truncate px-2 pb-3 text-[13px] font-semibold text-gray-900">{r.display_name}</span>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })
        )}
        {/* 마지막 카드와 안내 사이 32px (12-20 작성자 : 2배로) */}
        <p className="!mt-8 break-keep text-xs text-gray-500">알레르기 재료는 확인용 안내예요. 최종 확인은 직접 해 주세요</p>
        <p className="text-xs text-gray-500">출처 : 농촌진흥청 국립식량과학원 농식품 올바로 「이달의 식재료」 · 해양수산부 「이달의 수산물」</p>
      </div>
    </>
  );
}

// 재료를 누르면 나오는 레시피 화면 (12-18 작성자 : 우리 스타일로)
// 머리말 아래 재료 소개(재료 카드와 같은 흰 카드 그림 72 + "N월 제철 · 분류" 13px + 이름 24px Bold) → 레시피 카드(홈 후보 카드와 같은 결 : 흰 카드, 사진 96, 종류 12px · 이름 16px SemiBold · 태그, 오른쪽 ›)
function IngredientRecipes({ row, month, recipes, pending }: { row: Seasonal; month: number; recipes: RandomCard[]; pending: string[] }) {
  const img = ingredientImg(row.ingredient_id);
  return (
    <>
      {/* 머리말 제목 글자는 뺌 : 아래 재료 소개에 이름이 크게 있어서 (12-18 작성자) */}
      <BackHeader title="" fallback={`/season?m=${month}`} />
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <div className="flex items-center gap-4 px-1 pb-3 pt-1">
          <span className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-card bg-white text-[11px] font-semibold text-gray-400">
            {img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={smallImg(img) ?? undefined} alt="" decoding="async" className="h-full w-full object-cover" />
            ) : (
              "그림 준비 중"
            )}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] text-gray-500">
              {month}월 제철 · {row.category}
            </p>
            <h2 className="truncate text-[24px] font-bold leading-tight tracking-[-0.02em]">{row.display_name}</h2>
          </div>
        </div>
        {recipes.map((r) => (
          <Link key={r.id} href={`/recipes/${r.id}`} className="press flex items-center gap-3 rounded-card bg-white px-4 py-3">
            <Thumb src={r.image_url} name={r.name} size="h-24 w-24" />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] text-gray-500">{KIND_LABEL[r.kind]}</p>
              <p className="truncate text-[16px] font-semibold">{r.name}</p>
              <Tags items={recipeTags(r)} small />
            </div>
            <ChevronRight size={20} className="shrink-0 text-gray-400" aria-hidden />
          </Link>
        ))}
        {pending.map((n) => (
          <div key={n} className="flex items-center gap-3 rounded-card bg-white px-4 py-3 opacity-60">
            <Thumb name={n} size="h-24 w-24" />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] text-gray-500">공공데이터 레시피 (원문) · 준비 중</p>
              <p className="truncate text-[16px] font-semibold">{n}</p>
            </div>
          </div>
        ))}
        {recipes.length === 0 && pending.length === 0 && <p className="rounded-card bg-white px-5 py-6 text-center text-[13px] text-gray-500">이 재료로 만드는 레시피를 준비하고 있어요</p>}
        {/* 출처 안내는 제철 레시피가 있을 때만 (12-18). 12-19 작성자 : "원문 그대로" 같은 관리용 설명은 빼고 짧게 */}
        {(recipes.some((r) => r.kind === "seasonal") || pending.length > 0) && <p className="px-1 pt-2 text-[12px] text-gray-500">레시피 출처는 각 레시피 화면 맨 아래에 있어요</p>}
      </div>
    </>
  );
}
