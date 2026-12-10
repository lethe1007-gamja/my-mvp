// S9 : 레시피 화면 (와이어프레임 recipe). 공개된 레시피만 보임 (DB 읽기 규칙이 비공개를 막음)
import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { getViewerOrNull } from "@/utils/supabase/household";
import { recipeTags } from "@/utils/recipeTags";
import { BackHeader, Screen, Tags } from "@/components/ui";
import RecipeActions from "./RecipeActions";

export default function Page({ params }: PageProps<"/recipes/[id]">) {
  return (
    <Screen>
      <Suspense fallback={<BackHeader title="레시피" />}>{params.then(({ id }) => <Recipe id={id} />)}</Suspense>
    </Screen>
  );
}

const TITLE: Record<string, string> = { today: "오늘 저녁 레시피", weekend: "주말 밀프렙 레시피", seasonal: "제철 레시피" };

type Ing = { amount: number | null; unit: string | null; note: string | null; sort: number; ingredients: { name: string; ingredient_allergens: { allergen: string }[] } | null };

async function Recipe({ id }: { id: string }) {
  // 로그인 안 한 사람도 볼 수 있음 (비회원·링크로 받은 사람)
  const viewer = await getViewerOrNull();
  if (!/^\d+$/.test(id)) return <NotFound />;
  const supabase = await createClient();
  const { data: r } = await supabase
    .from("recipes")
    .select(
      "id, name, kind, minutes, cookware, cookware_count, servings, freezable, storage, steps, image_url, source, source_url, recipe_ingredients(amount, unit, note, sort, ingredients(name, ingredient_allergens(allergen)))",
    )
    .eq("id", Number(id))
    .maybeSingle();
  if (!r) return <NotFound />;

  const ings = ((r.recipe_ingredients ?? []) as unknown as Ing[]).sort((a, b) => a.sort - b.sort);
  const allergens = [...new Set(ings.flatMap((i) => i.ingredients?.ingredient_allergens.map((a) => a.allergen) ?? []))];
  const steps = Array.isArray(r.steps) ? (r.steps as string[]) : [];

  // 아래 버튼 : 이미 정한 메뉴인지, 몇 개 더 정할 수 있는지 (오늘 저녁은 그날, 주말은 이번 주)
  let decided = false;
  let room = 3;
  // S22 : 내가 스크랩했는지 (스크랩은 개인 것, 내 것만 읽힘)
  let scraped = false;
  if (viewer && !viewer.guest) {
    const { data: s } = await supabase.from("scraps").select("recipe_id").eq("recipe_id", r.id).maybeSingle();
    scraped = Boolean(s);
  }
  if (viewer && !viewer.guest && (r.kind === "today" || r.kind === "weekend")) {
    if (r.kind === "today") {
      const { data: today } = await supabase.rpc("kst_today");
      const { data: picks } = await supabase.from("tonight_picks").select("recipe_id").eq("day", today as string).is("removed_at", null);
      decided = (picks ?? []).some((p) => p.recipe_id === r.id);
      room = 3 - (picks ?? []).length;
    } else {
      const { data: weekStart } = await supabase.rpc("kst_week_start");
      const { data: round } = await supabase.from("prep_rounds").select("prep_items(recipe_id)").eq("week_start", weekStart as string).maybeSingle();
      const items = (round?.prep_items ?? []) as unknown as { recipe_id: number }[];
      decided = items.some((p) => p.recipe_id === r.id);
      room = 3 - items.length;
    }
  }

  return (
    <>
      <BackHeader title={TITLE[r.kind] ?? "레시피"} />
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {/* 사진이 없으면 이름 그림 (D6) */}
        <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-lg bg-neutral-200">
          {r.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span className="px-4 text-center text-lg font-semibold text-neutral-500">{r.name}</span>
          )}
        </div>
        <div>
          <p className="text-lg font-semibold">{r.name}</p>
          <Tags items={recipeTags(r)} />
        </div>
        <div className="rounded-lg bg-neutral-100 p-2 text-[11px] text-neutral-600">
          <p className="font-semibold text-neutral-800">들어 있는 알레르기 : {allergens.length ? allergens.join(", ") : "없음"}</p>
          <p className="mt-0.5">알레르기 재료는 확인용 안내예요. 최종 확인은 직접 해 주세요</p>
        </div>
        <section>
          <p className="mb-1 text-sm font-semibold">재료{r.servings ? ` (${r.servings}번 분량)` : ""}</p>
          <ul className="divide-y divide-neutral-200 text-sm">
            {ings.map((i, n) => (
              <li key={n} className="flex justify-between py-1.5">
                <span>{i.ingredients?.name}</span>
                <span className="text-neutral-500">
                  {[i.amount, i.unit].filter((v) => v !== null && v !== "").join("")}
                  {i.note ? ` (${i.note})` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <p className="mb-1 text-sm font-semibold">만드는 법</p>
          <ol className="space-y-2 text-sm">
            {steps.map((s, n) => (
              <li key={n} className="flex gap-2 rounded-lg bg-neutral-100 p-2">
                <span className="w-5 shrink-0 font-semibold text-neutral-500">{n + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </section>
        {r.storage && (
          <section>
            <p className="mb-1 text-sm font-semibold">보관·해동</p>
            <p className="rounded-lg bg-neutral-100 p-2 text-sm text-neutral-700">{r.storage}</p>
          </section>
        )}
        <p className="text-[11px] text-neutral-400">
          출처 :{" "}
          {r.source_url ? (
            <a href={r.source_url} className="underline" target="_blank" rel="noreferrer">
              {r.source}
            </a>
          ) : (
            r.source
          )}
          {r.kind === "seasonal" ? " (원문)" : ""}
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
      <BackHeader title="레시피" />
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="font-semibold">레시피를 찾을 수 없어요</p>
        <p className="text-xs text-neutral-500">지워졌거나 아직 공개되지 않은 레시피예요</p>
      </div>
    </>
  );
}
