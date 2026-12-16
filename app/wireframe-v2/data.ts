// 와이어프레임 v2 가짜 데이터. 실제 앱 화면과 같은 모양(홈 후보 카드·얼린 메뉴·물어보기·주말 결정)으로 맞춤. 메뉴 이름은 모두 예시
export type Rec = {
  id: number;
  name: string;
  minutes: number;
  servings: number | null;
  cookware: string;
  cookware_count: number;
  freezable: boolean;
  ment?: string; // 맨 위 3개 한 줄 멘트
};

export const TODAY_LIST: Rec[] = [
  { id: 1, name: "알밤 카레", minutes: 50, servings: null, cookware: "냄비", cookware_count: 2, freezable: false, ment: "지금 제일 맛있는 밤으로 만든" },
  { id: 2, name: "도토리온국수", minutes: 30, servings: null, cookware: "팬", cookware_count: 1, freezable: false, ment: "지금 제일 맛있는 굴로 만든" },
  { id: 3, name: "팥스프", minutes: 30, servings: null, cookware: "냄비", cookware_count: 1, freezable: false, ment: "지금 제일 맛있는 팥으로 만든" },
  { id: 4, name: "한라봉꽁치영양밥", minutes: 50, servings: null, cookware: "냄비", cookware_count: 1, freezable: false },
  { id: 5, name: "메밀샐러드국수", minutes: 40, servings: null, cookware: "냄비", cookware_count: 1, freezable: false },
  { id: 6, name: "차돌박이미나리덮밥", minutes: 30, servings: null, cookware: "팬", cookware_count: 1, freezable: false },
  { id: 7, name: "귀리 훈제오리 덮밥", minutes: 25, servings: null, cookware: "내열 용기", cookware_count: 1, freezable: false },
  { id: 8, name: "참나물불고기비빔밥", minutes: 30, servings: null, cookware: "팬", cookware_count: 1, freezable: false },
];

export const WEEKEND_LIST: Rec[] = [
  { id: 11, name: "된장찌개", minutes: 40, servings: 4, cookware: "냄비", cookware_count: 1, freezable: true, ment: "두 사람 다 좋아하는 메뉴예요" },
  { id: 12, name: "무 소고기국", minutes: 50, servings: 4, cookware: "냄비", cookware_count: 1, freezable: true, ment: "지금 제일 맛있는 무로 만든" },
  { id: 13, name: "닭볶음탕", minutes: 55, servings: 3, cookware: "냄비", cookware_count: 1, freezable: true, ment: "추운 날엔 국물이 있는" },
  { id: 14, name: "소고기 미역국", minutes: 45, servings: 4, cookware: "냄비", cookware_count: 1, freezable: true },
  { id: 15, name: "카레라이스", minutes: 40, servings: 4, cookware: "냄비", cookware_count: 1, freezable: true },
  { id: 16, name: "돼지고기 김치찜", minutes: 55, servings: 4, cookware: "냄비", cookware_count: 1, freezable: true },
];

export const ALL: Record<number, Rec> = Object.fromEntries([...TODAY_LIST, ...WEEKEND_LIST].map((r) => [r.id, r]));

// 카드 아래 작은 태그 (utils/recipeTags.ts와 같은 규칙)
export function tagsOf(r: Rec) {
  return [r.minutes ? `${r.minutes}분` : null, r.cookware ? `${r.cookware} ${r.cookware_count}개` : null, r.servings ? `${r.servings}번 분량` : null, r.freezable ? "냉동 ○" : null];
}

export const PARTNER = "지민";
export const DATE_LABEL = "12/14(월)";

// ---------- 홈 상태 ----------
export type Ask = null | { status: "waiting" | "answered" | "allbad"; ids: number[]; liked: number[] };
export type Frozen = { id: string; recipeId: number; name: string; stored: number; eaten: number };
export type PrepItem = { id: number; done: boolean; stored: number | null; eaten: number };
export type World = {
  guest: boolean;
  alone: boolean; // 상대가 아직 안 들어옴
  review: boolean; // 지난 주말 평가 카드
  loading: boolean;
  empty: boolean; // 후보 없음
  today: { decided: number[]; ask: Ask; frozen: Frozen[]; weekendNames: string[]; weekendAsking: boolean };
  weekend: { items: PrepItem[]; ask: Ask };
};

const base = (): World => ({
  guest: false,
  alone: false,
  review: false,
  loading: false,
  empty: false,
  today: { decided: [], ask: null, frozen: [], weekendNames: [], weekendAsking: false },
  weekend: { items: [], ask: null },
});

export type Preset = { id: string; label: string; make: () => World };

export const TODAY_PRESETS: Preset[] = [
  { id: "t-base", label: "처음 (혼자 쓰는 중)", make: () => ({ ...base(), alone: true }) },
  { id: "t-couple", label: "둘이 쓰는 중 · 후보만", make: () => base() },
  { id: "t-decided", label: "오늘 메뉴 정함 (2개)", make: () => ({ ...base(), today: { ...base().today, decided: [1, 3] } }) },
  { id: "t-full", label: "오늘 메뉴 3개 찼음", make: () => ({ ...base(), today: { ...base().today, decided: [1, 2, 3] } }) },
  { id: "t-frozen", label: "얼려 둔 메뉴 있음", make: () => ({ ...base(), today: { ...base().today, frozen: [{ id: "f1", recipeId: 11, name: "된장찌개", stored: 4, eaten: 1 }, { id: "f2", recipeId: 13, name: "닭볶음탕", stored: 3, eaten: 3 }] } }) },
  { id: "t-wk-decided", label: "주말 메뉴 정함 · 아직 안 만듦", make: () => ({ ...base(), today: { ...base().today, weekendNames: ["된장찌개", "닭볶음탕"] } }) },
  { id: "t-wk-asking", label: "상대가 주말 메뉴 고르는 중", make: () => ({ ...base(), today: { ...base().today, weekendAsking: true } }) },
  { id: "t-waiting", label: "상대에게 물어봄 · 답 기다림", make: () => ({ ...base(), today: { ...base().today, ask: { status: "waiting", ids: [1, 2, 3], liked: [] } } }) },
  { id: "t-answered", label: "상대가 답함", make: () => ({ ...base(), today: { ...base().today, ask: { status: "answered", ids: [1, 2, 3], liked: [2, 3] } } }) },
  { id: "t-allbad", label: "상대가 다 별로래요", make: () => ({ ...base(), today: { ...base().today, ask: { status: "allbad", ids: [1, 2, 3], liked: [] } } }) },
  { id: "t-review", label: "지난 주말 평가 카드", make: () => ({ ...base(), review: true }) },
  { id: "t-guest", label: "비회원", make: () => ({ ...base(), guest: true }) },
  { id: "t-empty", label: "후보 없음", make: () => ({ ...base(), empty: true }) },
  { id: "t-loading", label: "불러오는 중", make: () => ({ ...base(), loading: true }) },
];

export const WEEKEND_PRESETS: Preset[] = [
  { id: "w-base", label: "처음 · 후보만", make: () => base() },
  { id: "w-waiting", label: "상대에게 물어봄 · 답 기다림", make: () => ({ ...base(), weekend: { items: [], ask: { status: "waiting", ids: [11, 12, 13], liked: [] } } }) },
  { id: "w-answered", label: "상대가 답함", make: () => ({ ...base(), weekend: { items: [], ask: { status: "answered", ids: [11, 12, 13], liked: [12, 13] } } }) },
  { id: "w-allbad", label: "상대가 다 별로래요", make: () => ({ ...base(), weekend: { items: [], ask: { status: "allbad", ids: [11, 12, 13], liked: [] } } }) },
  { id: "w-decided1", label: "메뉴 1개 정함", make: () => ({ ...base(), weekend: { items: [{ id: 11, done: false, stored: null, eaten: 0 }], ask: null } }) },
  { id: "w-decided2", label: "메뉴 2개 정함 · 1개 완료", make: () => ({ ...base(), weekend: { items: [{ id: 11, done: true, stored: 4, eaten: 1 }, { id: 13, done: false, stored: null, eaten: 0 }], ask: null } }) },
  { id: "w-full", label: "메뉴 3개 정함 (더 못 정함)", make: () => ({ ...base(), weekend: { items: [{ id: 11, done: false, stored: null, eaten: 0 }, { id: 12, done: false, stored: null, eaten: 0 }, { id: 13, done: false, stored: null, eaten: 0 }], ask: null } }) },
  { id: "w-alldone", label: "이번 주 밀프렙 끝", make: () => ({ ...base(), weekend: { items: [{ id: 11, done: true, stored: 4, eaten: 2 }, { id: 13, done: true, stored: 3, eaten: 1 }], ask: null } }) },
  { id: "w-guest", label: "비회원", make: () => ({ ...base(), guest: true }) },
  { id: "w-empty", label: "후보 없음", make: () => ({ ...base(), empty: true }) },
  { id: "w-loading", label: "불러오는 중", make: () => ({ ...base(), loading: true }) },
];
