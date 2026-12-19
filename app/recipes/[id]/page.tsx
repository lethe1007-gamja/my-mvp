// S9 : 레시피 화면 (와이어프레임 recipe). 공개된 레시피만 보임 (DB 읽기 규칙이 비공개를 막음)
import { fmtAmount } from "@/utils/amount";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { kstToday, kstWeekStart } from "@/utils/kst";
import { getViewerOrNull } from "@/utils/supabase/household";
import { recipeTags } from "@/utils/recipeTags";
import { BackHeader, Screen, Tags } from "@/components/ui";
import { Skeleton } from "@/components/Loading";
import RecipeActions from "./RecipeActions";

// 출처 글자 정리 (12-19 작성자) : DB에는 관리용 꼬리표까지 적혀 있어서 화면에는 출처 이름만
// - "식약처 조리식품의 레시피 DB · 279번" → "식약처 조리식품의 레시피"
// - "농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)" → "농식품 올바로 「이달의 식재료」 이달의 레시피"
function sourceName(s: string | null) {
  return (s ?? "")
    .replace(/\s*DB\s*·\s*\d+번\s*$/, "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim();
}

export default function Page({ params }: PageProps<"/recipes/[id]">) {
  return (
    <Screen>
      <Suspense fallback={<RecipeLoading />}>{params.then(({ id }) => <Recipe id={id} />)}</Suspense>
    </Screen>
  );
}

// 불러오는 동안 : 정사각 사진 · 이름 · 태그 · 카드 자리 (제철 식재료와 같은 회색 박스, 12-17)
function RecipeLoading() {
  return (
    <>
      <BackHeader title="" />
      <div role="status" aria-label="불러오는 중이에요" className="min-h-0 flex-1 overflow-hidden px-6">
        <Skeleton className="aspect-square w-full rounded-card" />
        <Skeleton className="mt-5 h-7 w-48" />
        <div className="mt-3 flex gap-1">
          <Skeleton className="h-7 w-14 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
        </div>
        <Skeleton className="mt-5 h-20 w-full rounded-card" />
      </div>
    </>
  );
}

type Ing = { amount: number | null; unit: string | null; note: string | null; sort: number; ingredients: { name: string; ingredient_allergens: { allergen: string }[] } | null };

async function Recipe({ id }: { id: string }) {
  // 로그인 안 한 사람도 볼 수 있음 (비회원·링크로 받은 사람)
  // 로그인 확인과 레시피 읽기를 동시에 (12-18 속도)
  if (!/^\d+$/.test(id)) return <NotFound />;
  // 요청 때 그린다고 맨 앞에서 알림 : 로그인 확인(Supabase)도 지금 시각을 써서, 아래에 두면 "Date.now() while prerendering" 오류가 남 (12-19, 12-18엔 로그인 분기 안에 있었음)
  await connection();
  const supabase = await createClient();
  const [viewer, { data: r }] = await Promise.all([
    getViewerOrNull(),
    supabase
    .from("recipes")
    .select(
      "id, name, kind, minutes, cookware, cookware_count, servings, freezable, storage, steps, image_url, source, source_url, recipe_ingredients(amount, unit, note, sort, ingredients(name, ingredient_allergens(allergen)))",
    )
    .eq("id", Number(id))
    .maybeSingle(),
  ]);
  if (!r) return <NotFound />;

  const ings = ((r.recipe_ingredients ?? []) as unknown as Ing[]).sort((a, b) => a.sort - b.sort);
  const allergens = [...new Set(ings.flatMap((i) => i.ingredients?.ingredient_allergens.map((a) => a.allergen) ?? []))];
  const steps = Array.isArray(r.steps) ? (r.steps as string[]) : [];

  // 아래 버튼 : 이미 정한 메뉴인지, 몇 개 더 정할 수 있는지 (오늘 저녁은 그날, 주말은 이번 주)
  let decided = false;
  let room = 3;
  // S22 : 내가 스크랩했는지 (스크랩은 개인 것, 내 것만 읽힘)
  let scraped = false;
  // 스크랩·정한 메뉴는 동시에 읽음 (12-18 속도)
  if (viewer && !viewer.guest) {
    const [{ data: s }, ids] = await Promise.all([
      supabase.from("scraps").select("recipe_id").eq("recipe_id", r.id).maybeSingle(),
      r.kind === "today"
        ? supabase.from("tonight_picks").select("recipe_id").eq("day", kstToday()).is("removed_at", null).then(({ data }) => (data ?? []) as { recipe_id: number }[])
        : r.kind === "weekend"
          ? supabase.from("prep_rounds").select("prep_items(recipe_id)").eq("week_start", kstWeekStart()).maybeSingle().then(({ data }) => (data?.prep_items ?? []) as unknown as { recipe_id: number }[])
          : Promise.resolve(null),
    ]);
    scraped = Boolean(s);
    if (ids) {
      decided = ids.some((p) => p.recipe_id === r.id);
      room = 3 - ids.length;
    }
  }

  return (
    <>
      {/* 머리말 제목 글자는 뺌 : 아래 이름이 24px로 크게 있어서 (12-18 작성자, 예전 "오늘 저녁 레시피" 등) */}
      <BackHeader title="" />
      {/* [12-17] 레이아웃 : 정사각 사진(좌우 24px, 모서리 20px) → 이름 24px Bold + 태그 → 알레르기 안내 흰 띠 → 재료·만드는 법·보관 흰 카드 → 출처 */}
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-28">
        {/* 사진이 없으면 이름 그림 (D6) */}
        <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-card bg-gray-200">
          {r.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span className="px-4 text-center text-lg font-semibold text-gray-600">{r.name}</span>
          )}
        </div>
        <div className="mt-5">
          <h1 className="text-[24px] font-bold leading-[1.3] tracking-[-0.02em]">{r.name}</h1>
          <div className="mt-2">
            <Tags items={recipeTags(r)} onBg />
          </div>
        </div>
        <div className="mt-5 rounded-card bg-white px-5 py-4">
          <p className="text-[15px] font-semibold">들어 있는 알레르기 : {allergens.length ? allergens.join(", ") : "없음"}</p>
          <p className="mt-1 break-keep text-xs text-gray-500">알레르기 재료는 확인용 안내예요. 최종 확인은 직접 해 주세요</p>
        </div>
        <section className="mt-3 rounded-card bg-white p-5">
          <h2 className="flex items-baseline justify-between">
            <span className="text-[17px] font-bold">재료</span>
            {r.servings ? <span className="text-xs text-gray-500">{r.servings}번 분량</span> : null}
          </h2>
          <ul className="mt-2 divide-y divide-gray-200 text-[15px]">
            {ings.map((i, n) => (
              <li key={n} className="flex justify-between gap-4 py-3">
                <span>{i.ingredients?.name}</span>
                <span className="text-right text-gray-600">
                  {i.amount !== null ? fmtAmount(Number(i.amount), i.unit) : (i.unit ?? "")}
                  {i.note ? ` (${i.note})` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
        {steps.length > 0 && (
          <section className="mt-3 rounded-card bg-white p-5">
            <h2 className="text-[17px] font-bold">만드는 법</h2>
            <ol className="mt-4 space-y-4">
              {steps.map((s, n) => (
                <li key={n} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-50 text-xs font-semibold">{n + 1}</span>
                  <span className="text-[15px] leading-[1.6]">{s}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        {r.storage && (
          <section className="mt-3 rounded-card bg-white p-5">
            <h2 className="text-[17px] font-bold">보관·해동</h2>
            <p className="mt-2 text-[15px] leading-[1.6]">{r.storage}</p>
          </section>
        )}
        <p className="mt-5 text-xs text-gray-500">
          출처 :{" "}
          {r.source_url ? (
            <a href={r.source_url} className="underline" target="_blank" rel="noreferrer">
              {sourceName(r.source)}
            </a>
          ) : (
            sourceName(r.source)
          )}
        </p>
      </div>
      {(r.kind === "today" || r.kind === "weekend" || r.kind === "seasonal") && viewer && (
        <RecipeActions id={r.id} name={r.name} tab={r.kind} guest={viewer.guest} decided={decided} room={room} scraped={scraped} />
      )}
    </>
  );
}

function NotFound() {
  return (
    <>
      <BackHeader title="" />
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="font-semibold">레시피를 찾을 수 없어요</p>
        <p className="text-xs text-gray-600">지워졌거나 아직 공개되지 않은 레시피예요</p>
      </div>
    </>
  );
}
