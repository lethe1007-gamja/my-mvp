// 홈 : [오늘 저녁 | 주말 밀프렙] 탭 (와이어프레임 home). 처음엔 늘 오늘 저녁 (C3)
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { pendingReviewRound } from "@/utils/review";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { candidates } from "@/utils/recommend";
import { kstToday, kstWeekStart } from "@/utils/kst";
import { loadHomeData, type HomeAsk, type HomeData } from "@/utils/homeData";
import { avatarLabel, josa, partnerName } from "@/utils/profile";
import { Avatar, BottomNav, Card, LinkBtn, Screen } from "@/components/ui";
import CandidateList, { type Asked, type Decided } from "./CandidateList";
import FrozenCards, { type FrozenItem } from "./FrozenCards";
import GuestBanner from "./GuestBanner";
import FlashToast from "./FlashToast";
import TabBar from "./TabBar";
import Bell from "@/components/Bell";
import LoadingList from "@/components/Loading";
import { CalendarCheck, CalendarDays, ChevronRight, MessageCircle } from "lucide-react";

type Tab = "today" | "weekend";
type Supa = Awaited<ReturnType<typeof createClient>>;
type Seats = Awaited<ReturnType<typeof getViewer>>["seats"];

export default function Page({ searchParams }: PageProps<"/home">) {
  return (
    <Screen>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {/* [시안 12-17] 바 없는 헤더 : 회색 바탕 위에 흰 알약·동그라미 버튼만 띄움 (참고 : stoic 앱 캡처). 스크롤 영역 안이라 내용과 같이 올라감 (고정 아님). 버튼 가운데가 위에서 31px = 다른 화면 머리말 글자와 같은 높이 (12-17) */}
        <div className="-mt-[7px] flex items-center justify-between pb-4">
          {/* [12-17 작성자] 왼쪽 : 흰 알약 [두 사람 동그라미 겹침 + 우리 집] + 초대하기 › / 오른쪽 끝 : 알림 종(흰 원 없음) */}
          <div className="flex items-center gap-2">
            <Suspense fallback={<HomePill />}>
              <HomePillWithAvatars />
            </Suspense>
            <Suspense>
              <InviteMark />
            </Suspense>
          </div>
          <Suspense>
            <Bell />
          </Suspense>
        </div>
        <Suspense fallback={<LoadingList />}>
          {searchParams.then((sp) => (
            <Main tab={sp.tab === "weekend" ? "weekend" : "today"} debug={sp.debug === "1"} legacy={sp.legacy === "1"} />
          ))}
        </Suspense>
      </div>
      <BottomNav />
      <FlashToast />
    </Screen>
  );
}

// 헤더 "우리 집" 옆 초대 표시 : 상대가 아직 없을 때만 회색 알약 (2026-12-16 작성자 결정, 시안 1)
// 예전엔 탭 아래 회색 띠 "혼자 쓰는 중이에요 · 상대 초대하기"였는데 메뉴 목록을 밀어내서 헤더로 옮김
async function InviteMark() {
  const { guest, seats, mySlot } = await getViewer();
  if (guest || seats.some((s) => s.slot !== mySlot && s.user_id)) return null;
  return (
    <Link href="/invite" className="press flex items-center py-1 text-xs text-gray-600">
      초대하기<ChevronRight size={14} aria-hidden />
    </Link>
  );
}

// 왼쪽 위 "우리 집" 알약 : 두 사람 동그라미(겹침) + 글자. 상대가 아직 안 들어왔으면 빈 동그라미. 누르면 프로필 (12-17 작성자 : 집 아이콘 자리에 넣음)
async function HomePillWithAvatars() {
  const { seats, mySlot } = await getViewer();
  const me = seats.find((s) => s.slot === mySlot);
  const you = seats.find((s) => s.slot !== mySlot);
  return (
    <HomePill>
      {/* 내 동그라미가 위, 흰 테두리 없이 그림이 원에 꽉 참(12-17 작성자), 오른쪽으로 옅은 그림자(겹친 상대 동그라미 위에 떠 보이게) */}
      <Avatar id={me?.avatar} label={avatarLabel(me?.avatar)} size="relative z-10 h-[38px] w-[38px] shadow-[2px_0_4px_rgba(0,0,0,0.14)]" />
      <Avatar id={you?.avatar} label={avatarLabel(you?.avatar)} size="h-[38px] w-[38px] border-2 border-white" empty={!you?.user_id} />
    </HomePill>
  );
}

// 알약 높이 44px 그대로, 왼쪽·위아래 여백 3px로 줄여 동그라미 38px (12-17 작성자). 불러오는 동안엔 동그라미 자리만 회색으로
function HomePill({ children }: { children?: ReactNode }) {
  return (
    <Link href="/profile" className="press flex h-11 items-center gap-2 rounded-full bg-white pl-[3px] pr-4 text-[15px] font-bold shadow-float">
      <span className="flex -space-x-2">
        {children ?? (
          <>
            <span className="relative z-10 h-[38px] w-[38px] rounded-full bg-gray-50 shadow-[2px_0_4px_rgba(0,0,0,0.14)]" />
            <span className="h-[38px] w-[38px] rounded-full border-2 border-white bg-gray-50" />
          </>
        )}
      </span>
      우리 집
    </Link>
  );
}

// 탭 버튼은 바로 그리고, 아래 내용만 DB에서 오는 대로 채움. 탭을 바꾸면 key가 바뀌어서 바로 자리 표시가 보임
function Main({ tab, debug, legacy }: { tab: Tab; debug: boolean; legacy: boolean }) {
  return (
    <>
      <TabBar tab={tab} />
      <Suspense key={tab} fallback={<LoadingList />}>
        <Body tab={tab} debug={debug} legacy={legacy} />
      </Suspense>
    </>
  );
}

// legacy : /home?legacy=1 이면 DB 함수 없이 예전 방식(여러 번 조회)으로 읽음 (두 방식 결과 비교용)
async function Body({ tab, debug, legacy }: { tab: Tab; debug: boolean; legacy: boolean }) {
  // 로그인 확인과 동시에 홈 자료를 받기 시작 (비회원이면 안 씀)
  const homeP = legacy ? Promise.resolve(null) : loadHomeData(tab);
  const { guest, seats, mySlot } = await getViewer();
  // me : 멘트 "내가 좋아했던"용 내 자리. debug : 개발 중 점수 보기 (/home?debug=1, S11)
  const tabProps = { guest, seats, partner: partnerName(seats, mySlot), me: seats.find((s) => s.slot === mySlot)?.id ?? null, debug, homeP };
  return (
    <>
      {guest && <GuestBanner />}
      {!guest && (
        <Suspense>
          <ReviewCard />
        </Suspense>
      )}
      <Suspense fallback={<LoadingList />}>
        {tab === "weekend" ? <WeekendTab {...tabProps} /> : <TodayTab {...tabProps} />}
      </Suspense>
    </>
  );
}

// S26 : 지난 주말 평가 카드 (평가하거나 건너뛰면 사라짐, 2026-12-10 자동 이동 → 카드로 바꿈)
async function ReviewCard() {
  const supabase = await createClient();
  const round = await pendingReviewRound(supabase);
  if (!round) return null;
  return (
    <Card>
      <p className="text-sm font-semibold">지난 주말 메뉴 어땠어요?</p>
      <p className="text-xs text-gray-600">{round.items.map((i) => i.recipes?.name ?? "메뉴").join(" · ")}</p>
      <div className="mt-2">
        <LinkBtn href="/review">평가하기</LinkBtn>
      </div>
    </Card>
  );
}

// ---------- 오늘 저녁 (S19·S20·S21) ----------
type TabProps = { guest: boolean; seats: Seats; partner: string; me: string | null; debug: boolean; homeP: Promise<HomeData | null> };
async function TodayTab({ guest, seats, partner, me, debug, homeP }: TabProps) {
  const supabase = await createClient();
  // 비회원(S3) : 후보 목록만
  if (guest)
    return (
      <>
        <WeekendHint names={[]} asking={false} partner={partner} />
        <CandidateList guest tab="today" list={await candidates(supabase, seats, "today", true, me)} asked={null} decided={[]} debug={debug} />
      </>
    );

  const today = kstToday();
  const home = await homeP;
  let frozen: FrozenItem[];
  let list: Awaited<ReturnType<typeof candidates>>;
  let asked: Asked | null;
  let decided: Decided[];
  let weekHint: { names: string[]; asking: boolean } | null;
  if (home) {
    // 한 번에 받은 자료로 만듦 (DB 함수 home_data)
    frozen = buildFrozen(home.frozen, home.ate, kstWeekStart());
    list = await candidates(supabase, seats, "today", false, me, home);
    asked = askFromHome(home.open_ask);
    decided = picksToDecided(home.picks);
    weekHint =
      frozen.length > 0
        ? null
        : {
            names: buildRound(home.week_round?.prep_items ?? [], home.ate).filter((d) => !d.done).map((d) => d.name),
            asking: Boolean(home.weekend_ask && !home.weekend_ask.answered_at),
          };
  } else {
    // 예전 방식 : 여러 번 조회 (home_data가 없거나 실패했을 때)
    const frozenP = frozenItems(supabase);
    const [f, l, a, { data: picks }, wh] = await Promise.all([
      frozenP,
      candidates(supabase, seats, "today", false, me),
      openAsk(supabase, "today").then(({ data }) => askCard(supabase, data)),
      supabase
        .from("tonight_picks")
        .select("id, recipe_id, created_at, recipes(name, minutes, servings, cookware, cookware_count, freezable, image_url)")
        .eq("day", today)
        .is("removed_at", null)
        .order("created_at"),
      // 얼려 둔 게 없을 때만 필요한 이번 주말 상태 (얼린 것 조회와 동시에 시작)
      frozenP.then(async (fz) => {
        if (fz.length > 0) return null;
        const [round, { data: weekAsk }] = await Promise.all([weekRound(supabase), openAsk(supabase, "weekend")]);
        return { names: round.filter((d) => !d.done).map((d) => d.name), asking: Boolean(weekAsk && !weekAsk.answered_at) };
      }),
    ]);
    frozen = f;
    list = l;
    asked = a;
    decided = picksToDecided((picks ?? []) as unknown as HomeData["picks"]);
    weekHint = wh;
  }

  // 오늘 저녁 탭의 주말 띠 (12-18 작성자) : 주말 메뉴를 정했거나 물어보는 중이면 안 보임 — 주말 일은 주말 밀프렙 탭에서.
  // 오늘 저녁 탭에는 만들어 얼려 둔 뒤에만(FrozenCards) "꺼내 먹기"로 나옴. 아무것도 없을 때 "주말에 넉넉히 만들어 둘까요?" 권유만 남기고, 오늘 저녁 메뉴를 정했으면 그것도 숨김
  const invite = weekHint && weekHint.names.length === 0 && !weekHint.asking;
  const hint = invite && decided.length === 0 ? <WeekendHint names={[]} asking={false} partner={partner} /> : null;
  return (
    <>
      {frozen.length > 0 ? <FrozenCards items={frozen} /> : hint}
      <CandidateList
        debug={debug}
        tab="today"
        list={list}
        asked={asked}
        partner={partner}
        decided={decided}
        dateLabel={dayLabel(today)}
        hasFrozen={frozen.some((f) => f.stored - f.eaten > 0)}
      />
    </>
  );
}

// "2026-12-10" → "12/10(목)"
function dayLabel(day: string | null) {
  if (!day) return "";
  const d = new Date(`${day}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}(${"일월화수목금토"[d.getUTCDay()]})`;
}

// 주말 안내 (얼려 둔 메뉴가 없을 때 오늘 저녁 탭 위) : 흰 두 줄 띠 (2026-12-16 작성자 결정, A2안)
// 큰 버튼 카드가 메뉴 목록을 밀어내서 줄임. 세 상태 모두 같은 자리·같은 모양, 누르면 주말 밀프렙 탭
function WeekendHint({ names, asking, partner }: { names: string[]; asking: boolean; partner: string }) {
  const chosen = names.length > 0;
  const title = chosen ? `이번 주말 ${names.join(" · ")} 만들어요` : asking ? `${josa(partner, "이", "가")} 주말 메뉴를 고르는 중이에요` : "주말에 넉넉히 만들어 둘까요?";
  const sub = chosen ? "장보기·완료는 주말 밀프렙에서" : asking ? "같이 골라 보세요" : "한 번 만들어 2~3번 꺼내 먹어요" /* 12-19 : 주말 레시피가 2~3번 분량 */;
  const Icon = chosen ? CalendarCheck : asking ? MessageCircle : CalendarDays;
  return (
    <Link href="/home?tab=weekend" className="press flex w-full items-center gap-3 rounded-card bg-white px-4 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
        <Icon size={18} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{title}</span>
        <span className="block text-[13px] text-gray-500">{sub}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-gray-500" aria-hidden />
    </Link>
  );
}

// S18·S19 : 얼려 둔 주말 메뉴 (남은 게 있는 모든 회차, B2). 먹은 번 수 = 기록장 "꺼내 먹음" 합계
// 다 먹은 메뉴는 이번 주(월요일 새벽 4시~) 안에 마지막으로 먹었으면 "다 먹었어요 ✓"로 남김
async function frozenItems(supabase: Supa): Promise<FrozenItem[]> {
  const [{ data: items }, { data: ate }] = await Promise.all([
    supabase.from("prep_items").select("id, recipe_id, stored_count, done_at, recipes(name)").not("done_at", "is", null).order("done_at"),
    supabase.from("events").select("prep_item_id, amount, at").eq("type", "ate").not("prep_item_id", "is", null),
  ]);
  return buildFrozen((items ?? []) as unknown as HomeData["frozen"], (ate ?? []) as unknown as HomeData["ate"], kstWeekStart());
}

// 얼려 둔 메뉴 만들기 (두 방식이 같이 씀)
function buildFrozen(items: HomeData["frozen"], ate: HomeData["ate"], weekStart: string): FrozenItem[] {
  const weekFrom = weekStart ? new Date(`${weekStart}T04:00:00+09:00`).getTime() : 0;
  const eaten = new Map<string, { n: number; last: number }>();
  for (const e of ate) {
    const k = e.prep_item_id;
    const cur = eaten.get(k) ?? { n: 0, last: 0 };
    eaten.set(k, { n: cur.n + (e.amount ?? 0), last: Math.max(cur.last, new Date(e.at).getTime()) });
  }
  return items
    .map((i) => {
      const e = eaten.get(i.id) ?? { n: 0, last: 0 };
      return { id: i.id, recipeId: i.recipe_id, name: i.recipes?.name ?? "메뉴", stored: i.stored_count ?? 0, eaten: e.n, last: e.last };
    })
    .filter((i) => i.stored - i.eaten > 0 || (i.stored > 0 && i.last >= weekFrom))
    .map((i) => ({ id: i.id, recipeId: i.recipeId, name: i.name, stored: i.stored, eaten: i.eaten }));
}

// ---------- 주말 밀프렙 (S10·S13·S15·S18) ----------
async function WeekendTab({ guest, seats, partner, me, debug, homeP }: TabProps) {
  const supabase = await createClient();
  if (guest) return <CandidateList guest tab="weekend" list={await candidates(supabase, seats, "weekend", true, me)} asked={null} decided={[]} debug={debug} />;
  const home = await homeP;
  const [list, asked, decided] = home
    ? [await candidates(supabase, seats, "weekend", false, me, home), askFromHome(home.open_ask), buildRound(home.week_round?.prep_items ?? [], home.ate)]
    : await Promise.all([
        candidates(supabase, seats, "weekend", false, me),
        openAsk(supabase, "weekend").then(({ data }) => askCard(supabase, data)),
        weekRound(supabase),
      ]);
  return <CandidateList tab="weekend" list={list} asked={asked} decided={decided} partner={partner} debug={debug} />;
}

// 이번 주 결정 메뉴 (B2 : 회차는 정한 주에 속함) + 메뉴별 꺼내 먹은 번 수
async function weekRound(supabase: Supa): Promise<Decided[]> {
  const weekStart = kstWeekStart();
  const { data: round } = await supabase
    .from("prep_rounds")
    .select("prep_items(id, recipe_id, stored_count, done_at, created_at, recipes(name, minutes, servings, cookware, cookware_count, freezable, image_url))")
    .eq("week_start", weekStart)
    .maybeSingle();
  const items = (round?.prep_items ?? []) as unknown as RoundItem[];
  let ate: HomeData["ate"] = [];
  if (items.length) {
    const { data } = await supabase.from("events").select("prep_item_id, amount, at").eq("type", "ate").in("prep_item_id", items.map((i) => i.id));
    ate = (data ?? []) as unknown as HomeData["ate"];
  }
  return buildRound(items, ate);
}

type RoundItem = NonNullable<HomeData["week_round"]>["prep_items"][number];

// 이번 주 결정 메뉴 + 메뉴별 꺼내 먹은 번 수 만들기 (두 방식이 같이 씀)
function buildRound(rawItems: RoundItem[], ate: HomeData["ate"]): Decided[] {
  const items = [...rawItems].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const ids = new Set(items.map((i) => i.id));
  const eaten = new Map<string, number>();
  for (const e of ate) if (ids.has(e.prep_item_id)) eaten.set(e.prep_item_id, (eaten.get(e.prep_item_id) ?? 0) + (e.amount ?? 0));
  return items.map((i) => ({
    itemId: i.id,
    id: i.recipe_id,
    name: i.recipes?.name ?? "메뉴",
    minutes: i.recipes?.minutes ?? null,
    servings: i.recipes?.servings ?? null,
    cookware: i.recipes?.cookware ?? null,
    cookware_count: i.recipes?.cookware_count ?? null,
    freezable: i.recipes?.freezable ?? false,
    image_url: i.recipes?.image_url ?? null,
    stored: i.stored_count,
    eaten: eaten.get(i.id) ?? 0,
    done: Boolean(i.done_at),
  }));
}

// 오늘 정한 메뉴 만들기
function picksToDecided(picks: HomeData["picks"]): Decided[] {
  return picks.map((p) => ({
    itemId: p.id,
    id: p.recipe_id,
    name: p.recipes?.name ?? "메뉴",
    minutes: p.recipes?.minutes ?? null,
    servings: p.recipes?.servings ?? null,
    cookware: p.recipes?.cookware ?? null,
    cookware_count: p.recipes?.cookware_count ?? null,
    freezable: p.recipes?.freezable ?? false,
    image_url: p.recipes?.image_url ?? null,
    stored: null,
    eaten: 0,
    done: false,
  }));
}

// 물어보기 카드 (home_data가 이름까지 같이 줌)
function askFromHome(open: HomeAsk | null): Asked | null {
  if (!open) return null;
  return {
    token: open.token,
    items: open.recipe_ids.map((id) => {
      const r = open.names.find((x) => x.id === id);
      return { id, name: r?.name ?? "메뉴", image_url: r?.image_url ?? null };
    }),
    likedIds: open.answer_liked ?? [],
    answer: open.answered_at ? { allBad: open.answer_all_bad } : null,
  };
}

// ---------- 물어보기 ----------
type OpenAsk = { token: string; recipe_ids: number[]; answer_liked: number[] | null; answer_all_bad: boolean; answered_at: string | null } | null;

// 그 탭의 열린 물어보기 (B3 : 탭마다 1건)
function openAsk(supabase: Supa, tab: Tab) {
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
  const { data: rs } = await supabase.from("recipes").select("id, name, image_url").in("id", open.recipe_ids);
  return {
    token: open.token,
    items: open.recipe_ids.map((id) => {
      const r = rs?.find((x) => x.id === id);
      return { id, name: r?.name ?? "메뉴", image_url: r?.image_url ?? null };
    }),
    likedIds: open.answer_liked ?? [],
    answer: open.answered_at ? { allBad: open.answer_all_bad } : null,
  };
}

// [시안 12-17] "우리 집" 앞 작은 집 아이콘 : 속 채운 집 + 흰 창문 4칸 (검정 → 흰색, 12-17). 작성자가 준 이미지 스타일
// 색 : 오렌지 #D9480F가 너무 세서 작성자가 준 불꽃 이미지 색으로 (위 #D6634A → 아래 #E29A5E 세로 그라데이션, 12-17) → 12-17 프라이머리 바꾸며 #EB4136 → #F2A346
// 크기 22px, 창문 2.6px (20px·2.2px에서 창문이 너무 작아 키움, 12-17)
