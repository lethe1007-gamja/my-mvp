// S11·S12 : 추천 점수와 멘트 (docs/04_prd.md 큐레이션 규칙 ② 점수표·추천 멘트, decisions C1·D7). 저장하지 않고 그때그때 계산
// 점수표 [가정 : 숫자는 테스트하며 조정]
//   입맛 : 둘 다 좋아요 +5, 한 명만 +3, 별로예요 −3 (좋아하는 메뉴 종류 + 지난 평가)
//   날씨 +3 (오늘 저녁만, 2026-12-10 작성자 결정) : 비·눈·추운 날(5도 이하) → 따뜻한 국물, 27도 이상 → 차가운 메뉴
//   절기 당일 +3 (주말 탭은 그 주에 절기가 있으면), 제철 재료 +2, 남은 재료 잇기 +2 (오늘 저녁 : 이번 주말 메뉴와 주재료가 겹침)
//   인기 1~10위 +1 (테스트 초반, 최근 7일 스크랩 5번 이상), 월요일 20분 이하 +1 (금요일은 기준이 없어 뺌, 2026-12-10)
//   오늘 저녁만 : 30분 넘음 −3, 냄비·팬 2개 이상 −2 (12-19)
//   안 고름 −1 (최근 2주 물어보기에서 상대가 안 고름 [가정 : 기간]), 어제와 겹침 −2 (어제 정한 오늘 저녁과 조리 방식·주재료가 같음)
// 냉동실 먼저 : 꺼내 먹기 카드가 목록과 따로 있어서 점수 대신 카드 순서(오래 담아 둔 것 먼저)로 지킴
import type { SupabaseClient } from "@supabase/supabase-js";
import { kstToday, mondayOf } from "./kst";
import type { HomeData } from "./homeData";
import type { RecipeRow, SeatTaste } from "./recommend";
import { eveningWeather, type Weather } from "./weather";
import { SPECIAL_DAYS, type SpecialDay } from "./specialDays";
import { callName, josa } from "./profile";

type Rated = Map<number, { like: Set<string>; dislike: Set<string> }>;
export type Scored = {
  row: RecipeRow;
  score: number;
  reasons: string[];
  ment: string | null;
};

// 멘트가 될 수 있는 이유 (앞일수록 먼저, PRD "이유가 여러 개면 하나만" [가정])
type Why =
  | { k: "special"; day: SpecialDay }
  | { k: "weather"; w: Weather }
  | { k: "both" }
  | { k: "one"; who: string }
  | { k: "leftover"; ing: string }
  | { k: "popular" }
  | { k: "monday"; minutes: number }
  | { k: "season"; ing: string; month: number }
  | { k: "base"; tab: "weekend" | "today"; times: number | null };
const ORDER: Why["k"][] = [
  "special",
  "weather",
  "both",
  "one",
  "leftover",
  "popular",
  "monday",
  "season",
  "base",
];

const WEATHER_MENT: Record<Weather, string[]> = {
  rain: [
    "비가 오면 생각나는",
    "빗소리 들으며 후루룩 먹는",
    "비 오는 저녁 뜨끈하게 먹는",
  ],
  snow: ["눈 오는 날 김이 모락모락 나는", "창밖에 눈 올 때 딱 좋은"],
  hot: [
    "더위를 한 번에 식혀 줄",
    "오늘 같은 날 시원하게 먹는",
    "땀 식히며 후루룩 먹는",
  ],
  cold: ["찬 바람 부는 날 몸을 녹여 줄", "추운 날 뜨끈하게 먹는"],
};
const WEATHER_LABEL: Record<Weather, string> = {
  rain: "비",
  snow: "눈",
  hot: "27도 이상",
  cold: "추운 날",
};

function ments(w: Why, who: (id: string) => string): string[] {
  switch (w.k) {
    case "special":
      return [w.day.ment];
    case "weather":
      return WEATHER_MENT[w.w];
    case "both":
      return ["둘 다 좋아했던", "두 사람 입맛에 꼭 맞는"];
    case "one":
      return [`${who(w.who)} 좋아했던`];
    case "leftover":
      return [
        `주말에 남은 ${ro(w.ing)} 만드는`,
        `장 본 ${josa(w.ing, "을", "를")} 알뜰하게 쓰는`,
      ];
    case "popular":
      return ["요즘 다른 집에서 많이 스크랩한", "이번 주 인기 많은"];
    case "monday":
      return [`월요일엔 가볍게, ${w.minutes}분이면 되는`];
    case "season":
      return [
        `지금 제일 맛있는 ${ro(w.ing)} 만든`,
        `${w.month}월이라 더 맛있는`,
      ];
    case "base":
      // 기본 멘트 : 다른 이유가 없을 때 (2026-12-10 작성자 결정으로 넣음). N번 = recipes.servings (1번 = 두 사람이 한 번 먹는 양)
      if (w.tab === "today") return ["오늘 저녁으로 딱 좋은"];
      return [
        ...(w.times && w.times >= 2 ? [`한 번 만들면 ${w.times}번 먹는`] : []),
        "평일 저녁 걱정을 덜어 줄",
      ];
  }
}

// 으로/로 : 받침이 없거나 ㄹ 받침이면 "로"
function ro(word: string) {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  const fin = c >= 0 && c < 11172 ? c % 28 : 0;
  return word + (fin === 0 || fin === 8 ? "로" : "으로");
}

// 문자열 → 숫자 (같은 날·같은 우리 집이면 늘 같은 값. 섞기와 멘트 돌리기에 씀)
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

// 점수에 쓸 바깥 자료 (날씨·인기·제철·물어보기·어제·이번 주). 후보 거르기와 동시에 읽으려고 따로 뺌 (2026-12-14)
type ScoreDataShape = {
  today: string;
  weekStart: string;
  month: number;
  weather: Awaited<ReturnType<typeof eveningWeather>>;
  popular: unknown;
  seasonal: unknown;
  asks: unknown;
  yesterday: unknown;
  weekPrep: unknown;
};

export async function loadScoreData(supabase: SupabaseClient, kind: "weekend" | "today", guest: boolean, pre: HomeData | null = null): Promise<ScoreDataShape> {
  const today = kstToday();
  const weekStart = mondayOf(today);
  const month = Number(today.slice(5, 7));
  const none = Promise.resolve({ data: null });
  const since14 = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();

  // pre : DB 함수 home_data가 한 번에 준 자료. 날씨만 따로(바깥 서비스) 받음
  if (pre) {
    const weather = kind === "today" ? await eveningWeather(today) : null;
    return {
      today, weekStart, month, weather,
      popular: pre.popular as unknown,
      seasonal: pre.seasonal as unknown,
      asks: guest ? null : (pre.asks_answered as unknown),
      yesterday: guest || kind !== "today" ? null : (pre.yesterday as unknown),
      weekPrep: guest || kind !== "today" ? null : (pre.week_round as unknown),
    };
  }
  const [
    weather,
    { data: popular },
    { data: seasonal },
    { data: asks },
    { data: yesterday },
    { data: weekPrep },
  ] = await Promise.all([
    kind === "today" ? eveningWeather(today) : Promise.resolve(null),
    supabase.rpc("popular_recipes", { p_days: 7, p_min: 5 }),
    supabase
      .from("seasonal")
      .select("ingredient_id, display_name")
      .eq("featured", true)
      .eq("month", month),
    guest
      ? none
      : supabase
          .from("asks")
          .select("recipe_ids, answer_liked, answer_all_bad")
          .eq("tab", kind)
          .not("answered_at", "is", null)
          .gte("created_at", since14),
    guest || kind !== "today"
      ? none
      : supabase
          .from("tonight_picks")
          .select("recipes(cook_method, main_ingredients)")
          .eq("day", addDays(today, -1))
          .is("removed_at", null),
    guest || kind !== "today"
      ? none
      : supabase
          .from("prep_rounds")
          .select("prep_items(recipes(main_ingredients))")
          .eq("week_start", weekStart)
          .maybeSingle(),
  ]);
  return { today, weekStart, month, weather, popular, seasonal, asks, yesterday, weekPrep };
}
export type ScoreData = ScoreDataShape;

export async function scoreAndMent(
  {
    rows,
    rated,
    seats,
    kind,
    me,
    data,
  }: {
    rows: RecipeRow[];
    rated: Rated;
    seats: SeatTaste[];
    kind: "weekend" | "today";
    me: string | null;
    data: ScoreData;
  },
): Promise<Scored[]> {
  const { today, weekStart, month, weather, popular, seasonal, asks, yesterday, weekPrep } = data;
  const key = kind === "today" ? today : weekStart; // 섞는 기준 : 오늘 저녁은 하루, 주말은 한 주

  // 절기 : 오늘 저녁은 오늘, 주말은 이번 주(월~일) 안
  const special =
    SPECIAL_DAYS.find((d) =>
      kind === "today"
        ? d.day === today
        : d.day >= weekStart && d.day <= addDays(weekStart, 6),
    ) ?? null;
  const popularIds = new Set(
    ((popular ?? []) as { recipe_id: number }[]).map((p) =>
      Number(p.recipe_id),
    ),
  );
  const seasonName = new Map(
    ((seasonal ?? []) as { ingredient_id: number; display_name: string }[]).map(
      (s) => [s.ingredient_id, s.display_name],
    ),
  );
  const notChosen = new Set<number>();
  for (const a of (asks ?? []) as {
    recipe_ids: number[];
    answer_liked: number[] | null;
    answer_all_bad: boolean;
  }[])
    for (const id of a.recipe_ids)
      if (
        a.answer_all_bad ||
        !(a.answer_liked ?? []).map(Number).includes(Number(id))
      )
        notChosen.add(Number(id));
  type Mini = { cook_method: string | null; main_ingredients: string[] | null };
  const yRecipes = (
    (yesterday ?? []) as unknown as { recipes: Mini | null }[]
  ).flatMap((y) => (y.recipes ? [y.recipes] : []));
  const prepMains = new Set(
    (
      ((weekPrep as { prep_items?: { recipes: Mini | null }[] } | null)
        ?.prep_items ?? []) as { recipes: Mini | null }[]
    ).flatMap((p) => p.recipes?.main_ingredients ?? []),
  );
  const isMonday = new Date(`${today}T00:00:00Z`).getUTCDay() === 1;

  const scored = rows.map((r) => {
    let score = 0;
    const reasons: string[] = [];
    const whys: Why[] = [];
    const add = (n: number, label: string, why?: Why) => {
      score += n;
      reasons.push(`${label} ${n > 0 ? "+" : ""}${n}`);
      if (why) whys.push(why);
    };
    const ings = r.recipe_ingredients.flatMap((ri) =>
      ri.ingredients ? [ri.ingredients] : [],
    );
    const mains = r.main_ingredients ?? [];

    // 입맛 : 좋아하는 메뉴 종류 + 지난 평가 (각각 둘 다 +5, 한 명 +3)
    const kindLikers =
      r.menu_kind === null
        ? []
        : seats.filter((s) =>
            (s.liked_kinds ?? []).includes(r.menu_kind as number),
          );
    if (kindLikers.length >= 2) add(5, "둘 다 좋아하는 종류", { k: "both" });
    else if (kindLikers.length === 1)
      add(
        3,
        "한 명 좋아하는 종류",
        kindLikers[0].id ? { k: "one", who: kindLikers[0].id } : undefined,
      );
    const rt = rated.get(r.id);
    if (rt && rt.dislike.size > 0) add(-3, "별로예요");
    else if (rt && rt.like.size >= 2) add(5, "둘 다 좋아요", { k: "both" });
    else if (rt && rt.like.size === 1)
      add(3, "한 명 좋아요", { k: "one", who: [...rt.like][0] });

    if (weather) {
      const warmSoup = r.soup === true && r.temp === "따뜻한";
      if (
        (weather === "hot" && r.temp === "차가운") ||
        (weather !== "hot" && warmSoup)
      )
        add(3, `날씨(${WEATHER_LABEL[weather]})`, { k: "weather", w: weather });
    }
    if (special) {
      const hit = special.match.some(
        (m) =>
          ings.some((i) => i.name.includes(m)) ||
          mains.some((x) => x.includes(m)),
      );
      if (hit) add(3, special.name, { k: "special", day: special });
    }
    const seasonIng = ings.find((i) => seasonName.has(i.id));
    if (seasonIng)
      add(2, "제철", {
        k: "season",
        ing: seasonName.get(seasonIng.id) as string,
        month,
      });
    const left = mains.find((m) => prepMains.has(m));
    if (left) add(2, "남은 재료", { k: "leftover", ing: left });
    if (popularIds.has(r.id)) add(1, "인기", { k: "popular" });
    if (kind === "today" && isMonday && r.minutes !== null && r.minutes <= 20)
      add(1, "월요일", { k: "monday", minutes: r.minutes });
    // 오늘 저녁은 간편한 메뉴가 먼저 (30분 넘거나 냄비·팬 2개면 보이되 아래로. 12-24 화면 문구에서는 "30분"을 뺌) (12-19 작성자 결정 "점수로 뒤로 보내기")
    // −3은 날씨 +3과 맞섬 → 기준 안 국물 메뉴가 기준 밖 국물 메뉴보다 늘 위. 좋아하는 메뉴(+3·+5)는 그래도 올라올 수 있음 [가정 : 숫자는 테스트하며 조정]
    if (kind === "today") {
      if (r.minutes !== null && r.minutes > 30) add(-3, "30분 넘음");
      if (r.cookware_count !== null && r.cookware_count >= 2) add(-2, "냄비·팬 2개");
    }
    if (notChosen.has(r.id)) add(-1, "안 고름");
    if (
      yRecipes.some(
        (y) =>
          (y.cook_method && y.cook_method === r.cook_method) ||
          (y.main_ingredients ?? []).some((m) => mains.includes(m)),
      )
    )
      add(-2, "어제와 겹침");

    return {
      row: r,
      score,
      reasons,
      whys,
      tie: hash(`${key}|${seats.map((s) => s.id ?? "").join(",")}|${r.id}`),
    };
  });

  scored.sort((a, b) => b.score - a.score || a.tie - b.tie);

  // 멘트 : 맨 위 3개, 가장 앞선 이유 하나. 같은 이유는 날마다 문구를 돌리고, 한 목록 안에서 겹치지 않게
  const nameOf = (id: string) => {
    if (id === me) return "내가";
    const n = callName(seats.find((s) => s.id === id)?.name);
    return josa(n, "이", "가");
  };
  const used = new Set<string>();
  return scored.map((x, i) => {
    let ment: string | null = null;
    if (i < 3) {
      const base: Why = {
        k: "base",
        tab: kind,
        times: x.row.servings ?? null, // servings는 이미 "번" (DB 칸 설명 : 1번 = 두 사람이 함께 한 번). 12-19 : 2로 나누던 것 고침
      };
      const whys = [...x.whys, base].sort(
        (a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k),
      );
      for (const w of whys) {
        const list = ments(w, nameOf);
        const start = hash(`${key}|${w.k}`) % list.length;
        const pick = list
          .map((_, j) => list[(start + j) % list.length])
          .find((m) => !used.has(m));
        if (pick) {
          ment = pick;
          used.add(pick);
          break;
        }
      }
    }
    return { row: x.row, score: x.score, reasons: x.reasons, ment };
  });
}


// 그 주 월요일 (한 주는 월요일에 시작)
