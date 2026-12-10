// S9 : 레시피 화면. 공개된 레시피만 보임 (DB 읽기 규칙이 비공개를 막음)
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

export default function Page({ params }: PageProps<"/recipes/[id]">) {
  return (
    <main className="mx-auto max-w-sm space-y-5 p-4 text-sm">
      <Link href="/home" className="text-xs text-neutral-500 underline">
        홈으로
      </Link>
      <Suspense fallback={<p>불러오는 중…</p>}>{params.then(({ id }) => <Recipe id={id} />)}</Suspense>
    </main>
  );
}

const KIND: Record<string, string> = { today: "오늘 저녁", weekend: "주말 밀프렙", seasonal: "제철 레시피" };

type Ing = { amount: number | null; unit: string | null; note: string | null; sort: number; ingredients: { name: string; ingredient_allergens: { allergen: string }[] } | null };

async function Recipe({ id }: { id: string }) {
  await connection();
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
  const facts = [
    r.minutes && `${r.minutes}분`,
    r.cookware && `${r.cookware} ${r.cookware_count ?? 1}개`,
    r.servings && `${r.servings}번 먹을 양`,
    r.freezable ? "냉동 가능" : null,
  ].filter(Boolean);

  return (
    <article className="space-y-5">
      {/* 사진이 없으면 이름 그림 (D6) */}
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-neutral-100">
        {r.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="px-4 text-center text-lg font-semibold text-neutral-400">{r.name}</span>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-xs text-neutral-500">{KIND[r.kind] ?? r.kind}</p>
        <h1 className="text-xl font-semibold">{r.name}</h1>
        <p className="text-xs text-neutral-600">{facts.join(" · ")}</p>
      </div>

      {r.storage && (
        <section className="space-y-1">
          <h2 className="font-semibold">보관·해동</h2>
          <p className="text-neutral-700">{r.storage}</p>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="font-semibold">재료</h2>
        <ul className="divide-y divide-neutral-100">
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
        <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
          <p>들어 있는 알레르기 : {allergens.length ? allergens.join(", ") : "없음"}</p>
          <p className="mt-1 text-amber-700">확인용 안내이며 최종 확인은 직접 해 주세요</p>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">만드는 법</h2>
        <ol className="list-decimal space-y-1.5 pl-5">
          {steps.map((s, n) => (
            <li key={n}>{s}</li>
          ))}
        </ol>
      </section>

      <p className="text-xs text-neutral-400">
        출처 : {r.source_url ? <a href={r.source_url} className="underline" target="_blank" rel="noreferrer">{r.source}</a> : r.source}
        {r.kind === "seasonal" ? " (원문 그대로)" : ""}
      </p>
    </article>
  );
}

function NotFound() {
  return <p className="rounded-lg bg-neutral-100 p-4 text-neutral-600">레시피를 찾을 수 없어요</p>;
}
