// S27 : 기록 (와이어프레임 records). 날짜별 타임라인 (PRD 홈 구조 · C1)
// [12-17 작성자 참고 이미지 "Important" 일정 목록] 날짜 제목 아래 기록 줄. 12-17 작성자 요청으로 머리말 제목 빼고 위쪽은 박스 없이, 기록 줄은 흰 카드 유지. 위쪽(요약·거르기)은 Claude 제안
// 기록장(events)을 읽기만 함. 맨 위 최근 2주 요약 : 오늘 저녁 정한 횟수 · 주말 밀프렙 만든 횟수 · 꺼내 먹은 횟수
// 누가 했는지 : 나 / 상대 호칭 / "떠난 사람"(S31로 자리가 바뀐 사람)
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { callName } from "@/utils/profile";
import { BottomNav, Empty, LinkBtn, Screen, Thumb } from "@/components/ui";
import LoadingList from "@/components/Loading";
import { Ban, ChefHat, ChevronRight, Link2, ShoppingCart, SkipForward, Snowflake, ThumbsDown, ThumbsUp, Utensils, type LucideIcon } from "lucide-react";

type Filter = "all" | "today" | "weekend";
type Ev = {
  id: number;
  at: string;
  type: string;
  tab: "today" | "weekend" | null;
  amount: number | null;
  recipe_id: number | null;
  recipes: { name: string; image_url: string | null } | null;
  seats: { name: string | null; user_id: string | null; left_at: string | null } | null;
};

const LIMIT = 300; // 화면에 보여 주는 최근 기록 수 (나중에 더 보기)
const DAY = 24 * 60 * 60 * 1000;

export default function Page({ searchParams }: PageProps<"/records">) {
  return (
    <Screen>
      {/* 머리말 없음 (12-17 작성자 : 알림 종도 빼기, 랜덤·제철과 같음) */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-6">
        <Suspense fallback={<LoadingList className="pt-1" />}>
          {searchParams.then((sp) => (
            <Body filter={sp.f === "today" || sp.f === "weekend" ? sp.f : "all"} demo={process.env.NODE_ENV !== "production" && sp.demo === "1"} />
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

// "오늘"·"어제" 날짜 키 (12-17). 화면 함수 밖에서 지금 시각을 읽음 (react-hooks/purity : 그리는 중에 Date.now 금지, twoWeeksAgo와 같은 방식)
function nearDays() {
  const now = Date.now();
  return { todayKey: kst(new Date(now).toISOString()).day, yestKey: kst(new Date(now - DAY).toISOString()).day };
}

// 한국 시간으로 날짜·시각 나누기 (B1)
function kst(iso: string) {
  const d = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  const day = d.toISOString().slice(0, 10);
  const time = d.toISOString().slice(11, 16);
  const label = `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${"일월화수목금토"[d.getUTCDay()]}요일`;
  return { day, time, label };
}

// 기록 한 줄 : 무슨 일(값까지 글로) + 왼쪽 칸 아이콘 (12-17 : 오른쪽 결과 칸을 없애고 글에 합침)
function describe(e: Ev): { label: string; Icon: LucideIcon } {
  const n = e.amount ?? 0;
  switch (e.type) {
    case "tonight_decided":
      return { label: "오늘 저녁으로 정함", Icon: Utensils };
    case "weekend_decided":
      return { label: "주말 메뉴로 정함", Icon: Utensils };
    case "shopping_done":
      return { label: "장보기 끝", Icon: ShoppingCart };
    case "prep_done":
      return { label: `${n}번 먹을 양 만듦`, Icon: ChefHat };
    case "prep_count_changed":
      return { label: `담은 양 ${n}번으로 고침`, Icon: ChefHat };
    case "ate":
      if (e.tab === "weekend") return { label: "평가하며 다 먹음 처리", Icon: Snowflake };
      return n < 0 ? { label: "꺼내 먹음 취소", Icon: Snowflake } : { label: n > 1 ? `${n}번 꺼내 먹음` : "꺼내 먹음", Icon: Snowflake };
    case "rated_like":
      return { label: "좋아요 남김", Icon: ThumbsUp };
    case "rated_dislike":
      return { label: "별로예요 남김", Icon: ThumbsDown };
    case "rated_cant":
      return { label: "못 먹어요 남김", Icon: Ban };
    case "shared":
      return { label: e.tab === "today" ? "오늘 저녁 공유" : e.tab === "weekend" ? "주말 메뉴 공유" : "레시피 공유", Icon: Link2 };
    case "review_skipped":
      return { label: "평가 건너뜀", Icon: SkipForward };
    default:
      return { label: e.type, Icon: Utensils };
  }
}

// 예시 기록의 레시피 사진 (실제 DB 값과 같게, 개발 확인용)
const DEMO_IMG: Record<number, string | null> = { 43: "/thumbs/recipe-43.webp", 23: "/thumbs/recipe-23.webp" };

// 화면 확인용 예시 기록 (개발 서버에서 ?demo=1 일 때만, 배포에서는 안 씀)
function demoEvents(): Ev[] {
  const at = (dayAgo: number, h: number, m: number) => new Date(Date.now() - dayAgo * DAY - (new Date().getUTCHours() + 9 - h) * 3600000 - m * 60000).toISOString();
  const me = { name: null, user_id: "me", left_at: null };
  const you = { name: "지민", user_id: "you", left_at: null };
  return [
    { id: 1, at: at(0, 19, 10), type: "ate", tab: "today", amount: 1, recipe_id: 43, recipes: { name: "알밤 카레", image_url: DEMO_IMG[43] }, seats: me },
    { id: 2, at: at(0, 18, 40), type: "tonight_decided", tab: "today", amount: null, recipe_id: 23, recipes: { name: "팥스프", image_url: DEMO_IMG[23] }, seats: you },
    { id: 3, at: at(1, 20, 5), type: "rated_like", tab: "weekend", amount: null, recipe_id: 43, recipes: { name: "알밤 카레", image_url: DEMO_IMG[43] }, seats: me },
    { id: 4, at: at(3, 15, 30), type: "prep_done", tab: "weekend", amount: 4, recipe_id: 43, recipes: { name: "알밤 카레", image_url: DEMO_IMG[43] }, seats: you },
    { id: 5, at: at(3, 11, 0), type: "shopping_done", tab: "weekend", amount: null, recipe_id: null, recipes: null, seats: me },
  ];
}

async function Body({ filter, demo }: { filter: Filter; demo: boolean }) {
  const { user } = await getMyHousehold();
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("id, at, type, tab, amount, recipe_id, recipes(name, image_url), seats(name, user_id, left_at)")
    .order("at", { ascending: false })
    .limit(LIMIT);
  const all = demo ? demoEvents() : ((data ?? []) as unknown as Ev[]);

  // 최근 2주 요약 (거르기와 상관없이 우리 집 전체)
  const since = twoWeeksAgo();
  const recent = all.filter((e) => new Date(e.at).getTime() >= since);
  const todayN = recent.filter((e) => e.type === "tonight_decided").length;
  const prepN = recent.filter((e) => e.type === "prep_done").length;
  const eatN = recent.filter((e) => e.type === "ate" && e.tab === "today").reduce((s, e) => s + (e.amount ?? 0), 0);
  const homeN = todayN + eatN; // 집에서 해 먹은 저녁 (정한 저녁 + 꺼내 먹은 저녁)

  const list = all.filter((e) => filter === "all" || e.tab === filter);
  const who = (e: Ev) => {
    if (!e.seats) return null;
    if (e.seats.user_id === user.id || e.seats.user_id === "me") return "나";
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
  // 가까운 날은 "오늘" · "어제"를 앞에 (12-17)
  const { todayKey, yestKey } = nearDays();
  const dayName = (d: { label: string; rows: Ev[] }) => {
    const k = kst(d.rows[0].at).day;
    return k === todayKey ? `오늘 · ${d.label}` : k === yestKey ? `어제 · ${d.label}` : d.label;
  };

  return (
    <>
      {/* [12-17] 위쪽 : 최근 2주 집밥 요약(22px, 한 줄) + 숫자 세 칸(박스 없이 세로 구분선) + 거르기 알약. 머리말 제목 없음 */}
      <div className="px-2 pt-1">
        <p className="text-xs text-gray-600">최근 2주 동안 우리 집은</p>
        <p className="mt-1 text-[22px] font-bold leading-[1.35] tracking-[-0.02em]">
          {homeN > 0 ? (
            <>저녁 {homeN}번 해 먹었어요</>
          ) : (
            "첫 저녁을 기다리고 있어요"
          )}
        </p>
        <div className="mt-5 grid grid-cols-3 divide-x divide-gray-200">
          {[
            [todayN, "저녁 정함"],
            [prepN, "밀프렙 만듦"],
            [eatN, "꺼내 먹음"],
          ].map(([n, k]) => (
            <div key={k} className="px-4 first:pl-0">
              <p className="text-[22px] font-bold leading-none">{n}</p>
              <p className="mt-1.5 text-xs text-gray-600">{k}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-1.5">
          {(
            [
              ["all", "전체"],
              ["today", "오늘 저녁"],
              ["weekend", "주말 밀프렙"],
            ] as const
          ).map(([k, l]) => (
            <Link
              key={k}
              href={(k === "all" ? "/records" : `/records?f=${k}`) + (demo ? (k === "all" ? "?demo=1" : "&demo=1") : "")}
              replace
              scroll={false}
              className={"press rounded-full px-3.5 py-2 text-xs font-semibold " + (filter === k ? "bg-primary text-white" : "bg-white text-gray-600")}
            >
              {l}
            </Link>
          ))}
        </div>
      </div>

      {days.length === 0 ? (
        // 빈 화면 : 공통 Empty (design.md 5장 17번, 12-19 검수. 예전 : 글자만 + 캡슐 [홈으로])
        <div className="mt-5">
          <Empty
            icon={<Utensils size={40} strokeWidth={1.75} />}
            title="아직 기록이 없어요"
            desc={"메뉴를 정하고, 장보고, 만들고,\n꺼내 먹으면 여기에 쌓여요"} /* 12-19 작성자 : "꺼내 먹으면" 앞에서 줄바꿈 */
            action={<LinkBtn href="/home" size="md" fit>오늘 저녁 고르러 가기</LinkBtn>} /* 12-19 작성자 : 프라이머리 색 · 중간 크기, 글자 폭에 맞춰 가운데 */
          />
        </div>
      ) : (
        /* [12-17] 목록 : 날짜 묶음마다 위 구분선 + 날짜 제목(15px SemiBold) → 기록마다 흰 카드 한 장(작성자 : 레시피는 박스로). 왼쪽 회색 네모 칸 아이콘 + 메뉴 이름 + "시각 · 한 일 · 누가" + 오른쪽 › (레시피가 있으면 누름) */
        days.map((d) => (
          <section key={d.label} className="mx-2 mt-6 border-t border-gray-200 pt-6">
            <p className="mb-2.5 text-[15px] font-semibold">{dayName(d)}</p>
            <div className="space-y-2">
              {d.rows.map((e) => {
                const { label, Icon } = describe(e);
                const by = who(e);
                const inner = (
                  <>
                    {/* 12-19 작성자 : 레시피 기록은 아이콘 대신 레시피 썸네일 (한 일은 아래 글자로). 사진이 없거나 장보기처럼 레시피가 없으면 아이콘 */}
                    {e.recipes?.image_url ? (
                      <Thumb src={e.recipes.image_url} name="" size="h-12 w-12" />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-gray-100 text-gray-900" aria-hidden>
                        <Icon size={22} strokeWidth={1.75} />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{e.recipes?.name ?? (e.type === "shopping_done" ? "이번 주말 장보기" : "주말 밀프렙")}</p>
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {kst(e.at).time} · {label}
                        {by && <span className="text-gray-600"> · {by}</span>}
                      </p>
                    </div>
                    {e.recipe_id && <ChevronRight size={18} className="shrink-0 text-gray-500" aria-hidden />}
                  </>
                );
                const cls = "flex items-center gap-3.5 rounded-card bg-white p-3";
                return e.recipe_id ? (
                  <Link key={e.id} href={`/recipes/${e.recipe_id}`} className={"press " + cls}>{inner}</Link>
                ) : (
                  <div key={e.id} className={cls}>{inner}</div>
                );
              })}
            </div>
          </section>
        ))
      )}
      {all.length === LIMIT && <p className="py-4 text-center text-xs text-gray-500">최근 {LIMIT}개까지 보여요</p>}
    </>
  );
}
