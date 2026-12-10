// 홈 : [오늘 저녁 | 주말 밀프렙] 탭. 처음엔 늘 오늘 저녁 (C3)
import { Suspense } from "react";
import Link from "next/link";
import LogoutButton from "../LogoutButton";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { weekendCandidates } from "@/utils/recommend";
import WeekendList, { type Asked } from "./WeekendList";

export default function Page({ searchParams }: PageProps<"/home">) {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold">우리 집</h1>
        <LogoutButton />
      </div>
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        {searchParams.then((sp) => <Tabs tab={sp.tab === "weekend" ? "weekend" : "today"} />)}
      </Suspense>
    </main>
  );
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
      {tab === "weekend" ? <Weekend /> : <p className="rounded-lg bg-neutral-100 p-4 text-sm text-neutral-500">오늘 저녁 목록은 S20에서 만들어요</p>}
    </>
  );
}

async function Weekend() {
  const { seats } = await getMyHousehold();
  const supabase = await createClient();
  const [list, { data: open }] = await Promise.all([
    weekendCandidates(supabase, seats),
    supabase
      .from("asks")
      .select("token, recipe_ids, created_at, answer_liked, answer_all_bad, answered_at")
      .eq("tab", "weekend")
      .is("closed_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  // 물어본 후보 이름 (목록에서 빠진 메뉴일 수도 있어서 따로 읽음)
  let asked: Asked | null = null;
  if (open) {
    const { data: rs } = await supabase.from("recipes").select("id, name").in("id", open.recipe_ids);
    const nameOf = (id: number) => rs?.find((r) => r.id === id)?.name ?? "메뉴";
    asked = {
      token: open.token,
      names: open.recipe_ids.map(nameOf),
      answer: open.answered_at ? { allBad: open.answer_all_bad, liked: (open.answer_liked ?? []).map(nameOf) } : null,
    };
  }
  return <WeekendList list={list} asked={asked} />;
}
