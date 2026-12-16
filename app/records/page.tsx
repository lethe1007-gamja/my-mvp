// S27 : 기록 (와이어프레임 records). 금융 앱 거래내역처럼 날짜별 타임라인 (PRD 홈 구조 · C1)
// 기록장(events)을 읽기만 함. 맨 위 최근 2주 요약 : 오늘 저녁 정한 횟수 · 주말 밀프렙 만든 횟수 · 꺼내 먹은 횟수
// 누가 했는지 : 나 / 상대 호칭 / "떠난 사람"(S31로 자리가 바뀐 사람)
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { callName } from "@/utils/profile";
import { BottomNav, Header, LinkBtn, Screen } from "@/components/ui";
import LoadingList from "@/components/Loading";
import { Ban, Check, Link2, ThumbsDown, ThumbsUp } from "lucide-react";
import type { ReactNode } from "react";

type Filter = "all" | "today" | "weekend";
type Ev = {
  id: number;
  at: string;
  type: string;
  tab: "today" | "weekend" | null;
  amount: number | null;
  recipes: { name: string } | null;
  seats: { name: string | null; user_id: string | null; left_at: string | null } | null;
};

const LIMIT = 300; // 화면에 보여 주는 최근 기록 수 (나중에 더 보기)
const DAY = 24 * 60 * 60 * 1000;

export default function Page({ searchParams }: PageProps<"/records">) {
  return (
    <Screen>
      <Header title="기록" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Suspense fallback={<LoadingList className="p-4" />}>
          {searchParams.then((sp) => (
            <Body filter={sp.f === "today" || sp.f === "weekend" ? sp.f : "all"} />
          ))}
        </Suspense>
      </div>
      <BottomNav />
    </Screen>
  );
}

// 요약 기간 시작 (C1 : 2주). 요청마다 새로 읽는 화면이라 지금 시각 기준
function twoWeeksAgo() {
  return Date.now() - 14 * DAY;
}

// 한국 시간으로 날짜·시각 나누기 (B1)
function kst(iso: string) {
  const d = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  const day = d.toISOString().slice(0, 10);
  const time = d.toISOString().slice(11, 16);
  const label = `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${"일월화수목금토"[d.getUTCDay()]})`;
  return { day, time, label };
}

// 기록 한 줄 : 무슨 일 · 오른쪽 결과
function describe(e: Ev): { label: string; right: ReactNode } {
  const n = e.amount ?? 0;
  switch (e.type) {
    case "tonight_decided":
      return { label: "오늘 저녁 결정", right: "결정" };
    case "weekend_decided":
      return { label: "주말 메뉴 결정", right: "결정" };
    case "shopping_done":
      return { label: "장보기 끝", right: <Check size={18} aria-label="끝" /> };
    case "prep_done":
      return { label: "다 만듦", right: `${n}번 담음` };
    case "prep_count_changed":
      return { label: "담은 번 수 고침", right: `${n}번` };
    case "ate":
      if (e.tab === "weekend") return { label: "평가하며 다 먹음으로", right: `+${n}` };
      return n < 0 ? { label: "꺼내 먹음 되돌림", right: `${n}` } : { label: "꺼내 먹음", right: `+${n}` };
    case "rated_like":
      return { label: "평가 · 좋아요", right: <ThumbsUp size={18} aria-label="좋아요" /> };
    case "rated_dislike":
      return { label: "평가 · 별로예요", right: <ThumbsDown size={18} aria-label="별로예요" /> };
    case "rated_cant":
      return { label: "평가 · 못 먹어요", right: <Ban size={18} aria-label="못 먹어요" /> };
    case "shared":
      return { label: e.tab === "today" ? "오늘 저녁 공유" : e.tab === "weekend" ? "주말 메뉴 공유" : "레시피 공유", right: <Link2 size={18} aria-label="공유" /> };
    case "review_skipped":
      return { label: "평가 건너뜀", right: "—" };
    default:
      return { label: e.type, right: "" };
  }
}

async function Body({ filter }: { filter: Filter }) {
  const { user } = await getMyHousehold();
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("id, at, type, tab, amount, recipes(name), seats(name, user_id, left_at)")
    .order("at", { ascending: false })
    .limit(LIMIT);
  const all = (data ?? []) as unknown as Ev[];

  // 최근 2주 요약 (거르기와 상관없이 우리 집 전체)
  const since = twoWeeksAgo();
  const recent = all.filter((e) => new Date(e.at).getTime() >= since);
  const todayN = recent.filter((e) => e.type === "tonight_decided").length;
  const prepN = recent.filter((e) => e.type === "prep_done").length;
  const eatN = recent.filter((e) => e.type === "ate" && e.tab === "today").reduce((s, e) => s + (e.amount ?? 0), 0);

  const list = all.filter((e) => filter === "all" || e.tab === filter);
  const who = (e: Ev) => {
    if (!e.seats) return null;
    if (e.seats.user_id === user.id) return "나";
    if (e.seats.left_at) return "떠난 사람";
    return callName(e.seats.name);
  };

  // 날짜별로 묶기 (최신 날짜가 위)
  const days: { label: string; rows: Ev[] }[] = [];
  for (const e of list) {
    const { day, label } = kst(e.at);
    const last = days[days.length - 1];
    if (last && kst(last.rows[0].at).day === day) last.rows.push(e);
    else days.push({ label, rows: [e] });
  }

  return (
    <>
      <div className="p-4 pb-2">
        <p className="text-[11px] text-neutral-400">최근 2주 · 우리 집</p>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          {[
            ["오늘 저녁", `${todayN}번 정함`],
            ["주말 밀프렙", `${prepN}번 만듦`],
            ["꺼내 먹음", `${eatN}번`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-neutral-100 py-2.5">
              <p className="text-[11px] text-neutral-500">{k}</p>
              <p className="text-sm font-semibold">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-1.5">
          {(
            [
              ["all", "전체"],
              ["today", "오늘 저녁"],
              ["weekend", "주말 밀프렙"],
            ] as const
          ).map(([k, l]) => (
            <Link
              key={k}
              href={k === "all" ? "/records" : `/records?f=${k}`}
              replace
              className={"rounded-full px-3 py-1 text-xs " + (filter === k ? "bg-neutral-800 text-white" : "border border-neutral-300 text-neutral-500")}
            >
              {l}
            </Link>
          ))}
        </div>
      </div>

      {days.length === 0 ? (
        <div className="space-y-3 p-6 text-center">
          <p className="text-sm text-neutral-500">아직 기록이 없어요</p>
          <p className="text-[11px] text-neutral-400">메뉴를 정하고, 장보고, 만들고, 꺼내 먹으면 여기에 쌓여요</p>
          <LinkBtn href="/home" ghost>
            홈으로
          </LinkBtn>
        </div>
      ) : (
        days.map((d) => (
          <div key={d.label}>
            <p className="sticky top-0 bg-neutral-50 px-4 py-1.5 text-xs font-semibold text-neutral-500">{d.label}</p>
            {d.rows.map((e) => {
              const { label, right } = describe(e);
              const by = who(e);
              return (
                <div key={e.id} className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3">
                  <span className="w-9 shrink-0 text-[11px] text-neutral-400">{kst(e.at).time}</span>
                  <span
                    className={
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] " +
                      (e.tab === "today" ? "bg-neutral-200 text-neutral-600" : "bg-neutral-800 text-white")
                    }
                  >
                    {e.tab === "today" ? "저녁" : "주말"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{e.recipes?.name ?? (e.type === "shopping_done" ? "이번 주말 장보기" : "주말 밀프렙")}</p>
                    <p className="truncate text-[11px] text-neutral-500">
                      {label}
                      {by && ` · ${by}`}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold">{right}</span>
                </div>
              );
            })}
          </div>
        ))
      )}
      {all.length === LIMIT && <p className="py-4 text-center text-[11px] text-neutral-400">최근 {LIMIT}개까지 보여요</p>}
    </>
  );
}
