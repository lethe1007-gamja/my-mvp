// 홈 : [오늘 저녁 | 주말 밀프렙] 탭. 처음엔 늘 오늘 저녁 (C3)
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pendingReviewRound } from "@/utils/review";
import LogoutButton from "../LogoutButton";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { candidates } from "@/utils/recommend";
import CandidateList, { type Asked, type Decided } from "./CandidateList";
import FrozenCards, { type FrozenItem } from "./FrozenCards";

export default function Page({ searchParams }: PageProps<"/home">) {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold">우리 집</h1>
        <Suspense>
          <AuthCorner />
        </Suspense>
      </div>
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <ReviewGate />
        {searchParams.then((sp) => <Tabs tab={sp.tab === "weekend" ? "weekend" : "today"} />)}
      </Suspense>
    </main>
  );
}

// 오른쪽 위 : 로그인했으면 [로그아웃], 비회원이면 [로그인] (S3)
async function AuthCorner() {
  const { guest } = await getViewer();
  return guest ? (
    <Link href="/login" className="text-xs text-neutral-500 underline">
      로그인
    </Link>
  ) : (
    <LogoutButton />
  );
}

// S26 : 다음 주 처음 들어오면 지난 주말 평가부터 (평가하거나 건너뛰면 다시 묻지 않음)
async function ReviewGate() {
  const { guest } = await getViewer();
  if (guest) return null;
  const supabase = await createClient();
  if (await pendingReviewRound(supabase)) redirect("/review");
  return null;
}

function Tabs({ tab }: { tab: "today" | "weekend" }) {
  return (
    <>
      <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1 text-sm">
        {(
          [
            ["today", "오늘 저녁", "/home"],
            ["weekend", "주말 밀프렙", "/home?tab=weekend"],
          ] as const
        ).map(([key, label, href]) => (
          <Link
            key={key}
            href={href}
            className={"rounded-md py-2 text-center " + (tab === key ? "bg-white font-semibold shadow-sm" : "text-neutral-500")}
          >
            {label}
          </Link>
        ))}
      </div>
      {tab === "weekend" ? (
        <Weekend />
      ) : (
        <>
          <Frozen />
          <Today />
        </>
      )}
    </>
  );
}

async function Weekend() {
  const { seats, guest } = await getViewer();
  const supabase = await createClient();
  // 비회원(S3) : 후보 목록만
  if (guest) return <CandidateList guest tab="weekend" list={await candidates(supabase, seats, "weekend", true)} asked={null} decided={[]} />;
  const [list, { data: open }, { data: weekStart }] = await Promise.all([
    candidates(supabase, seats, "weekend"),
    openAsk(supabase, "weekend"),
    supabase.rpc("kst_week_start"),
  ]);
  // 이번 주 결정 메뉴 (B2 : 회차는 정한 주에 속함)
  const { data: round } = await supabase
    .from("prep_rounds")
    .select("prep_items(id, recipe_id, stored_count, done_at, created_at, recipes(name, minutes, servings))")
    .eq("week_start", weekStart as string)
    .maybeSingle();
  type Item = { id: string; recipe_id: number; stored_count: number | null; done_at: string | null; created_at: string; recipes: { name: string; minutes: number | null; servings: number | null } | null };
  const decided = ((round?.prep_items ?? []) as unknown as Item[])
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((i) => ({ itemId: i.id, id: i.recipe_id, name: i.recipes?.name ?? "메뉴", servings: i.recipes?.servings ?? null, stored: i.stored_count, done: Boolean(i.done_at) }));
  return <CandidateList tab="weekend" list={list} asked={await askCard(supabase, open)} decided={decided} />;
}

// S20·S21 : 오늘 저녁 (결정은 그날만, B1)
async function Today() {
  const { seats, guest } = await getViewer();
  const supabase = await createClient();
  if (guest) return <CandidateList guest tab="today" list={await candidates(supabase, seats, "today", true)} asked={null} decided={[]} />;
  const { data: today } = await supabase.rpc("kst_today");
  const [list, { data: open }, { data: picks }] = await Promise.all([
    candidates(supabase, seats, "today"),
    openAsk(supabase, "today"),
    supabase.from("tonight_picks").select("id, recipe_id, created_at, recipes(name)").eq("day", today as string).is("removed_at", null).order("created_at"),
  ]);
  type Pick = { id: string; recipe_id: number; recipes: { name: string } | null };
  const decided: Decided[] = ((picks ?? []) as unknown as Pick[]).map((p) => ({
    itemId: p.id,
    id: p.recipe_id,
    name: p.recipes?.name ?? "메뉴",
    servings: null,
    stored: null,
    done: false,
  }));
  return <CandidateList tab="today" list={list} asked={await askCard(supabase, open)} decided={decided} />;
}

type Supa = Awaited<ReturnType<typeof createClient>>;
type OpenAsk = { token: string; recipe_ids: number[]; answer_liked: number[] | null; answer_all_bad: boolean; answered_at: string | null } | null;

// 그 탭의 열린 물어보기 (B3 : 탭마다 1건)
function openAsk(supabase: Supa, tab: "weekend" | "today") {
  return supabase
    .from("asks")
    .select("token, recipe_ids, created_at, answer_liked, answer_all_bad, answered_at")
    .eq("tab", tab)
    .is("closed_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
}

// 물어본 후보 이름 (목록에서 빠진 메뉴일 수도 있어서 따로 읽음)
async function askCard(supabase: Supa, open: OpenAsk): Promise<Asked | null> {
  if (!open) return null;
  const { data: rs } = await supabase.from("recipes").select("id, name").in("id", open.recipe_ids);
  const nameOf = (id: number) => rs?.find((r) => r.id === id)?.name ?? "메뉴";
  return {
    token: open.token,
    names: open.recipe_ids.map(nameOf),
    likedIds: open.answer_liked ?? [],
    answer: open.answered_at ? { allBad: open.answer_all_bad, liked: (open.answer_liked ?? []).map(nameOf) } : null,
  };
}

// S18·S19 : 얼려 둔 주말 메뉴 (남은 게 있는 모든 회차, B2). 먹은 번 수 = 기록장 "꺼내 먹음" 합계
// 다 먹은 메뉴는 이번 주(월요일 새벽 4시~) 안에 마지막으로 먹었으면 "다 먹었어요 ✓"로 남김
const noFrozen = (
  <Link href="/home?tab=weekend" className="block rounded-xl border border-dashed border-neutral-300 p-4 text-sm">
    <p className="font-semibold">얼려 둔 주말 메뉴가 없어요</p>
    <p className="text-xs text-neutral-500">주말 메뉴 고르기 →</p>
  </Link>
);

async function Frozen() {
  const { guest } = await getViewer();
  if (guest) return noFrozen;
  const supabase = await createClient();
  const [{ data: items }, { data: ate }, { data: weekStart }] = await Promise.all([
    supabase.from("prep_items").select("id, recipe_id, stored_count, done_at, recipes(name)").not("done_at", "is", null).order("done_at"),
    supabase.from("events").select("prep_item_id, amount, at").eq("type", "ate").not("prep_item_id", "is", null),
    supabase.rpc("kst_week_start"),
  ]);
  const weekFrom = weekStart ? new Date(`${weekStart}T04:00:00+09:00`).getTime() : 0;
  const eaten = new Map<string, { n: number; last: number }>();
  for (const e of ate ?? []) {
    const k = e.prep_item_id as string;
    const cur = eaten.get(k) ?? { n: 0, last: 0 };
    eaten.set(k, { n: cur.n + (e.amount ?? 0), last: Math.max(cur.last, new Date(e.at as string).getTime()) });
  }
  type Row = { id: string; recipe_id: number; stored_count: number | null; recipes: { name: string } | null };
  const cards: FrozenItem[] = ((items ?? []) as unknown as Row[])
    .map((i) => {
      const e = eaten.get(i.id) ?? { n: 0, last: 0 };
      return { id: i.id, recipeId: i.recipe_id, name: i.recipes?.name ?? "메뉴", stored: i.stored_count ?? 0, eaten: e.n, last: e.last };
    })
    .filter((i) => i.stored - i.eaten > 0 || (i.stored > 0 && i.last >= weekFrom))
    .map((i) => ({ id: i.id, recipeId: i.recipeId, name: i.name, stored: i.stored, eaten: i.eaten }));

  if (cards.length === 0) return noFrozen;
  return <FrozenCards items={cards} />;
}
