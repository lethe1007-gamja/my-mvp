// 홈 : [오늘 저녁 | 주말 밀프렙] 탭. 처음엔 늘 오늘 저녁 (C3)
import { Suspense } from "react";
import Link from "next/link";
import LogoutButton from "../LogoutButton";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { weekendCandidates } from "@/utils/recommend";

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
  const list = await weekendCandidates(supabase, seats);
  if (list.length === 0) return <p className="rounded-lg bg-neutral-100 p-4 text-sm text-neutral-500">두 사람에게 맞는 주말 메뉴가 아직 없어요</p>;
  return (
    <ul className="space-y-2">
      {list.map((r) => (
        <li key={r.id}>
          <Link href={`/recipes/${r.id}`} className="flex items-center gap-3 rounded-xl border border-neutral-200 p-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100 text-[10px] text-neutral-400">
              {r.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.image_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="px-1 text-center">{r.name}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              {r.recommended && <span className="mb-1 inline-block rounded bg-neutral-900 px-1.5 py-0.5 text-[10px] text-white">이번 주말 추천</span>}
              <p className="truncate text-sm font-semibold">{r.name}</p>
              <p className="text-xs text-neutral-500">{[r.minutes && `${r.minutes}분`, r.servings && `${r.servings}번 먹을 양`].filter(Boolean).join(" · ")}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
