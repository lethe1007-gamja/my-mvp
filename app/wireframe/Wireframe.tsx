"use client";

// 회색 와이어프레임 (로그인 없음, 메뉴·레시피는 가짜 데이터)
// 근거 : docs/04_prd.md 3장. 메뉴·레시피 이름은 모두 예시예요.
// 제철 식재료만 Supabase seasonal 표에서 읽어 옴 (page.tsx → getSeason.ts)

import { useEffect, useState } from "react";
import type { SeasonData } from "./getSeason";

type Screen =
  | "login"
  | "joinConfirm"
  | "code"
  | "onb1"
  | "onb2"
  | "invitePrompt"
  | "invite"
  | "home"
  | "recipe"
  | "review"
  | "shorts"
  | "records"
  | "profile"
  | "avatar"
  | "season"
  | "seasonList"
  | "askVote"
  | "notifs";
type Tab = "today" | "weekend";
type WeekStage = "none" | "sent" | "confirmed" | "cooked";

type Recipe = {
  name: string;
  time: string;
  pot: string;
  serving: string;
  note?: string;
  kind: "today" | "weekend" | "season"; // season : 제철 식재료의 공공데이터 레시피 (원문)
  src?: string; // 제철 레시피 출처 (재료마다 다름 : 농식품 올바로 / 해양수산부·식약처)
};

const TODAY: Recipe[] = [
  { name: "참치 김치볶음밥", time: "20분", pot: "팬 1개", serving: "1번 분량", kind: "today" },
  { name: "버섯 들깨 칼국수", time: "25분", pot: "냄비 1개", serving: "1번 분량", kind: "today" },
  { name: "소고기 청경채 덮밥", time: "20분", pot: "팬 1개", serving: "1번 분량", kind: "today" },
  { name: "닭고기 달걀 덮밥", time: "20분", pot: "팬 1개", serving: "1번 분량", kind: "today" },
  { name: "돼지고기 김치 우동", time: "20분", pot: "냄비 1개", serving: "1번 분량", kind: "today" },
  { name: "새우 달걀 볶음밥", time: "15분", pot: "팬 1개", serving: "1번 분량", kind: "today" },
  { name: "두부 마파 덮밥", time: "25분", pot: "팬 1개", serving: "1번 분량", kind: "today" },
  { name: "어묵 우동", time: "15분", pot: "냄비 1개", serving: "1번 분량", kind: "today" },
  { name: "원팬 토마토 파스타", time: "25분", pot: "팬 1개", serving: "1번 분량", kind: "today" },
  { name: "참치 마요 덮밥", time: "10분", pot: "팬 1개", serving: "1번 분량", kind: "today" },
];
// 오늘 저녁은 두 사람 입맛에 맞는 순서로 정렬했다고 가정하고, 위 3개에 "오늘의 추천" 태그를 붙임
const TOP_PICKS = 3;
const WEEKEND: Recipe[] = [
  { name: "된장찌개", time: "40분", pot: "냄비 1개", serving: "4번 분량", kind: "weekend" },
  { name: "무 소고기국", time: "50분", pot: "냄비 1개", serving: "4번 분량", kind: "weekend" },
  { name: "닭볶음탕", time: "55분", pot: "냄비 1개", serving: "3번 분량", kind: "weekend" },
  { name: "돼지고기 김치찜", time: "60분", pot: "냄비 1개", serving: "4번 분량", kind: "weekend" },
  { name: "닭고기 카레", time: "45분", pot: "냄비 1개", serving: "4번 분량", kind: "weekend" },
  { name: "소고기 버섯 덮밥 소스", time: "40분", pot: "팬 1개", serving: "3번 분량", kind: "weekend" },
  { name: "소고기 미역국", time: "50분", pot: "냄비 1개", serving: "4번 분량", kind: "weekend" },
  { name: "제육볶음", time: "30분", pot: "팬 1개", serving: "3번 분량", kind: "weekend" },
  { name: "토마토 미트볼", time: "50분", pot: "냄비 1개", serving: "3번 분량", kind: "weekend" },
  { name: "버섯 소불고기", time: "40분", pot: "팬 1개", serving: "3번 분량", kind: "weekend" },
];
// 주말 밀프렙 : 위 3개 = 큐레이션 규칙으로 고른 후보 3개라고 가정하고 "이번 주말 추천" 태그를 붙임. 나머지는 같은 규칙을 통과한 메뉴 (예시)
const WEEKEND_TOP = 3;
// 랜덤 메뉴 예시 10개 (+ 화면에서 이달 제철 원문 레시피를 섞음). 순위 태그는 서비스 안 기록으로 계산 (최근 7일 [가정]) : 스크랩·공유·꺼내 먹기·둘 다 좋아요·많이 정한·다시 만든
// 순위 태그가 없으면 레시피 정보로 만든 태그로 채움 (randomTags)
const RANDOM: { r: Recipe; tags: string[] }[] = [
  { r: WEEKEND[3], tags: ["스크랩 1위"] },
  { r: TODAY[4], tags: [] },
  { r: WEEKEND[4], tags: ["공유 1위", "꺼내 먹기 1위"] },
  { r: TODAY[6], tags: ["둘 다 좋아요 1위"] },
  { r: WEEKEND[7], tags: ["이번 주 많이 정한"] },
  { r: TODAY[8], tags: ["스크랩 3위"] },
  { r: WEEKEND[8], tags: ["다시 만든 집 1위"] },
  { r: TODAY[7], tags: [] },
  { r: WEEKEND[9], tags: ["공유 3위"] },
  { r: TODAY[9], tags: ["스크랩 2위"] },
];
// 추천 멘트 : 추천 태그가 붙은 맨 위 3개에만, 메뉴 이름 윗줄에 (docs/04_prd.md 큐레이션 규칙 "추천 멘트")
// 예시 상황 [가정] : 오늘 비, 주말 추운 날(5도 이하), 주말에 무 소고기국을 정해 소고기가 남음. 실제로는 추천 이유(점수표)에서 골라 붙임
const REC_LINE: Record<string, string> = {
  "참치 김치볶음밥": "둘 다 좋아했던", // 둘 다 좋아요
  "버섯 들깨 칼국수": "비가 오면 생각나는", // 날씨 : 비
  "소고기 청경채 덮밥": "주말에 남은 소고기로 만드는", // 남은 재료
  "된장찌개": "한 번 만들면 4번 먹는", // 주말 밀프렙 기본 (제철은 태그와 겹쳐서 안 씀)
  "무 소고기국": "찬 바람 부는 날 몸을 녹여 줄", // 날씨 : 추운 날 (5도 이하, decisions C1)
  "닭볶음탕": "OO님이 좋아했던", // 한 명만 좋아요
};
const REC_LINE_CLS = "text-[11px] text-neutral-500";
const SHOP: Record<string, string[]> = {
  "된장찌개": ["두부 1모", "애호박 1/2개", "감자 1개", "시금치 한 줌", "된장", "대파 1대"],
  "무 소고기국": ["소고기 국거리 400g", "무 1/2개", "대파 1대", "다진 마늘", "국간장"],
  "닭볶음탕": ["닭 1마리 (볶음탕용)", "감자 2개", "당근 1/2개", "양파 1개", "고춧가루"],
  "돼지고기 김치찜": ["돼지고기 목살 600g", "묵은지 1/4포기", "대파 1대", "양파 1개", "다진 마늘"],
  "닭고기 카레": ["닭다리살 500g", "카레 가루 1봉", "감자 2개", "당근 1개", "브로콜리 1송이", "양파 2개"],
  "소고기 버섯 덮밥 소스": ["소고기 불고기용 400g", "표고버섯 4개", "양파 1개", "간장", "전분"],
  "소고기 미역국": ["소고기 국거리 300g", "마른 미역 한 줌", "국간장", "다진 마늘", "참기름"],
  "제육볶음": ["돼지고기 앞다리살 600g", "양파 1개", "대파 1대", "고추장", "고춧가루"],
  "토마토 미트볼": ["다진 소고기·돼지고기 500g", "토마토소스 1병", "양파 1개", "빵가루", "달걀 1개"],
  "버섯 소불고기": ["소고기 불고기용 600g", "느타리버섯 1팩", "양파 1개", "대파 1대", "간장"],
  "참치 김치볶음밥": ["참치캔 1개", "김치 1컵", "밥 2공기", "달걀 2개", "대파 1/2대"],
  "버섯 들깨 칼국수": ["칼국수면 2인분", "느타리버섯 1팩", "들깻가루", "시금치 한 줌", "국간장"],
  "소고기 청경채 덮밥": ["소고기 불고기용 200g", "청경채 2포기", "양파 1/2개", "밥 2공기", "굴소스"],
  "닭고기 달걀 덮밥": ["닭다리살 300g", "달걀 3개", "양파 1개", "밥 2공기", "간장"],
  "돼지고기 김치 우동": ["우동면 2개", "돼지고기 앞다리살 150g", "김치 1컵", "대파 1/2대", "고춧가루"],
  "새우 달걀 볶음밥": ["냉동 새우 1컵", "달걀 2개", "브로콜리 1/2송이", "밥 2공기", "대파 1/2대", "굴소스"],
  "두부 마파 덮밥": ["두부 1모", "다진 돼지고기 150g", "두반장", "대파 1/2대", "밥 2공기"],
  "어묵 우동": ["우동면 2개", "어묵 4장", "쑥갓 한 줌", "쯔유", "대파 1/2대"],
  "원팬 토마토 파스타": ["스파게티면 200g", "토마토소스 1병", "양파 1/2개", "베이컨 4줄", "마늘 3쪽"],
  "참치 마요 덮밥": ["참치캔 1개", "마요네즈", "김가루", "밥 2공기", "달걀 2개"],
};
// 제철 태그 : 레시피 재료(SHOP)에 그달 제철 식재료 탭에 보이는 재료가 있으면 그 재료 이름을 돌려줌
// "굴소스"가 "굴"로 잡히지 않게 재료 이름이 통째로 같거나 "이름 + 띄어쓰기"로 시작할 때만 맞다고 봄
function seasonOf(menu: string, month: number, season: SeasonData): string | null {
  const ings = SHOP[menu] ?? [];
  const list = [...(season.veg[month] ?? []), ...(season.sea[month] ?? []), ...(season.fruit[month] ?? [])];
  for (const x of list) {
    const n = x.name.replace(/\(.*?\)/g, "").replace(/류$/, "").trim();
    if (ings.some((g) => g === n || g.startsWith(n + " "))) return x.name;
  }
  return null;
}
const SEASON_TAG = "mb-1 mr-1 inline-block rounded-full border border-neutral-400 px-2 py-0.5 text-[10px] text-neutral-600";

// 못 먹는 것 : 싫어하는 이유별로 묶음. 가지(패널나우 2021 싫어하는 채소 1위), 오이·고수(유전자 차이)만 근거 있고 나머지는 [가정]
const CANT_GROUPS: [string, string[]][] = [
  ["채소·향", ["가지", "오이", "고수", "버섯", "당근", "피망·파프리카", "셀러리", "깻잎", "미나리"]],
  ["식감·부위", ["내장 (곱창·순대)", "날것 (회·육회)", "비계", "껍질 (닭·생선)", "가시 많은 생선"]],
  ["맛", ["매운 것", "향신료 (마라·카레향)", "비린 것", "신 것", "단 반찬"]],
  ["안 먹는 고기 (종교·신념)", ["돼지고기", "소고기", "양고기", "해산물 전체", "고기 전체 (채식)"]],
];
// 알레르기 : 식약처 「식품등의 표시기준」 알레르기 유발물질 표시 대상 (아황산류는 첨가물이라 뺌)
const ALLERGY = ["달걀", "우유", "메밀", "땅콩", "대두", "밀", "고등어", "게", "새우", "돼지고기", "복숭아", "토마토", "호두", "닭고기", "쇠고기", "오징어", "조개류 (굴·전복·홍합)", "잣"];
// 제철 식재료 : 알레르기와 관련된 재료 이름 (와이어프레임용 예시). 실제로는 재료 사전의 재료별 알레르기(ingredient_allergens, 사람이 확인)로 거름
const ALLERGY_ING: Record<string, string[]> = {
  "달걀": ["달걀", "계란"], "우유": ["우유", "요거트", "치즈"], "메밀": ["메밀"], "땅콩": ["땅콩"], "대두": ["대두", "두부", "된장"],
  "밀": ["밀가루", "밀"], "고등어": ["고등어"], "게": ["게", "꽃게", "대게"], "새우": ["새우", "대하"], "돼지고기": ["돼지고기"],
  "복숭아": ["복숭아"], "토마토": ["토마토"], "호두": ["호두"], "닭고기": ["닭고기"], "쇠고기": ["소고기", "쇠고기"], "오징어": ["오징어"],
  "조개류 (굴·전복·홍합)": ["굴", "전복", "홍합", "조개", "가리비", "바지락", "꼬막", "재첩"], "잣": ["잣"],
};
// 출처 칸을 화면용으로 짧게 (받은 날짜·찾은 방법은 뺌)
const srcText = (s: string) => s.replace(/에서 이름으로 찾음/, "").replace(/\s*\([^)]*받음[^)]*\)/, "").trim();
const LIKES = [
  "김치찌개", "된장찌개", "카레", "제육볶음", "비빔밥", "쌀국수", "닭볶음탕", "불고기", "떡볶이",
  "파스타", "김치볶음밥", "순두부찌개", "부대찌개", "갈비찜", "잡채", "마파두부", "오므라이스", "돈가스",
];
const LOOKS = ["짧은 머리", "긴 머리", "묶은 머리", "안경", "곱슬 머리"];
const NAMES = ["남편", "아내", "남자친구", "여자친구"];

// ---------- 작은 부품 ----------
function Chip({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={"rounded-full border px-3 py-1.5 text-sm " + (on ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300 bg-white text-neutral-700")}
    >
      {label}
    </button>
  );
}

function Btn({ children, onClick, ghost, disabled }: { children: React.ReactNode; onClick?: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={
        "w-full rounded-xl py-3 text-sm font-medium " +
        (disabled ? "bg-neutral-200 text-neutral-400" : ghost ? "border border-neutral-300 bg-white text-neutral-700" : "bg-neutral-800 text-white")
      }
    >
      {children}
    </button>
  );
}

function Box({ label, h = "h-24" }: { label: string; h?: string }) {
  return <div className={h + " flex items-center justify-center rounded-lg bg-neutral-200 text-xs text-neutral-500"}>{label}</div>;
}

function Card({ children, onClick, selected }: { children: React.ReactNode; onClick?: () => void; selected?: boolean }) {
  return (
    <div
      onClick={onClick}
      className={"rounded-xl border bg-white p-3 " + (selected ? "border-neutral-800 ring-1 ring-neutral-800" : "border-neutral-200") + (onClick ? " cursor-pointer" : "")}
    >
      {children}
    </div>
  );
}

function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <button className="h-7 w-7 rounded border border-neutral-300 disabled:opacity-30" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <span className="w-5 text-center">{value}</span>
      <button className="h-7 w-7 rounded border border-neutral-300 disabled:opacity-30" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-neutral-200 bg-white px-3">
      {onBack ? (
        <button onClick={onBack} className="w-8 text-lg">‹</button>
      ) : (
        <span className="w-8" />
      )}
      <div className="flex-1 text-center text-sm font-semibold">{title}</div>
      <div className="w-8 text-right">{right}</div>
    </div>
  );
}

function Meta({ r }: { r: Recipe }) {
  if (r.kind === "season") return <div className="mt-1 text-[11px] text-neutral-500">이달의 레시피 (원문)</div>;
  return (
    <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-neutral-500">
      <span className="rounded bg-neutral-100 px-1.5 py-0.5">{r.time}</span>
      <span className="rounded bg-neutral-100 px-1.5 py-0.5">{r.pot}</span>
      <span className="rounded bg-neutral-100 px-1.5 py-0.5">{r.serving}</span>
      {r.kind === "weekend" && <span className="rounded bg-neutral-100 px-1.5 py-0.5">냉동 ○</span>}
      {r.note && <span className="rounded bg-neutral-100 px-1.5 py-0.5">{r.note}</span>}
    </div>
  );
}

// ---------- 본체 ----------
export default function Wireframe({ season }: { season: SeasonData }) {
  // 제철 식재료 (Supabase) : 채소·고기 / 수산물 / 과일, 달별
  const SEASON = season.veg, SEAFOOD = season.sea, FRUIT = season.fruit;
  // 화면 상태
  const [screen, setScreen] = useState<Screen>("login");
  const [history, setHistory] = useState<Screen[]>([]);
  const [tab, setTab] = useState<Tab>("today");
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toastUndo, setToastUndo] = useState<(() => void) | null>(null); // 토스트 [되돌리기] (decisions B8)
  const [notifSeen, setNotifSeen] = useState(false); // 알림 : 목록을 열면 점이 사라짐 (decisions B7)
  const [askLink, setAskLink] = useState<"open" | "closed" | "expired" | "answered" | "none" | "mine">("open"); // 링크로 받은 사람 화면 상태 (decisions A4·B3, slices S14)
  // slices 상태 (와이어프레임에 없던 것 채움, 2026-12-10)
  const [loginError, setLoginError] = useState(false); // S1 : 로그인 실패
  const [codeError, setCodeError] = useState<"" | "wrong" | "expired" | "full">(""); // S7 : 초대 코드 오류
  const [inviteState, setInviteState] = useState<"code" | "expired" | "full">("code"); // S6 : 초대 화면 상태
  const [partnerLocked, setPartnerLocked] = useState(false); // S4·S5·A2 : 상대가 직접 고친 칸은 보기만
  const [recipeMissing, setRecipeMissing] = useState(false); // S9 : 없거나 비공개인 레시피
  const [fewMenus, setFewMenus] = useState<"many" | "few" | "none">("many"); // S10·S20 : 후보가 적거나 없음
  const [leaveAsk, setLeaveAsk] = useState(false); // 탈퇴 확인 팝업 (decisions A7)
  const [panel, setPanel] = useState(false);
  const [seasonMonth, setSeasonMonth] = useState(12); // 제철 식재료 : 보고 있는 달 (실제는 이번 달로 시작)
  const [seasonIng, setSeasonIng] = useState(season.veg[12]?.[0]?.name ?? ""); // 제철 식재료 : 고른 재료
  const [shareOpen, setShareOpen] = useState(false); // 레시피 공유 시트
  const [nowMonth, setNowMonth] = useState(12); // 지금 달 (제철 태그용, 화면에 들어온 뒤 계산)
  const [todayLabel, setTodayLabel] = useState(""); // 오늘 날짜 "12/7(월)" (화면에 들어온 뒤 계산)
  const [limitAsk, setLimitAsk] = useState<{ kind: "todayPick" | "weekendPick" | "dinner"; items: string[]; incoming: string } | null>(null); // 3개 넘게 고를 때 팝업
  const [askFor, setAskFor] = useState<"today" | "weekend">("today"); // 물어보기 창 : 어느 탭 후보인지
  const [weekendAsked, setWeekendAsked] = useState<string[]>([]); // 주말 밀프렙 : 물어본 후보
  const [shopView, setShopView] = useState<"item" | "menu">("item"); // 장보기 : 재료별 / 메뉴별
  const [dinnerShare, setDinnerShare] = useState(false); // 오늘 저녁 결정 메뉴 공유 창
  const [recFilter, setRecFilter] = useState<"all" | "today" | "weekend">("all"); // 기록 : 거르기
  const [recipeAsk, setRecipeAsk] = useState(false); // 오늘 저녁 레시피 : 공유 시트를 "물어보기"로 엶
  const [scraps, setScraps] = useState<string[]>([]); // 스크랩한 레시피 이름 (프로필에 쌓임)
  const [dark, setDark] = useState(true); // 다크 모드 (기본)

  // 시나리오 상태 (오른쪽 아래 "상태" 버튼에서 바꿈)
  const [connected, setConnected] = useState(false);
  const [joiner, setJoiner] = useState(false); // 초대 링크로 들어온 사람
  const [reviewed, setReviewed] = useState(true);
  const [stage, setStage] = useState<WeekStage>("none");
  const [picks, setPicks] = useState<number[]>([]); // 주말 후보에서 고른 것 (최대 2개)
  const [menus, setMenus] = useState<Recipe[]>([WEEKEND[1]]); // 이번 주 밀프렙 (1~2개)
  const [active, setActive] = useState(0); // 좌우 카드에서 보고 있는 것
  const [madeBy, setMadeBy] = useState<Record<string, number>>({}); // 메뉴별 담아 둔 횟수 (두 사람이 함께 한 번 먹는 양 = 1번)
  const [eatenBy, setEatenBy] = useState<Record<string, number>>({}); // 메뉴별 꺼내 먹은 횟수
  const [fixOpen, setFixOpen] = useState(false); // 수 고치기 열림
  const [guest, setGuest] = useState(false); // 비회원으로 시작함
  const [loginAsk, setLoginAsk] = useState<{ reason: string; then?: () => void } | null>(null); // 로그인 필요 팝업
  const [doneBy, setDoneBy] = useState<Record<string, boolean>>({}); // 메뉴별 "다 만들었어요" 완료
  const [todayPicks, setTodayPicks] = useState<string[]>([]); // 오늘 저녁 : 상대에게 물어보려고 고른 후보
  const [askOpen, setAskOpen] = useState(false); // 오늘 저녁 : 물어보기 공유 창
  const [asked, setAsked] = useState<string[]>([]); // 오늘 저녁 : 보낸 후보
  const [askReply, setAskReply] = useState<string[] | null>(null); // 오늘 저녁 : 상대가 좋다고 한 것 (null = 아직 답 없음)
  const [votes, setVotes] = useState<string[]>([]); // 상대 화면(예시) : 좋다고 누른 것
  const [dinner, setDinner] = useState<string[]>([]); // 오늘 저녁 결정 메뉴 (그날만 보임, 최대 3개)
  const [shopSheet, setShopSheet] = useState<"today" | "weekend" | null>(null); // 장보기 창 (정한 메뉴 재료 한꺼번에)

  // 입맛
  const [mine, setMine] = useState<Set<string>>(new Set());
  const [theirs, setTheirs] = useState<Set<string>>(new Set());
  // 제철 식재료 : 두 사람이 고른 알레르기와 관련된 재료·레시피는 안 보여 줌
  const allergyWords = [...mine, ...theirs].filter((k) => k.startsWith("알레르기:")).flatMap((k) => ALLERGY_ING[k.slice(5)] ?? []);
  const blockedIng = (name: string) => { const n = name.replace(/\(.*?\)/g, "").trim(); return allergyWords.some((w) => n === w || (w.length >= 2 && n.includes(w))); };
  const blockedRecipe = (name: string) => allergyWords.some((w) => w.length >= 2 && name.includes(w)); // 예시 : 이름으로만 거름. 실제는 레시피 재료로
  const curIng = [...(season.veg[seasonMonth] ?? []), ...(season.sea[seasonMonth] ?? []), ...(season.fruit[seasonMonth] ?? [])].find((x) => x.name === seasonIng);
  const seasonRecipes = (curIng?.recipes ?? []).filter((n) => !blockedRecipe(n));
  // 랜덤 메뉴 : 우리 레시피 + 이달 제철 원문 레시피(알레르기 확인한 것만 [가정 : 와이어프레임은 재료당 1개, 최대 4개])
  const randomPool: { r: Recipe; tags: string[]; ing?: string }[] = [
    ...RANDOM,
    ...(season.veg[nowMonth] ?? [])
      .filter((x) => !blockedIng(x.name))
      .flatMap((x) => { const n = x.recipes.find((rn) => !blockedRecipe(rn)); return n ? [{ r: { name: n, time: "", pot: "", serving: "", kind: "season" as const, src: srcText(x.source) }, tags: [] as string[], ing: x.name }] : []; })
      .slice(0, 4),
  ];
  const moveRandom = (d: number) => setRIdx((i) => (i + d + rOrder.length) % rOrder.length);
  // 순위 태그가 없을 때 레시피 정보로 만드는 태그 (최대 2개)
  const randomTags = (it: { r: Recipe; ing?: string }) => {
    const r = it.r;
    if (r.kind === "season") return ["제철 " + (it.ing ?? "")];
    const t: string[] = [];
    const min = parseInt(r.time);
    if (min <= 15) t.push(min + "분 컷");
    if (seasonOf(r.name, nowMonth, season)) t.push("제철");
    if (r.pot.startsWith("팬")) t.push("팬 하나");
    if (r.kind === "weekend" && r.serving.startsWith("4")) t.push("넉넉히 4번");
    return t.slice(0, 2);
  };
  // 랜덤 메뉴 카드에서 물어보기 : 오늘 저녁은 홈 "물어본 오늘 저녁" 카드로, 주말은 주말 후보 보내기와 같게
  const askFromRandom = (r: Recipe, msg: string) => {
    setRandomAsk(null);
    if (r.kind === "weekend") { setWeekendAsked([r.name]); setPicks([]); setStage("sent"); setToast(msg); return; }
    sendAsk(msg, [r.name]);
  };
  const [likes, setLikes] = useState<Set<string>>(new Set());
  const [likesTheirs, setLikesTheirs] = useState<Set<string>>(new Set());
  const [who, setWho] = useState<"me" | "you">("me"); // 좋아하는 메뉴 : 나 / 상대 전환
  const [skipPartner, setSkipPartner] = useState(false);

  // 프로필
  const [avatar, setAvatar] = useState<string | null>(null);
  const [nick, setNick] = useState<string>("");
  const [code, setCode] = useState("");
  // 랜덤 메뉴 : 들어올 때마다 순서를 섞고, 좌우로 넘기면 끝없이 돎
  const [rOrder, setROrder] = useState<number[]>(() => RANDOM.map((_, i) => i));
  const [rIdx, setRIdx] = useState(0);
  const [dragX, setDragX] = useState<number | null>(null);
  const [randomAsk, setRandomAsk] = useState<Recipe | null>(null); // 랜덤 메뉴 카드에서 물어보기
  const [rating, setRating] = useState<{ me?: string; you?: string }>({});
  const [shop, setShop] = useState<Set<string>>(new Set());

  // 제철 식재료 : 고른 달이 보이도록 달 목록을 옮김
  useEffect(() => {
    if (screen === "season") document.getElementById("season-m-" + seasonMonth)?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [screen, seasonMonth]);
  // 랜덤 메뉴 : 탭에 들어올 때마다 순서를 섞음
  const poolLen = randomPool.length;
  useEffect(() => {
    if (screen === "shorts") { setROrder(Array.from({ length: poolLen }, (_, i) => i).sort(() => Math.random() - 0.5)); setRIdx(0); } // eslint-disable-line react-hooks/set-state-in-effect
  }, [screen, poolLen]);

  // 주소 뒤 ?s=화면이름 으로 바로 열기 (예 : /wireframe?s=onb1)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = q.get("s");
    if (s) setScreen(s as Screen); // eslint-disable-line react-hooks/set-state-in-effect
    if (q.get("tab")) setTab(q.get("tab") as Tab);
    if (q.get("stage")) setStage(q.get("stage") as WeekStage);
    // ?guest=1 : 비회원 / ?ask=1 : 로그인 필요 팝업 열기
    if (q.get("guest")) setGuest(true);
    if (q.get("ask")) setLoginAsk({ reason: "스크랩한 레시피를 모아 보려면 로그인이 필요해요" });
    // ?demo=pick : 오늘 저녁 후보 2개 고름 / ?demo=asked : 물어보고 답 기다림 / ?demo=replied : 상대 답 옴
    if (q.get("demo") === "pick") setTodayPicks([TODAY[0].name, TODAY[1].name]);
    if (q.get("demo") === "asked" || q.get("demo") === "replied") setAsked([TODAY[0].name, TODAY[1].name]);
    if (q.get("demo") === "replied") setAskReply([TODAY[1].name]);
    // ?demo=dinner : 오늘 저녁 메뉴 2개를 정함
    if (q.get("demo") === "dinner") setDinner([TODAY[1].name, TODAY[2].name]);
    // ?demo=w3 : 주말 메뉴 3개를 정함 / ?shop=today|weekend : 장보기 창 열기
    // ?recipe=today : 오늘 저녁 레시피 화면 바로 열기
    if (q.get("recipe") === "today") { setRecipe(TODAY[0]); setScreen("recipe"); }
    if (q.get("demo") === "w3") { setMenus([WEEKEND[1], WEEKEND[0], WEEKEND[2]]); setStage("confirmed"); }
    if (q.get("shop")) setShopSheet(q.get("shop") as "today" | "weekend");
    if (q.get("dshare")) setDinnerShare(true);
    if (q.get("askopen")) setAskOpen(true);
    // ?demo=wpick : 주말 후보 2개 고름 / ?askfor=weekend : 물어보기 창을 주말로 / ?recipe=weekend : 주말 레시피 열기
    if (q.get("demo") === "wpick") setPicks([0, 1]);
    if (q.get("limit") === "weekend") { setPicks([0, 1, 2]); setLimitAsk({ kind: "weekendPick", items: [WEEKEND[0].name, WEEKEND[1].name, WEEKEND[2].name], incoming: WEEKEND[3].name }); }
    if (q.get("limit") === "today") { setTodayPicks([TODAY[0].name, TODAY[1].name, TODAY[2].name]); setLimitAsk({ kind: "todayPick", items: [TODAY[0].name, TODAY[1].name, TODAY[2].name], incoming: TODAY[3].name }); }
    if (q.get("recipe") === "season") { setRecipe({ ...WEEKEND[0], kind: "season" }); setScreen("recipe"); }
    if (q.get("askfor") === "weekend") setAskFor("weekend");
    if (q.get("ing")) setSeasonIng(q.get("ing")!); // ?ing=굴 : 제철 재료 레시피 목록 바로 열기
    // ?allergy=조개류,새우 : 알레르기를 고른 상태로 열기 (제철 식재료 확인용)
    if (q.get("allergy")) setMine(new Set(q.get("allergy")!.split(",").map((a) => "알레르기:" + (ALLERGY.find((x) => x.startsWith(a)) ?? a))));
    if (q.get("recipe") === "weekend") { setRecipe(WEEKEND[0]); setScreen("recipe"); }
    const now = new Date();
    setNowMonth(now.getMonth() + 1);
    setTodayLabel(`${now.getMonth() + 1}/${now.getDate()}(${"일월화수목금토"[now.getDay()]})`);
    // ?demo=half : 주말 메뉴 2개 중 하나만 다 만든 상태
    if (q.get("demo") === "half") {
      setMenus([WEEKEND[1], WEEKEND[0]]);
      setMadeBy({ [WEEKEND[1].name]: 2 });
      setDoneBy({ [WEEKEND[1].name]: true });
      setStage("confirmed");
    }
    // ?demo=2 : 주말 메뉴 2개를 만들어 얼렸고, 하나는 다 먹은 상태
    if (q.get("demo") === "2") {
      setMenus([WEEKEND[1], WEEKEND[0]]);
      setMadeBy({ [WEEKEND[1].name]: 2, [WEEKEND[0].name]: 2 });
      setEatenBy({ [WEEKEND[1].name]: 2, [WEEKEND[0].name]: 1 });
      setStage("cooked");
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => { setToast(null); setToastUndo(null); }, toastUndo ? 5000 : 2500); // 보통 2~3초, 되돌리기 있으면 약 5초
    return () => clearTimeout(t);
  }, [toast, toastUndo]);
  // 되돌리기를 붙인 토스트
  const undoToast = (msg: string, undo: () => void) => { setToastUndo(() => undo); setToast(msg); };

  const go = (s: Screen) => {
    setHistory((h) => [...h, screen]);
    setScreen(s);
  };
  const back = () => {
    setHistory((h) => {
      const prev = h[h.length - 1] ?? "home";
      setScreen(prev);
      return h.slice(0, -1);
    });
  };
  const reset = (s: Screen) => {
    setHistory([]);
    setScreen(s);
  };
  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, v: string) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    setter(n);
  };
  const openRecipe = (r: Recipe) => {
    setRecipe(r);
    setShareOpen(false);
    go("recipe");
  };
  const partner = connected ? "상대" : "상대(아직 없음)";
  const tabScreens: Screen[] = ["home", "shorts", "season", "records", "profile"];
  const showNav = tabScreens.includes(screen);

  // ---------- 화면들 ----------
  const isDone = (m: Recipe) => stage === "cooked" || !!doneBy[m.name];
  const made = menus.reduce((a, m) => a + (isDone(m) ? madeBy[m.name] ?? 0 : 0), 0);
  const eaten = menus.reduce((a, m) => a + (eatenBy[m.name] ?? 0), 0);
  const menuNames = menus.map((m) => m.name).join(" + ");
  const servingOf = (r: Recipe) => (menus.length === 2 ? "2번씩 분량 (적은 양)" : menus.length === 3 ? "적은 양" : r.serving);
  // 비회원이면 로그인 팝업을 띄우고, 로그인하면 하려던 일을 이어서 함
  const needLogin = (reason: string, then: () => void) => (guest ? setLoginAsk({ reason, then }) : then());
  // 물어보기 창에서 보냄 (오늘 저녁 / 주말 밀프렙)
  const sendAskAny = (msg: string) => {
    if (askFor === "today") return sendAsk(msg);
    setWeekendAsked(picks.map((i) => WEEKEND[i].name));
    setPicks([]);
    setStage("sent");
    setAskOpen(false);
    setToast(stage === "sent" ? msg + " · 이전 질문은 닫았어요" : msg);
  };
  // 레시피 화면에서 이 메뉴 하나를 물어봄
  const askRecipe = (msg: string) => {
    if (!recipe) return;
    if (recipe.kind === "today") return sendAsk(msg, [recipe.name]);
    setWeekendAsked([recipe.name]);
    setPicks([]);
    setStage("sent");
    setToast(msg);
  };
  const askList = askFor === "today" ? todayPicks : picks.map((i) => WEEKEND[i].name);
  // 오늘 저녁 후보를 상대에게 보냄
  const sendAsk = (msg: string, list: string[] = todayPicks) => {
    const hadOpen = asked.length > 0 && askReply === null; // 답을 기다리던 질문이 있으면 닫음 (B3)
    setAsked(list);
    setAskReply(null);
    setTodayPicks([]);
    setAskOpen(false);
    setToast(hadOpen ? msg + " · 이전 질문은 닫았어요" : msg);
  };

  // 꺼내 먹은 횟수·담아 둔 횟수 고치기 (잘못 눌렀을 때)
  const fixRows = (
    <div className="space-y-2">
      {menus.map((m) => {
        const mk = madeBy[m.name] ?? 0;
        const et = eatenBy[m.name] ?? 0;
        return (
          <div key={m.name} className="rounded-lg bg-neutral-100 p-2 text-xs">
            <p className="font-semibold">{m.name}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-neutral-500">꺼내 먹은 횟수</span>
              <Stepper value={et} min={0} max={mk} onChange={(v) => setEatenBy({ ...eatenBy, [m.name]: v })} />
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-neutral-500">담아 둔 횟수</span>
              <Stepper value={mk} min={et} max={8} onChange={(v) => setMadeBy({ ...madeBy, [m.name]: v })} />
            </div>
          </div>
        );
      })}
    </div>
  );
  // 헤더 고정 알림 종 (decisions B7) : 안 읽은 알림이 있으면 점
  const bell = guest ? null : (
    <button aria-label="알림" onClick={() => { setNotifSeen(true); go("notifs"); }} className="relative inline-flex h-8 w-8 items-center justify-center text-base">
      🔔
      {!notifSeen && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />}
    </button>
  );


  const screens: Record<Screen, React.ReactNode> = {
    login: (
      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="mt-16 space-y-3 text-center">
          <Box label="로고 (서비스 이름 미정)" h="h-20" />
          <p className="text-lg font-semibold">오늘 저녁은 간단하게,<br />주말엔 넉넉하게</p>
          <p className="text-sm text-neutral-500">두 사람 입맛에 맞춘 저녁 메뉴</p>
        </div>
        <div className="space-y-2">
          {loginError && <p className="rounded-lg bg-red-50 p-2 text-center text-xs text-red-600">로그인하지 못했어요. 다시 시도해 주세요</p>}
          {joiner && <p className="rounded-lg bg-neutral-100 p-2 text-center text-xs text-neutral-600">초대 링크로 들어왔어요. 로그인하면 바로 우리 집에 들어가요</p>}
          <Btn onClick={() => go(joiner ? "joinConfirm" : "onb1")}>카카오로 시작하기</Btn>
          <Btn ghost onClick={() => go(joiner ? "joinConfirm" : "onb1")}>Google로 시작하기</Btn>
          <button onClick={() => { setGuest(true); go("onb1"); }} className="w-full py-2 text-center text-sm text-neutral-500 underline">비회원으로 시작하기</button>
          <p className="text-center text-[11px] text-neutral-400">비회원도 추천·레시피·랜덤 메뉴를 모두 볼 수 있어요.</p>
          <p className="text-center text-[11px] text-neutral-400">시작하면 <span className="underline">이용약관</span>과 <span className="underline">개인정보 처리방침</span>에 동의한 것으로 봐요</p>        </div>
      </div>
    ),

    joinConfirm: (
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
        <Box label="상대 프로필 이미지" h="h-20" />
        <p className="font-semibold">OO님의 우리 집에 들어갈까요?</p>
        <p className="text-xs text-neutral-500">이미 만든 우리 집이 있다면, 지금 기록은 지워지고 입맛·스크랩만 옮겨져요</p>
        <Btn
          onClick={() => {
            setConnected(true);
            go("onb1");
          }}
        >
          들어가기
        </Btn>
        <Btn ghost onClick={back}>취소</Btn>
      </div>
    ),

    code: (
      <div className="flex flex-1 flex-col">
        <Header title="초대 코드 입력" onBack={back} />
        <div className="flex flex-1 flex-col gap-4 p-6">
          <p className="text-sm text-neutral-600">상대에게 받은 6자리 코드를 넣어 주세요</p>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
            placeholder="K7P2QX"
            className="rounded-xl border border-neutral-300 p-3 text-center text-2xl tracking-[0.4em]"
          />
          {codeError && (
            <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">
              {codeError === "wrong" ? "코드를 다시 확인해 주세요" : codeError === "expired" ? "기간이 지난 코드예요 · 상대에게 새 코드를 받아 주세요" : "이 우리 집은 이미 2명이에요"}
            </p>
          )}
          <Btn disabled={code.length !== 6} onClick={() => (codeError ? setToast("코드가 맞지 않아요 (예시)") : go("joinConfirm"))}>확인</Btn>
          <p className="text-[11px] text-neutral-400">우리 집이 이미 2명이면 코드가 안 먹혀요 · 코드는 만든 날부터 7일 동안 쓸 수 있어요</p>
        </div>
      </div>
    ),

    onb1: (
      <div className="flex min-h-0 flex-1 flex-col">
        <Header title="1 / 2  좋아하는 메뉴" onBack={history.length ? back : undefined} />
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {joiner && connected && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">OO님이 적어 둔 내 칸이에요. 맞는지 확인하고 고쳐 주세요</p>}
          <p className="text-sm font-semibold">자주 먹고 좋아하는 메뉴를 5개 안팎으로 골라 주세요</p>
          <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1 text-xs">
            {(["me", "you"] as const).map((w) => (
              <button key={w} onClick={() => setWho(w)} className={"rounded-md py-1.5 " + (who === w ? "bg-white font-semibold text-neutral-900 shadow-sm" : "text-neutral-500")}>
                {w === "me" ? `나 (${likes.size})` : `상대 (${likesTheirs.size})`}
              </button>
            ))}
          </div>
          {who === "you" && partnerLocked && !skipPartner && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">OO님이 직접 고른 칸이라 보기만 할 수 있어요</p>}
          {who === "you" && skipPartner ? (
            <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">상대 칸은 나중에 채워요. 상대가 들어와서 직접 골라도 돼요</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {LIKES.map((c) => {
                const on = (who === "me" ? likes : likesTheirs).has(c);
                return (
                  <button key={c} onClick={() => (who === "me" ? toggle(likes, setLikes, c) : !partnerLocked && toggle(likesTheirs, setLikesTheirs, c))} className="text-left">
                    <div className={"relative aspect-square overflow-hidden rounded-xl bg-neutral-200 " + (on ? "ring-2 ring-neutral-800" : "")}>
                      <div className="absolute inset-0 flex items-center justify-center text-[10px] text-neutral-400">메뉴 사진</div>
                      {on && <div className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-800 text-[11px] text-white">✓</div>}
                    </div>
                    <p className={"mt-1 text-xs " + (on ? "font-semibold text-neutral-900" : "text-neutral-600")}>{c}</p>
                  </button>
                );
              })}
            </div>
          )}
          <label className="flex items-center gap-2 text-xs text-neutral-500">
            <input type="checkbox" checked={skipPartner} onChange={(e) => setSkipPartner(e.target.checked)} /> 상대 칸은 나중에 (상대가 들어와서 직접 적어도 돼요)
          </label>
        </div>
        <div className="p-4"><Btn onClick={() => go("onb2")}>다음</Btn></div>
      </div>
    ),

    onb2: (
      <div className="flex min-h-0 flex-1 flex-col">
        <Header title="2 / 2  못 먹는 것" onBack={back} />
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          <p className="text-sm font-semibold">싫어하거나 못 먹는 것, 알레르기를 골라 주세요</p>
          <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1 text-xs">
            {(["me", "you"] as const).map((w) => (
              <button key={w} onClick={() => setWho(w)} className={"rounded-md py-1.5 " + (who === w ? "bg-white font-semibold text-neutral-900 shadow-sm" : "text-neutral-500")}>
                {w === "me" ? `나 (${mine.size})` : `상대 (${theirs.size})`}
              </button>
            ))}
          </div>
          {who === "you" && partnerLocked && !skipPartner && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">OO님이 직접 고른 칸이라 보기만 할 수 있어요</p>}
          {who === "you" && skipPartner ? (
            <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">상대 칸은 나중에 채워요. 상대가 들어와서 직접 골라도 돼요</p>
          ) : (
            <>
              {CANT_GROUPS.map(([g, items]) => (
                <div key={g} className="space-y-1.5">
                  <p className="text-[11px] text-neutral-400">{g}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((c) => {
                      const set = who === "me" ? mine : theirs;
                      return <Chip key={c} label={c} on={set.has(c)} onClick={() => (who === "me" ? toggle(mine, setMine, c) : !partnerLocked && toggle(theirs, setTheirs, c))} />;
                    })}
                  </div>
                </div>
              ))}
              <div className="space-y-1.5 border-t border-neutral-200 pt-3">
                <p className="text-xs font-semibold">알레르기 (재료)</p>
                <p className="text-[11px] text-neutral-400">식약처 알레르기 표시 대상 기준. 고르면 그 재료가 든 메뉴는 절대 추천하지 않아요</p>
                <div className="flex flex-wrap gap-1.5">
                  {ALLERGY.map((c) => {
                    const k = "알레르기:" + c;
                    const set = who === "me" ? mine : theirs;
                    return <Chip key={k} label={c} on={set.has(k)} onClick={() => (who === "me" ? toggle(mine, setMine, k) : !partnerLocked && toggle(theirs, setTheirs, k))} />;
                  })}
                </div>
              </div>
            </>
          )}
          <p className="text-[11px] text-neutral-400">확인용 안내이며 최종 확인은 직접 해 주세요</p>
        </div>
        <div className="p-4">
          <Btn onClick={() => (connected || guest ? reset("home") : go("invitePrompt"))}>{connected || guest ? "시작하기" : "다음"}</Btn>
        </div>
      </div>
    ),

    invitePrompt: (
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
        <Box label="두 사람 일러스트" h="h-28" />
        <p className="font-semibold">상대도 초대할까요?</p>
        <p className="text-xs text-neutral-500">같이 쓰면 두 사람 입맛을 함께 거르고, 같은 기록을 봐요.<br />혼자서도 다 쓸 수 있어요</p>
        <Btn onClick={() => go("invite")}>초대하기</Btn>
        <Btn ghost onClick={() => reset("home")}>나중에</Btn>
      </div>
    ),

    invite: (
      <div className="flex flex-1 flex-col">
        <Header title="상대 초대" onBack={back} />
        <div className="flex-1 space-y-4 p-6">
          {inviteState === "full" ? (
            <Card>
              <p className="text-sm font-semibold">우리 집이 다 찼어요</p>
              <p className="mt-1 text-xs text-neutral-500">두 사람이 모두 들어와서 초대 코드는 숨겼어요</p>
            </Card>
          ) : (
            <>
              <p className="text-sm text-neutral-600">링크를 메신저로 보내 주세요. 링크가 안 되면 코드를 불러 줘도 돼요</p>
              <Card>
                <p className="text-[11px] text-neutral-400">초대 링크</p>
                <p className={"truncate text-sm " + (inviteState === "expired" ? "text-neutral-400 line-through" : "")}>https://example.app/i/K7P2QX</p>
              </Card>
              <Card>
                <p className="text-[11px] text-neutral-400">초대 코드</p>
                <p className={"text-2xl font-semibold tracking-[0.3em] " + (inviteState === "expired" ? "text-neutral-400 line-through" : "")}>K7P2QX</p>
                <p className={"mt-1 text-[11px] " + (inviteState === "expired" ? "text-red-500" : "text-neutral-500")}>
                  {inviteState === "expired" ? "기간이 지났어요 · 새 코드를 만들어 주세요" : "12월 17일(목)까지 쓸 수 있어요"}
                </p>
              </Card>
              <p className="text-[11px] text-neutral-400">만든 날부터 7일 동안 쓸 수 있어요 · 새로 만들면 이전 코드와 링크는 안 돼요</p>
              {inviteState === "code" && <Btn onClick={() => setToast("링크를 복사했어요")}>링크 복사</Btn>}
              {inviteState === "code" && <Btn ghost onClick={() => setToast("공유 창이 열려요 · 카카오톡을 고르면 돼요")}>카카오톡으로 보내기</Btn>}
              <Btn ghost={inviteState === "code"} onClick={() => { setInviteState("code"); setToast("새 코드를 만들었어요 · 이전 코드는 이제 쓸 수 없어요"); }}>새 코드 만들기</Btn>
            </>
          )}
          <button onClick={() => reset("home")} className="w-full text-center text-xs text-neutral-400 underline">홈으로</button>
        </div>
      </div>
    ),

    home: (
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4">
          <span className="text-sm font-semibold">우리 집</span>
          <div className="flex items-center gap-2">
          {bell}
          <div className="flex -space-x-2">
            <div className="h-7 w-7 rounded-full border-2 border-white bg-neutral-300" />
            <div className={"h-7 w-7 rounded-full border-2 border-white " + (connected ? "bg-neutral-400" : "border-dashed bg-neutral-100")} />
          </div>
          </div>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {guest && (
            <button onClick={() => needLogin("로그인하면 고른 메뉴와 기록이 저장되고, 상대와 함께 쓸 수 있어요", () => {})} className="flex w-full items-center justify-between rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600">
              <span>비회원으로 둘러보는 중이에요 · 로그인하기</span><span>›</span>
            </button>
          )}
          {!connected && !guest && (
            <button onClick={() => go("invite")} className="flex w-full items-center justify-between rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600">
              <span>혼자 쓰는 중이에요 · 상대 초대하기</span><span>›</span>
            </button>
          )}
          {!reviewed && (
            <Card>
              <p className="text-sm font-semibold">지난 주말 메뉴 어땠어요?</p>
              <p className="text-xs text-neutral-500">{menuNames}</p>
              <div className="mt-2"><Btn onClick={() => go("review")}>평가하기</Btn></div>
            </Card>
          )}
          <div className="flex rounded-xl bg-neutral-100 p-1">
            {(["today", "weekend"] as Tab[]).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={"flex-1 rounded-lg py-2 text-sm " + (tab === t ? "bg-white font-semibold shadow-sm" : "text-neutral-500")}>
                {t === "today" ? "오늘 저녁" : "주말 밀프렙"}
              </button>
            ))}
          </div>

          {tab === "today" && (
            <div className="space-y-3">
              {dinner.length > 0 && (
                <Card selected>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-neutral-400">{todayLabel && <b className="mr-1 font-semibold text-neutral-700">{todayLabel}</b>}오늘 저녁 · 결정 메뉴 {dinner.length}개</p>
                    <div className="flex items-center gap-1.5">
                      <button className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs text-neutral-700" onClick={() => needLogin("공유하려면 로그인이 필요해요", () => setDinnerShare(true))}>공유</button>
                      <button className="rounded-lg bg-neutral-800 px-3 py-1.5 text-xs text-white" onClick={() => setShopSheet("today")}>장보기</button>
                    </div>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {dinner.map((n) => {
                      const r = TODAY.find((x) => x.name === n)!;
                      return (
                        <div key={n} className="flex items-center gap-1 rounded-lg bg-neutral-100 p-2">
                          <button onClick={() => openRecipe(r)} className="flex flex-1 items-center gap-3 text-left">
                            <span className="h-10 w-10 shrink-0 rounded-md bg-neutral-300" />
                            <span className="flex-1">
                              <span className="block text-sm font-semibold">{n}</span>
                              <span className="block text-[11px] text-neutral-500">{r.time} · {r.pot}</span>
                            </span>
                            <span className="text-xs text-neutral-500">레시피 ›</span>
                          </button>
                          <button aria-label={n + " 빼기"} onClick={() => { const prev = dinner; setDinner(dinner.filter((x) => x !== n)); undoToast(n + "을(를) 뺐어요", () => setDinner(prev)); }} className="h-8 w-8 shrink-0 rounded-full text-base leading-none text-neutral-400">×</button>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-[11px] text-neutral-400">오늘 하루만 여기 보여요 · 내일은 새로 골라요</p>
                    <button className="text-[11px] text-neutral-500 underline" onClick={() => setDinner([])}>다시 고르기</button>
                  </div>
                </Card>
              )}
              {dinnerShare && (
                <div className="absolute inset-0 z-30 flex flex-col bg-black/40" onClick={() => setDinnerShare(false)}>
                  <div className="mt-auto space-y-2 rounded-t-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
                    <p className="text-sm font-semibold">오늘 저녁 결정 메뉴 {dinner.length}개 공유하기</p>
                    <p className="text-[11px] text-neutral-500">{dinner.join(" · ")} · 레시피와 장보기 목록이 함께 가요</p>
                    {connected ? (
                      <Btn onClick={() => { setDinnerShare(false); setToast("OO님에게 오늘 저녁 메뉴를 보냈어요"); }}>OO님에게 보내기 (앱 알림)</Btn>
                    ) : (
                      <div className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">
                        상대를 초대하면 앱 안에서 바로 보낼 수 있어요{" "}
                        <button className="font-semibold text-neutral-800 underline" onClick={() => { setDinnerShare(false); go("invite"); }}>초대하기</button>
                      </div>
                    )}
                    <Btn ghost onClick={() => { setDinnerShare(false); setToast("공유 창이 열려요 · 카카오톡을 고르면 돼요"); }}>카카오톡·메신저로 링크 보내기</Btn>
                    <Btn ghost onClick={() => { setDinnerShare(false); setToast("링크를 복사했어요"); }}>링크 복사</Btn>
                    <p className="pt-1 text-[11px] text-neutral-400">링크를 받은 사람은 로그인 없이 메뉴·레시피를 볼 수 있어요 [가정]</p>
                  </div>
                </div>
              )}
              {made === 0 && (
                <Card>
                  {stage === "confirmed" ? (
                    <>
                      <p className="text-[11px] text-neutral-400">이번 주말 밀프렙 · 결정 메뉴 {menus.length}개</p>
                      <p className="mt-0.5 text-sm font-semibold">{menuNames} 만들어요</p>
                      <p className="mt-0.5 text-[11px] text-neutral-500">다 만들어 담아 두면 평일 저녁엔 여기서 꺼내 먹어요</p>
                      <button className="mt-2 text-xs text-neutral-600 underline" onClick={() => setTab("weekend")}>장보기·완료하러 가기 ›</button>
                    </>
                  ) : stage === "sent" ? (
                    <>
                      <p className="text-sm font-semibold">상대가 이번 주말 메뉴를 고르는 중이에요</p>
                      <button className="mt-2 text-xs text-neutral-600 underline" onClick={() => setTab("weekend")}>주말 밀프렙 보기 ›</button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold">주말에 넉넉히 만들어 두면 평일이 편해요</p>
                      <p className="mt-0.5 text-[11px] text-neutral-500">한 번 만들어 3~4번 꺼내 먹어요 · 두 사람 입맛에 맞춰 골라 드려요</p>
                      <div className="mt-2"><Btn onClick={() => setTab("weekend")}>주말 메뉴 고르기 ›</Btn></div>
                    </>
                  )}
                </Card>
              )}
              {made > 0 && (
                <Card>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-neutral-400">이번 주 담아 둔 주말 메뉴</p>
                    <button className="text-[11px] text-neutral-500 underline" onClick={() => setFixOpen(!fixOpen)}>{fixOpen ? "닫기" : "수 고치기"}</button>
                  </div>
                  <div className="mt-2 space-y-3">
                    {menus.filter((m) => isDone(m) && (madeBy[m.name] ?? 0) > 0).map((m) => {
                      const mk = madeBy[m.name] ?? 0;
                      const et = eatenBy[m.name] ?? 0;
                      const left = mk - et;
                      return (
                        <div key={m.name} className="flex items-center gap-3">
                          <div className="flex-1">
                            <p className="text-sm font-semibold">{m.name}</p>
                            <div className="mt-1 flex gap-1">
                              {Array.from({ length: mk }, (_, i) => <span key={i} className={"h-1.5 w-5 rounded-full " + (i < et ? "bg-neutral-800" : "bg-neutral-300")} />)}
                            </div>
                            <p className="mt-1 text-[11px] text-neutral-500">{left > 0 ? `담아 둔 ${mk}번 중 ${et}번 먹음 · 남은 ${left}번` : `${mk}번 다 먹었어요 ✓`}</p>
                          </div>
                          {left > 0 ? (
                            <button
                              onClick={() => needLogin("꺼내 먹은 기록을 저장하려면 로그인이 필요해요", () => { const prev = eatenBy; setEatenBy({ ...eatenBy, [m.name]: et + 1 }); undoToast(m.name + " 1번 꺼내 먹었어요", () => setEatenBy(prev)); })}
                              className="shrink-0 rounded-lg bg-neutral-800 px-3 py-2 text-xs text-white"
                            >
                              꺼내 먹었어요 +1
                            </button>
                          ) : (
                            <span className="shrink-0 rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-500">다 먹음</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {fixOpen && <div className="mt-3 border-t border-neutral-200 pt-3">{fixRows}</div>}
                </Card>
              )}
              {asked.length > 0 && (
                <Card>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-neutral-400">OO님에게 물어본 오늘 저녁</p>
                    <button className="text-[11px] text-neutral-500 underline" onClick={() => { setAsked([]); setAskReply(null); }}>지우기</button>
                  </div>
                  {askReply ? (
                    <>
                      <p className="mt-1 text-sm font-semibold">{askReply.length > 0 ? `OO님이 고른 메뉴 : ${askReply.join(", ")}` : "OO님은 다 별로래요 · 다른 걸 골라 볼까요?"}</p>
                      <div className="mt-2 space-y-1.5">
                        {asked.map((n) => {
                          const r = TODAY.find((x) => x.name === n)!;
                          const ok = askReply.includes(n);
                          return (
                            <button key={n} onClick={() => openRecipe(r)} className={"flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs " + (ok ? "bg-neutral-800 text-white" : "bg-neutral-100 text-neutral-400")}>
                              <span>{n}</span>
                              <span>{ok ? "👍 OO님 · 레시피 보기 ›" : "—"}</span>
                            </button>
                          );
                        })}
                      </div>
                      {askReply.length > 0 && (
                        <div className="mt-2">
                          <Btn onClick={() => { setDinner([...dinner, ...askReply.filter((n) => !dinner.includes(n))].slice(0, 3)); setAsked([]); setAskReply(null); setToast("오늘 저녁 메뉴를 정했어요"); }}>{askReply.length > 1 ? `${askReply.length}개 다 이걸로 정하기` : "이걸로 정하기"}</Btn>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="mt-1 text-sm font-semibold">답 기다리는 중 · {asked.length}개</p>
                      <p className="mt-0.5 text-[11px] text-neutral-500">{asked.join(" · ")}</p>
                      <div className="mt-2 flex gap-3">
                        <button className="text-[11px] text-neutral-500 underline" onClick={() => setToast("링크를 복사했어요")}>링크 다시 복사</button>
                        <button className="text-[11px] text-neutral-500 underline" onClick={() => { setVotes([]); go("askVote"); }}>상대가 보는 화면 (예시)</button>
                      </div>
                    </>
                  )}
                </Card>
              )}
              <div>
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-semibold">{made - eaten > 0 ? "아니면 간단하게" : "오늘은 간단하게"}</p>
                  <p className="text-[11px] text-neutral-400">{TODAY.length - dinner.length}개</p>
                </div>
                <p className="mt-0.5 text-[11px] text-neutral-400">30분 · 냄비·팬 1개 · 동그라미로 최대 3개 골라 정하거나 물어봐요</p>
              </div>
              {fewMenus !== "many" && (
                <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">
                  {fewMenus === "few" ? "두 사람에게 맞는 메뉴가 적어서 쿨타임 조건을 조금 풀었어요" : "두 사람에게 맞는 오늘 저녁 메뉴가 아직 없어요 · 못 먹는 것을 줄이면 더 보여요"}
                </p>
              )}
              {(fewMenus === "none" ? [] : fewMenus === "few" ? TODAY.slice(0, 2) : TODAY).map((r, ti) => [r, ti] as const).filter(([r]) => !dinner.includes(r.name)).map(([r, ti]) => {
                const on = todayPicks.includes(r.name);
                return (
                  <Card key={r.name} selected={on} onClick={() => openRecipe(r)}>
                    <div className="flex items-center gap-3">
                      <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-200" />
                      <div className="flex-1">
                        {ti < TOP_PICKS && <span className="mb-1 mr-1 inline-block rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] text-white">오늘의 추천</span>}
                        {seasonOf(r.name, nowMonth, season) && <span className={SEASON_TAG} title={"제철 : " + seasonOf(r.name, nowMonth, season)}>제철</span>}
                        {ti < TOP_PICKS && REC_LINE[r.name] && <p className={REC_LINE_CLS}>{REC_LINE[r.name]}</p>}
                        <p className="text-sm font-semibold">{r.name}</p>
                        <Meta r={r} />
                      </div>
                      <button
                        aria-label={on ? "후보에서 빼기" : "후보로 고르기"}
                        onClick={(e) => {
                          e.stopPropagation();
                          const room = 3 - dinner.length; // 결정 메뉴와 합쳐 최대 3개
                          if (on) { setTodayPicks(todayPicks.filter((n) => n !== r.name)); return; }
                          if (room <= 0) { setLimitAsk({ kind: "dinner", items: dinner, incoming: r.name }); return; }
                          if (todayPicks.length >= room) { setLimitAsk({ kind: "todayPick", items: todayPicks, incoming: r.name }); return; }
                          setTodayPicks([...todayPicks, r.name]);
                        }}
                        className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs " + (on ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300 text-transparent")}
                      >
                        ✓
                      </button>
                    </div>
                  </Card>
                );
              })}
              {todayPicks.length > 0 && (
                <div className="sticky bottom-2 grid grid-cols-2 gap-2 pt-1">
                  <Btn ghost onClick={() => needLogin("메뉴를 정하려면 로그인이 필요해요", () => { setDinner([...dinner, ...todayPicks].slice(0, 3)); setTodayPicks([]); setToast(dinner.length ? "결정 메뉴에 더했어요" : "오늘 저녁 메뉴를 정했어요"); })}>바로 정하기</Btn>
                  <Btn onClick={() => needLogin("상대에게 물어보려면 로그인이 필요해요", () => { setAskFor("today"); setAskOpen(true); })}>{todayPicks.length}개 물어보기</Btn>
                </div>
              )}

            </div>
          )}

{askOpen && (
                <div className="absolute inset-0 z-30 flex flex-col bg-black/40" onClick={() => setAskOpen(false)}>
                  <div className="mt-auto space-y-2 rounded-t-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
                    <p className="text-sm font-semibold">{askFor === "today" ? "오늘 저녁" : "주말 밀프렙"} 후보 {askList.length}개 물어보기</p>
                    <p className="text-[11px] text-neutral-500">{askList.join(" · ")}</p>
                    <Btn onClick={() => sendAskAny("공유 창이 열려요 · 카카오톡을 고르면 돼요")}>카카오톡·메신저로 물어보기</Btn>
                    {connected ? (
                      <Btn ghost onClick={() => sendAskAny("물어봤어요 · 답이 오면 알려 드려요")}>OO님에게 물어보기 (앱 알림)</Btn>
                    ) : (
                      <div className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">
                        상대를 초대하면 앱 안에서도 물어볼 수 있어요{" "}
                        <button className="font-semibold text-neutral-800 underline" onClick={() => { setAskOpen(false); go("invite"); }}>초대하기</button>
                      </div>
                    )}
                    <Btn ghost onClick={() => sendAskAny("링크를 복사했어요")}>링크 복사</Btn>
                    <p className="pt-1 text-[11px] text-neutral-400">링크를 받은 사람은 로그인 없이 마음에 드는 걸 고를 수 있어요 [가정]</p>
                  </div>
                </div>
              )}

          {shopSheet && (() => {
            const list = shopSheet === "today" ? dinner.map((n) => TODAY.find((x) => x.name === n)!) : menus;
            const itemsOf = (m: Recipe) => SHOP[m.name] ?? ["재료 1", "재료 2", "재료 3", "양념"];
            const keys = list.flatMap((m) => itemsOf(m).map((it) => m.name + ":" + it));
            const doneN = keys.filter((k) => shop.has(k)).length;
            // 재료별로 합치기 : "대파 1대" + "대파 1대" → "대파 2대" (단위가 같을 때만 더함)
            const num = (s: string) => s.split("/").reduce((a, b, i) => (i === 0 ? Number(b) : a / Number(b)), 0);
            const merged = new Map<string, { qty: { n: number; u: string }[]; raw: string[]; menus: string[]; keys: string[] }>();
            list.forEach((m) => itemsOf(m).forEach((it) => {
              const p = it.match(/^(.+?)\s([\d./]+)\s?([^\s\d()]*)\s*(\(.+\))?$/);
              const name = p ? p[1] : it;
              const row = merged.get(name) ?? { qty: [], raw: [], menus: [], keys: [] };
              if (p) row.qty.push({ n: num(p[2]), u: p[3] });
              row.raw.push(it);
              row.menus.push(m.name);
              row.keys.push(m.name + ":" + it);
              merged.set(name, row);
            }));
            const qtyText = (r: { qty: { n: number; u: string }[]; raw: string[] }) => {
              if (r.qty.length === 0) return "";
              if (r.raw.length === 1) return r.raw[0].replace(/^.+?\s(?=[\d./]+)/, ""); // 하나뿐이면 원래 표기 그대로 (1/2개, (볶음탕용))
              if (r.qty.length === r.raw.length && r.qty.every((q) => q.u === r.qty[0].u)) {
                const s = r.qty.reduce((a, q) => a + q.n, 0);
                return (Number.isInteger(s) ? s : Math.round(s * 100) / 100) + r.qty[0].u;
              }
              return r.qty.map((q) => q.n + q.u).join(" + ");
            };
            const toggleAll = (ks: string[]) => {
              const n = new Set(shop);
              const all = ks.every((k) => n.has(k));
              ks.forEach((k) => (all ? n.delete(k) : n.add(k)));
              setShop(n);
            };
            return (
              <div className="absolute inset-0 z-30 flex flex-col bg-black/40" onClick={() => setShopSheet(null)}>
                <div className="mt-auto max-h-[80%] overflow-y-auto rounded-t-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">장보기 · {shopSheet === "today" ? "오늘 저녁" : "주말 밀프렙"} 결정 메뉴 {list.length}개</p>
                    <button className="text-xs text-neutral-400" onClick={() => setShopSheet(null)}>닫기</button>
                  </div>
                  <p className="mt-0.5 text-[11px] text-neutral-500">{list.map((m) => m.name).join(" + ")} · {doneN}/{keys.length} 담음</p>
                  <div className="mt-3 flex gap-1.5">
                    {([["item", "재료별"], ["menu", "메뉴별"]] as const).map(([k, l]) => (
                      <button key={k} onClick={() => setShopView(k)} className={"rounded-full px-3 py-1 text-xs " + (shopView === k ? "bg-neutral-800 text-white" : "border border-neutral-300 text-neutral-500")}>{l}</button>
                    ))}
                  </div>
                  {shopView === "item" ? (
                    <div className="mt-2">
                      {[...merged.entries()].map(([name, r]) => {
                        const on = r.keys.every((k) => shop.has(k));
                        return (
                          <label key={name} className="flex items-start gap-2 py-1.5 text-sm">
                            <input type="checkbox" className="mt-1" checked={on} onChange={() => toggleAll(r.keys)} />
                            <span className="flex-1">
                              <span className={on ? "text-neutral-400 line-through" : ""}>{name} {qtyText(r)}</span>
                              {r.menus.length > 1 && <span className="block text-[11px] text-neutral-400">{r.menus.join(" · ")}</span>}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-2 space-y-3">
                      {list.map((m) => (
                        <div key={m.name}>
                          <p className="text-[11px] text-neutral-400">{m.name}</p>
                          {itemsOf(m).map((it) => {
                            const k = m.name + ":" + it;
                            return (
                              <label key={k} className="flex items-center gap-2 py-1 text-sm">
                                <input type="checkbox" checked={shop.has(k)} onChange={() => toggle(shop, setShop, k)} />
                                <span className={shop.has(k) ? "text-neutral-400 line-through" : ""}>{it}</span>
                              </label>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="mt-3 text-[11px] text-neutral-400">예시 재료 · 같은 재료는 합쳐서 보여요 · 두 사람이 같은 체크 상태를 봄</p>
                </div>
              </div>
            );
          })()}

          {tab === "weekend" && (
            <div className="space-y-3">
              {stage === "none" && (
                <>
                  <div>
                    <div className="flex items-baseline justify-between">
                      <p className="text-sm font-semibold">이번 주말에 넉넉히 만들 메뉴</p>
                      <p className="text-[11px] text-neutral-400">{WEEKEND.length}개</p>
                    </div>
                    <p className="mt-0.5 text-[11px] text-neutral-400">1시간 안 · 얼려 둘 수 있어요 · 동그라미로 최대 3개 골라 정하거나 물어봐요</p>
                  </div>
                  {fewMenus !== "many" && (
                    <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">
                      {fewMenus === "few" ? "두 사람에게 맞는 메뉴가 적어서 제철·쿨타임 조건을 조금 풀었어요" : "두 사람에게 맞는 주말 메뉴가 아직 없어요 · 못 먹는 것을 줄이면 더 보여요"}
                    </p>
                  )}
                  {(fewMenus === "none" ? [] : fewMenus === "few" ? WEEKEND.slice(0, 2) : WEEKEND).map((r, i) => {
                    const on = picks.includes(i);
                    return (
                      <Card key={r.name} selected={on} onClick={() => openRecipe(r)}>
                        <div className="flex items-center gap-3">
                          <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-200" />
                          <div className="flex-1">
                            {i < WEEKEND_TOP && <span className="mb-1 mr-1 inline-block rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] text-white">이번 주말 추천</span>}
                            {seasonOf(r.name, nowMonth, season) && <span className={SEASON_TAG} title={"제철 : " + seasonOf(r.name, nowMonth, season)}>제철</span>}
                            {i < WEEKEND_TOP && REC_LINE[r.name] && <p className={REC_LINE_CLS}>{REC_LINE[r.name]}</p>}
                            <p className="text-sm font-semibold">{r.name}</p>
                            <Meta r={r} />
                          </div>
                          <button
                            aria-label={on ? "후보에서 빼기" : "후보로 고르기"}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (on) { setPicks(picks.filter((x) => x !== i)); return; }
                              if (picks.length >= 3) { setLimitAsk({ kind: "weekendPick", items: picks.map((x) => WEEKEND[x].name), incoming: r.name }); return; }
                              setPicks([...picks, i]);
                            }}
                            className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs " + (on ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300 text-transparent")}
                          >
                            ✓
                          </button>
                        </div>
                      </Card>
                    );
                  })}
                  {picks.length > 0 && (
                    <div className="sticky bottom-2 grid grid-cols-2 gap-2 pt-1">
                      <Btn ghost onClick={() => needLogin("이번 주 메뉴를 저장하려면 로그인이 필요해요", () => { setMenus(picks.map((i) => WEEKEND[i])); setActive(0); setMadeBy({}); setEatenBy({}); setDoneBy({}); setShop(new Set()); setStage("confirmed"); setPicks([]); setToast((picks.length > 1 ? `${picks.length}개로 정했어요 · 각각 적은 양` : "이번 주말 메뉴를 정했어요") + (shop.size ? " · 지난 장보기 체크를 비웠어요" : "")); })}>바로 정하기</Btn>
                      <Btn onClick={() => needLogin("상대에게 물어보려면 로그인이 필요해요", () => { setAskFor("weekend"); setAskOpen(true); })}>{picks.length}개 물어보기</Btn>
                    </div>
                  )}
                  <p className="text-center text-[11px] text-neutral-400">마음에 드는 게 없으면? (PRD 미정)</p>
                </>
              )}
              {stage === "sent" && (
                <Card>
                  <p className="text-sm font-semibold">상대가 고르는 중이에요</p>
                  <p className="text-xs text-neutral-500">{(weekendAsked.length ? weekendAsked : WEEKEND.slice(0, WEEKEND_TOP).map((r) => r.name)).join(" · ")}</p>
                  <button className="mt-1 text-[11px] text-neutral-500 underline" onClick={() => setToast("링크를 복사했어요")}>링크 다시 복사</button>
                  <div className="mt-3 space-y-2">
                    <Btn onClick={() => { const n = weekendAsked[0] ?? WEEKEND[1].name; setMenus([WEEKEND.find((r) => r.name === n)!]); setActive(0); setStage("confirmed"); setToast(n + "을(를) 골랐어요 (예시)"); }}>[예시] 상대가 골랐다고 치기</Btn>
                    <Btn ghost onClick={() => { setStage("none"); }}>메신저로 답 받았어요 · 내가 대신 고르기</Btn>
                  </div>
                </Card>
              )}
              {(stage === "confirmed" || stage === "cooked") && (
                <>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[11px] text-neutral-400">주말 밀프렙 · 결정 메뉴 {menus.length}개 · {stage === "cooked" ? "다 만들었어요" : `${menus.filter((m) => isDone(m)).length}/${menus.length} 완료`}</p>
                      <p className="text-sm font-semibold">이번 주말에 만들어요</p>
                    </div>
                    <button className="rounded-lg bg-neutral-800 px-3 py-1.5 text-xs text-white" onClick={() => setShopSheet("weekend")}>장보기</button>
                  </div>
                  <div
                    onScroll={(e) => {
                      const el = e.currentTarget;
                      const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
                      setActive(Math.round(el.scrollLeft / (w + 8)));
                    }}
                    className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1"
                  >
                    {menus.map((m, i) => {
                      const mk = madeBy[m.name] ?? 0;
                      const et = eatenBy[m.name] ?? 0;
                      return (
                        <div key={m.name} className={"relative w-[85%] shrink-0 snap-center rounded-xl border bg-white p-3 " + (active === i ? "border-neutral-800" : "border-neutral-200")}>
                          {stage === "confirmed" && !isDone(m) && (
                            <button
                              aria-label={m.name + " 빼기"}
                              onClick={() => {
                                const next = menus.filter((x) => x.name !== m.name);
                                const prevMenus = menus, prevShop = shop, prevStage = stage;
                                setMenus(next); setActive(0); setShop(new Set());
                                if (next.length === 0) setStage("none");
                                undoToast(m.name + "을(를) 뺐어요", () => { setMenus(prevMenus); setShop(prevShop); setStage(prevStage); });
                              }}
                              className="absolute right-1.5 top-1.5 z-10 h-8 w-8 rounded-full text-base leading-none text-neutral-400"
                            >×</button>
                          )}
                          <button onClick={() => openRecipe(m)} className="w-full pr-8 text-left">
                            <p className="text-[11px] text-neutral-400">{i + 1} / {menus.length} · 정했어요</p>
                            <p className="font-semibold">{m.name} ›</p>
                            <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-neutral-500">
                              {[m.time, m.pot, servingOf(m), "냉동 ○"].map((t) => <span key={t} className="rounded bg-neutral-100 px-1.5 py-0.5">{t}</span>)}
                            </div>
                            <p className="mt-2 text-xs text-neutral-500">{isDone(m) ? `다 만들었어요 ✓ · 담아 둔 ${mk}번 · 꺼내 먹은 ${et}번` : "아직 안 만들었어요"}</p>
                          </button>
                        </div>
                      );
                    })}
                    {stage === "confirmed" && menus.length < 3 && (
                      <button
                        onClick={() => setActive(menus.length)}
                        className={"flex w-[85%] shrink-0 snap-center flex-col items-center justify-center rounded-xl border border-dashed p-3 text-sm text-neutral-500 " + (active === menus.length ? "border-neutral-800" : "border-neutral-300")}
                      >
                        + 하나 더 만들기
                        <span className="mt-1 text-[11px] text-neutral-400">최대 3개 · 여러 개면 각각 적은 양 · 아래에서 골라요</span>
                      </button>
                    )}
                  </div>
                  <div className="flex justify-center gap-1">
                    {Array.from({ length: menus.length + (stage === "confirmed" && menus.length < 3 ? 1 : 0) }, (_, i) => (
                      <span key={i} className={"h-1.5 w-1.5 rounded-full " + (active === i ? "bg-neutral-800" : "bg-neutral-300")} />
                    ))}
                  </div>
                  {stage === "confirmed" && (
                    <>
                      <div className="space-y-2">
                        <div className="flex items-end justify-between">
                          <p className="text-sm font-semibold">{active < menus.length ? "다른 메뉴로 바꾸기 · " + menus[active].name : "하나 더 고르기"}</p>
                          <p className="text-[11px] text-neutral-400">두 사람 입맛·제철 기준</p>
                        </div>
                        {WEEKEND.filter((r) => !menus.some((m) => m.name === r.name)).map((r) => (
                          <div key={r.name} className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3">
                            <button onClick={() => openRecipe(r)} className="flex flex-1 items-center gap-3 text-left">
                              <div className="h-12 w-12 shrink-0 rounded-lg bg-neutral-200" />
                              <div className="flex-1">
                                <p className="text-sm font-semibold">{r.name}</p>
                                <Meta r={r} />
                              </div>
                            </button>
                            <button
                              onClick={() => {
                                const next = [...menus];
                                if (active < menus.length) {
                                  const old = menus[active].name;
                                  setDoneBy((d) => ({ ...d, [old]: false }));
                                  next[active] = r;
                                }
                                else next.push(r);
                                setMenus(next);
                                setToast((active < menus.length ? r.name + "(으)로 바꿨어요" : r.name + "도 만들어요 · 각각 적은 양") + (shop.size ? " · 겹치는 재료는 체크를 남겼어요" : "") + (connected ? " · 상대에게도 보여요" : ""));
                              }}
                              className="shrink-0 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs"
                            >
                              {active < menus.length ? "바꾸기" : "추가"}
                            </button>
                          </div>
                        ))}
                        <p className="text-[11px] text-neutral-400">바꾸면 장보기 목록도 새 메뉴로 바뀌어요 · 위 [장보기]에서 봐요</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">다 만들었다면, 몇 번 먹을 만큼 담아 뒀어요?</p>
                        <p className="text-[11px] text-neutral-400">두 사람이 함께 한 번 먹는 양이 1번이에요 · 냉장·냉동 모두 세요</p>
                      </div>
                      {menus.map((m) => {
                        const mk = madeBy[m.name] ?? 0;
                        return doneBy[m.name] ? (
                          <div key={m.name} className="flex items-center justify-between rounded-lg border border-neutral-200 p-2 text-xs">
                            <span><b>{m.name}</b> · 다 만들었어요 ✓ {mk}번</span>
                            <button className="text-[11px] text-neutral-500 underline" onClick={() => setDoneBy({ ...doneBy, [m.name]: false })}>고치기</button>
                          </div>
                        ) : (
                          <div key={m.name} className="flex items-center gap-2 rounded-lg bg-neutral-100 p-2 text-xs">
                            <span className="flex-1">{m.name}</span>
                            <Stepper value={mk} min={0} max={8} onChange={(v) => setMadeBy({ ...madeBy, [m.name]: v })} />
                            <button
                              disabled={mk === 0}
                              onClick={() => {
                                const next = { ...doneBy, [m.name]: true };
                                setDoneBy(next);
                                if (menus.every((x) => next[x.name])) { setStage("cooked"); setActive(0); setToast("다 만들었어요! 오늘 저녁 탭에서 꺼내 먹을 때 눌러요"); }
                                else setToast(m.name + " 완료 · " + mk + "번 먹을 만큼 담아 뒀어요");
                              }}
                              className="shrink-0 rounded-lg bg-neutral-800 px-3 py-1.5 text-white disabled:bg-neutral-200 disabled:text-neutral-400"
                            >
                              완료
                            </button>
                          </div>
                        );
                      })}
                    </>
                  )}
                  {stage === "cooked" && (
                    <Card>
                      <p className="text-sm font-semibold">이번 주 밀프렙 끝</p>
                      <p className="text-xs text-neutral-500">담아 둔 {made}번 중 {eaten}번 꺼내 먹었어요 · 오늘 저녁 탭 맨 위에서 기록해요</p>
                      <p className="mt-2 text-[11px] text-neutral-400">다음 주 후보는 한 주가 시작되면 열려요 (시작 요일 미정)</p>
                    </Card>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    ),

    recipe: recipeMissing ? (
      // S9 : 없거나 비공개인 레시피 (링크로 들어왔을 때 등)
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="레시피" onBack={back} />
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
          <p className="font-semibold">레시피를 찾을 수 없어요</p>
          <p className="text-xs text-neutral-500">지워졌거나 아직 공개되지 않은 레시피예요</p>
        </div>
      </div>
    ) : recipe ? (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={recipe.kind === "today" ? "오늘 저녁 레시피" : recipe.kind === "weekend" ? "주말 밀프렙 레시피" : "제철 레시피"} onBack={back} />
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <Box label="완성 사진" h="h-44" />
          <div>
            <p className="text-lg font-semibold">{recipe.name}</p>
            <Meta r={recipe} />
          </div>
          <div className="rounded-lg bg-neutral-100 p-2 text-[11px] text-neutral-600">
            <p className="font-semibold text-neutral-800">들어 있는 알레르기 : 달걀, 대두, 밀 (예시)</p>
            <p className="mt-0.5">알레르기 재료는 확인용 안내예요. 최종 확인은 직접 해 주세요</p>
          </div>
          <div>
            <p className="mb-1 text-sm font-semibold">재료{recipe.serving ? ` (${recipe.serving})` : ""}</p>
            <Box label="재료 목록" h="h-20" />
          </div>
          <div>
            <p className="mb-1 text-sm font-semibold">만드는 법</p>
            <div className="space-y-2">{[1, 2, 3, 4].map((n) => <Box key={n} label={"단계 " + n} h="h-12" />)}</div>
          </div>
          {recipe.kind === "weekend" && (
            <div>
              <p className="mb-1 text-sm font-semibold">보관·해동</p>
              <Box label="냉장 며칠 · 냉동 몇 주 · 데우는 방법" h="h-14" />
            </div>
          )}
          <p className="text-[11px] text-neutral-400">{recipe.kind === "season" ? "출처 : " + (recipe.src ?? "농촌진흥청 국립식량과학원 농식품 올바로") + " (원문)" : "출처 : 식품의약품안전처 레시피 DB를 우리 기준으로 고쳐 씀"}</p>
        </div>
        {recipe.kind === "today" || (recipe.kind === "weekend" && stage === "none") ? (
          <div className="flex shrink-0 gap-2 p-4">
            <button
              aria-label={scraps.includes(recipe.name) ? "스크랩 빼기" : "스크랩"}
              onClick={() => needLogin("스크랩한 레시피를 모아 보려면 로그인이 필요해요", () => {
                const on = scraps.includes(recipe.name);
                setScraps(on ? scraps.filter((n) => n !== recipe.name) : [...scraps, recipe.name]);
                setToast(on ? "스크랩을 뺐어요" : "스크랩했어요 · 프로필에서 모아 봐요");
              })}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white text-lg text-neutral-700"
            >
              {scraps.includes(recipe.name) ? "★" : "☆"}
            </button>
            <div className="flex-1">
              {recipe.kind === "today" && dinner.includes(recipe.name) ? (
                <Btn ghost disabled>결정 메뉴 ✓</Btn>
              ) : (
                <Btn ghost onClick={() => needLogin("메뉴를 정하려면 로그인이 필요해요", () => {
                  if (recipe.kind === "weekend") {
                    setMenus([recipe]); setActive(0); setMadeBy({}); setEatenBy({}); setDoneBy({}); setShop(new Set()); setPicks([]); setStage("confirmed");
                    setToast("이번 주말 메뉴로 정했어요 · 주말 밀프렙 맨 위에 보여요");
                    return;
                  }
                  if (dinner.length >= 3) { setLimitAsk({ kind: "dinner", items: dinner, incoming: recipe.name }); return; }
                  setDinner([...dinner, recipe.name]);
                  setTodayPicks(todayPicks.filter((n) => n !== recipe.name));
                  setToast("오늘 저녁 메뉴로 정했어요 · 홈 맨 위에 보여요");
                })}>바로 정하기</Btn>
              )}
            </div>
            <div className="flex-1">
              <Btn onClick={() => needLogin("상대에게 물어보려면 로그인이 필요해요", () => { setRecipeAsk(true); setShareOpen(true); })}>물어보기</Btn>
            </div>
          </div>
        ) : (
        <div className="flex shrink-0 gap-2 p-4">
          <button
            aria-label={scraps.includes(recipe.name) ? "스크랩 빼기" : "스크랩"}
            onClick={() => needLogin("스크랩한 레시피를 모아 보려면 로그인이 필요해요", () => {
              const on = scraps.includes(recipe.name);
              setScraps(on ? scraps.filter((n) => n !== recipe.name) : [...scraps, recipe.name]);
              setToast(on ? "스크랩을 뺐어요" : "스크랩했어요 · 프로필에서 모아 봐요");
            })}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white text-lg text-neutral-700"
          >
            {scraps.includes(recipe.name) ? "★" : "☆"}
          </button>
          <div className="flex-1">
            <Btn onClick={() => needLogin("공유하려면 로그인이 필요해요", () => { setRecipeAsk(false); setShareOpen(true); })}>공유하기</Btn>
          </div>
        </div>
        )}
        {shareOpen && (
          <div className="absolute inset-0 z-30 flex flex-col bg-black/40" onClick={() => setShareOpen(false)}>
            <div className="mt-auto space-y-2 rounded-t-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
              <p className="text-sm font-semibold">{recipe.name} {recipeAsk ? "물어보기" : "공유하기"}</p>
              {recipeAsk && <p className="text-[11px] text-neutral-500">{recipe.kind === "weekend" ? "상대가 고르면 주말 밀프렙 맨 위에 보여요" : "상대가 좋아요·별로예요로 답하면 홈 맨 위에 보여요"}</p>}
              {recipeAsk && <Btn onClick={() => { setShareOpen(false); askRecipe("공유 창이 열려요 · 카카오톡을 고르면 돼요"); }}>카카오톡·메신저로 물어보기</Btn>}
              {connected ? (
                <Btn ghost={recipeAsk} onClick={() => { setShareOpen(false); if (recipeAsk) askRecipe("물어봤어요 · 답이 오면 알려 드려요"); else setToast("OO님에게 보냈어요"); }}>{recipeAsk ? "OO님에게 물어보기 (앱 알림)" : "OO님에게 보내기 (앱 알림)"}</Btn>
              ) : (
                <div className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">
                  상대를 초대하면 앱 안에서 바로 보낼 수 있어요{" "}
                  <button className="font-semibold text-neutral-800 underline" onClick={() => { setShareOpen(false); go("invite"); }}>초대하기</button>
                </div>
              )}
              {!recipeAsk && <Btn ghost onClick={() => { setShareOpen(false); setToast("공유 창이 열려요 · 카카오톡을 고르면 돼요"); }}>카카오톡·메신저로 링크 보내기</Btn>}
              <Btn ghost onClick={() => { setShareOpen(false); if (recipeAsk) askRecipe("링크를 복사했어요"); else setToast("링크를 복사했어요"); }}>링크 복사</Btn>
              <p className="pt-1 text-[11px] text-neutral-400">링크를 받은 사람은 로그인 없이 레시피를 볼 수 있어요 [가정]</p>
            </div>
          </div>
        )}
      </div>
    ) : null,

    review: (
      <div className="flex flex-1 flex-col">
        <Header title="지난 주말 메뉴" onBack={back} />
        <div className="flex-1 space-y-5 p-4">
          <p className="font-semibold">{menuNames} 어땠어요?</p>
          {(["me", "you"] as const).map((who) => (
            <div key={who} className="space-y-2">
              <p className="text-xs text-neutral-500">{who === "me" ? "나" : partner}</p>
              <div className="grid grid-cols-3 gap-2">
                {["좋아요", "별로예요", "못 먹어요"].map((v) => (
                  <Chip key={v} label={v} on={rating[who] === v} onClick={() => setRating({ ...rating, [who]: v })} />
                ))}
              </div>
            </div>
          ))}
          <Card>
            <p className="mb-2 text-sm">이번 주에 <b>{eaten}번</b> 꺼내 먹었어요. 맞아요? 틀리면 고쳐 주세요</p>
            {fixRows}
          </Card>
          <p className="text-[11px] text-neutral-400">&ldquo;못 먹어요&rdquo;는 못 먹는 목록으로 옮겨요</p>
        </div>
        <div className="grid grid-cols-2 gap-2 p-4">
          <Btn ghost onClick={() => { setReviewed(true); setToast("이번 평가는 건너뛰었어요 · 다시 묻지 않아요"); back(); }}>건너뛰기</Btn>
          <Btn onClick={() => needLogin("평가를 저장하려면 로그인이 필요해요", () => { setReviewed(true); setToast("평가를 남겼어요"); back(); })}>완료</Btn>
        </div>
      </div>
    ),

    shorts: (
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <Header title="랜덤 메뉴" right={bell} />
        <p className="px-4 pt-3 text-center text-xs text-neutral-500">아무 생각 없이 넘겨 보세요 · 괜찮은 게 나올 때까지</p>
        <div
          className="relative flex-1 touch-pan-y select-none overflow-hidden"
          onPointerDown={(e) => setDragX(e.clientX)}
          onPointerUp={(e) => { if (dragX !== null) { const dx = e.clientX - dragX; if (dx < -40) moveRandom(1); if (dx > 40) moveRandom(-1); } setDragX(null); }}
          onPointerLeave={() => setDragX(null)}
        >
          {rOrder.map((pi, i) => {
            const n = rOrder.length;
            const off = ((i - rIdx + n + Math.floor(n / 2)) % n) - Math.floor(n / 2); // 가운데 0, 왼쪽 -1, 오른쪽 +1 (끝과 처음이 이어짐)
            const item = randomPool[pi];
            if (!item) return null;
            const { r } = item;
            const rank = item.tags.length > 0; // 순위 태그(서비스 기록)가 있으면 그걸, 없으면 레시피 정보 태그
            const tags = rank ? item.tags : randomTags(item);
            const center = off === 0;
            return (
              <div
                key={r.name}
                onClick={() => { if (off === -1 || off === 1) moveRandom(off); }}
                className="absolute left-1/2 top-1/2 w-[72%] rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition-all duration-300"
                style={{ transform: `translate(calc(-50% + ${off * 84}%), -50%) scale(${center ? 1 : 0.86})`, opacity: Math.abs(off) > 1 ? 0 : center ? 1 : 0.5, zIndex: center ? 2 : 1, pointerEvents: Math.abs(off) > 1 ? "none" : "auto" }}
              >
                <div className="mb-2 flex min-h-[22px] flex-wrap gap-1">
                  {tags.map((t, ti) => (
                    <span key={t} className={"rounded-full px-2 py-0.5 text-[10px] " + (rank && ti === 0 ? "bg-neutral-800 text-white" : "border border-neutral-400 text-neutral-600")}>{t}</span>
                  ))}
                </div>
                <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-neutral-200 text-[11px] text-neutral-400">완성 사진</div>
                <p className="mt-3 text-[11px] text-neutral-400">{r.kind === "weekend" ? "주말 밀프렙" : r.kind === "season" ? "제철 레시피 (공공데이터 원문)" : "오늘 저녁 · 한 그릇"}</p>
                <p className="text-lg font-semibold">{r.name}</p>
                <Meta r={r} />
                <div className={"mt-4 grid gap-2 " + (r.kind === "season" ? "grid-cols-[auto_1fr] " : "grid-cols-[auto_1fr_1fr] ") + (center ? "" : "pointer-events-none")}>
                  <button
                    aria-label={scraps.includes(r.name) ? "스크랩 빼기" : "스크랩"}
                    onClick={(e) => { e.stopPropagation(); needLogin("스크랩한 레시피를 모아 보려면 로그인이 필요해요", () => { const on = scraps.includes(r.name); setScraps(on ? scraps.filter((x) => x !== r.name) : [...scraps, r.name]); setToast(on ? "스크랩을 뺐어요" : "스크랩했어요 · 프로필에서 모아 봐요"); }); }}
                    className="h-11 w-11 rounded-xl border border-neutral-300 text-lg"
                  >
                    {scraps.includes(r.name) ? "★" : "☆"}
                  </button>
                  {r.kind !== "season" && <Btn ghost onClick={() => needLogin("상대에게 물어보려면 로그인이 필요해요", () => setRandomAsk(r))}>물어보기</Btn>}
                  <Btn onClick={() => openRecipe(r)}>자세히 보기</Btn>
                </div>
              </div>
            );
          })}
        </div>
        {randomAsk && (
          <div className="absolute inset-0 z-30 flex flex-col bg-black/40" onClick={() => setRandomAsk(null)}>
            <div className="mt-auto space-y-2 rounded-t-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
              <p className="text-sm font-semibold">{randomAsk.name} 물어보기</p>
              <p className="text-[11px] text-neutral-500">{randomAsk.kind === "weekend" ? "상대가 고르면 주말 밀프렙 맨 위에 보여요" : "상대가 좋아요·별로예요로 답하면 홈 맨 위에 보여요"}</p>
              <Btn onClick={() => askFromRandom(randomAsk, "공유 창이 열려요 · 카카오톡을 고르면 돼요")}>카카오톡·메신저로 물어보기</Btn>
              {connected ? (
                <Btn ghost onClick={() => askFromRandom(randomAsk, "물어봤어요 · 답이 오면 알려 드려요")}>OO님에게 물어보기 (앱 알림)</Btn>
              ) : (
                <div className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">
                  상대를 초대하면 앱 안에서 바로 보낼 수 있어요{" "}
                  <button className="font-semibold text-neutral-800 underline" onClick={() => { setRandomAsk(null); go("invite"); }}>초대하기</button>
                </div>
              )}
              <Btn ghost onClick={() => askFromRandom(randomAsk, "링크를 복사했어요")}>링크 복사</Btn>
            </div>
          </div>
        )}
        <div className="shrink-0 space-y-2 px-4 pb-4">
          <p className="text-center text-[11px] text-neutral-400">좌우로 넘겨 보세요 · 못 먹는 것·알레르기 메뉴는 안 나와요</p>
        </div>
      </div>
    ),

    records: (() => {
      // 예시 기록 (금융 앱 거래내역처럼 날짜별 타임라인). 요일은 날짜로 계산함
      type Rec = { d: string; t: string; kind: "today" | "weekend"; label: string; menu: string; sub: string; right: string };
      const REC: Rec[] = [
        { d: "2026-12-07", t: "19:10", kind: "today", label: "오늘 저녁 결정", menu: "콩나물 김치국", sub: "OO님에게 물어보고 정함", right: "결정" },
        { d: "2026-12-06", t: "19:30", kind: "weekend", label: "꺼내 먹음", menu: "소고기 장조림", sub: "남은 3번", right: "+1" },
        { d: "2026-12-05", t: "15:40", kind: "weekend", label: "다 만듦", menu: "소고기 장조림", sub: "냉장·냉동에 담아 둠", right: "4번 담음" },
        { d: "2026-12-05", t: "10:20", kind: "weekend", label: "장보기 끝", menu: "소고기 장조림", sub: "재료 5개 모두 담음", right: "5/5" },
        { d: "2026-12-04", t: "21:00", kind: "weekend", label: "주말 메뉴 결정", menu: "소고기 장조림", sub: "OO님이 고름", right: "결정" },
        { d: "2026-12-04", t: "20:15", kind: "weekend", label: "평가", menu: "닭개장", sub: "나 좋아요 · OO님 좋아요", right: "👍👍" },
        { d: "2026-12-04", t: "19:20", kind: "weekend", label: "꺼내 먹음", menu: "닭개장", sub: "3번 다 먹었어요", right: "+1" },
        { d: "2026-12-03", t: "18:50", kind: "today", label: "오늘 저녁 결정", menu: "참치 김치볶음밥", sub: "바로 정함", right: "결정" },
        { d: "2026-12-02", t: "19:40", kind: "weekend", label: "꺼내 먹음", menu: "닭개장", sub: "남은 1번", right: "+1" },
        { d: "2026-11-30", t: "19:05", kind: "weekend", label: "꺼내 먹음", menu: "닭개장", sub: "남은 2번", right: "+1" },
        { d: "2026-11-28", t: "16:00", kind: "weekend", label: "다 만듦", menu: "닭개장", sub: "냉장·냉동에 담아 둠", right: "3번 담음" },
      ];
      const list = REC.filter((r) => recFilter === "all" || r.kind === recFilter);
      const days = [...new Set(list.map((r) => r.d))];
      const dayLabel = (d: string) => {
        const [y, m, dd] = d.split("-").map(Number);
        const w = "일월화수목금토"[new Date(y, m - 1, dd).getDay()];
        return `${m}월 ${dd}일 (${w})`;
      };
      const eatN = REC.filter((r) => r.label === "꺼내 먹음").length;
      const todayN = REC.filter((r) => r.label === "오늘 저녁 결정").length;
      const prepN = REC.filter((r) => r.label === "다 만듦").length;
      return (
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header title="기록" right={bell} />
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 pb-2">
              <p className="text-[11px] text-neutral-400">최근 2주 · 우리 집</p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                {[["오늘 저녁", todayN + "번 정함"], ["주말 밀프렙", prepN + "번 만듦"], ["꺼내 먹음", eatN + "번"]].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-neutral-100 py-2.5">
                    <p className="text-[11px] text-neutral-500">{k}</p>
                    <p className="text-sm font-semibold">{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-1.5">
                {([["all", "전체"], ["today", "오늘 저녁"], ["weekend", "주말 밀프렙"]] as const).map(([k, l]) => (
                  <button key={k} onClick={() => setRecFilter(k)} className={"rounded-full px-3 py-1 text-xs " + (recFilter === k ? "bg-neutral-800 text-white" : "border border-neutral-300 text-neutral-500")}>{l}</button>
                ))}
              </div>
            </div>
            {days.map((d) => (
              <div key={d}>
                <p className="sticky top-0 bg-neutral-50 px-4 py-1.5 text-xs font-semibold text-neutral-500">{dayLabel(d)}</p>
                {list.filter((r) => r.d === d).map((r, i) => (
                  <div key={i} className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3">
                    <span className="w-9 shrink-0 text-[11px] text-neutral-400">{r.t}</span>
                    <span className={"flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] " + (r.kind === "today" ? "bg-neutral-200 text-neutral-600" : "bg-neutral-800 text-white")}>{r.kind === "today" ? "저녁" : "주말"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{r.menu}</p>
                      <p className="truncate text-[11px] text-neutral-500">{r.label} · {r.sub}</p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold">{r.right}</span>
                  </div>
                ))}
              </div>
            ))}
            <p className="py-4 text-center text-[11px] text-neutral-400">예시 기록 · 최근 4주 주말 메뉴는 후보에서 빠짐 (쿨타임)</p>
          </div>
        </div>
      );
    })(),

    profile: (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="프로필" right={bell} />
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <Card onClick={() => go("avatar")}>
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-300 text-[10px] text-neutral-600">{avatar ?? "기본"}</div>
              <div className="flex-1">
                <p className="font-semibold">{nick || "이름 없음"}</p>
                <p className="text-xs text-neutral-500">이미지·부르는 이름 고르기 ›</p>
              </div>
            </div>
          </Card>
          {guest && (
            <Card>
              <p className="text-sm font-semibold">비회원으로 쓰는 중이에요</p>
              <p className="mt-1 text-xs text-neutral-500">입맛은 이 기기에만 저장돼요. 로그인하면 그대로 가져가요</p>
              <div className="mt-2"><Btn onClick={() => needLogin("로그인하면 고른 메뉴와 기록이 저장되고, 상대와 함께 쓸 수 있어요", () => {})}>로그인·회원가입</Btn></div>
            </Card>
          )}
          <Card>
            <p className="text-sm font-semibold">스크랩한 레시피 ({scraps.length})</p>
            {scraps.length === 0 ? (
              <p className="mt-1 text-xs text-neutral-500">레시피 화면에서 ☆ 스크랩을 누르면 여기에 쌓여요</p>
            ) : (
              <div className="mt-2 space-y-1.5">
                {scraps.map((n) => {
                  const r = [...TODAY, ...WEEKEND].find((x) => x.name === n);
                  return (
                    <button key={n} onClick={() => r && openRecipe(r)} className="flex w-full items-center gap-2 rounded-lg bg-neutral-100 p-2 text-left text-xs">
                      <span className="h-8 w-8 shrink-0 rounded bg-neutral-300" />
                      <span className="flex-1">{n}</span>
                      <span className="text-neutral-400">›</span>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
          <Card onClick={() => go("onb1")}>
            <p className="text-sm font-semibold">내 입맛 ›</p>
            <p className="text-xs text-neutral-500">좋아하는 메뉴 {likes.size}개 · 못 먹는 것 {mine.size}개</p>
            <p className="mt-1 text-[11px] text-neutral-400">상대 칸도 고칠 수 있지만 본인 입력이 우선</p>
          </Card>
          <Card>
            <p className="text-sm font-semibold">우리 집</p>
            {connected ? (
              <p className="text-xs text-neutral-500">상대와 연결됨 (2/2)</p>
            ) : (
              <div className="mt-2 space-y-2">
                <p className="text-xs text-neutral-500">아직 혼자예요 (1/2)</p>
                <Btn onClick={() => needLogin("상대를 초대하려면 로그인이 필요해요", () => go("invite"))}>초대 링크·코드 보기</Btn>
                <Btn ghost onClick={() => needLogin("우리 집에 들어가려면 로그인이 필요해요", () => go("code"))}>받은 초대 코드 입력</Btn>
              </div>
            )}
            <p className="mt-2 text-[11px] text-neutral-400">연결 끊기는 다음 단계</p>
          </Card>
          {!guest && (
            <div className="space-y-1 pt-2 text-center">
              <div className="flex justify-center gap-4 text-xs text-neutral-500">
                <button className="underline" onClick={() => { setToast("로그아웃했어요"); setScreen("login"); setHistory([]); }}>로그아웃</button>
                <button className="underline" onClick={() => setLeaveAsk(true)}>탈퇴하기</button>
              </div>
              <p className="text-[11px] text-neutral-400">탈퇴하면 내 입맛·스크랩이 지워져요 · 우리 집 기록은 “떠난 사람”으로 상대에게 남아요</p>
            </div>
          )}
        </div>
      </div>
    ),

    season: (
      <div className="flex min-h-0 flex-1 flex-col">
        <Header title="제철 식재료" right={bell} />
        <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-neutral-200 bg-white px-3 py-2">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <button key={m} id={"season-m-" + m} onClick={() => setSeasonMonth(m)} className={"shrink-0 rounded-full px-3 py-1 text-xs " + (seasonMonth === m ? "bg-neutral-800 font-semibold text-white" : "bg-neutral-100 text-neutral-500")}>
              {m}월
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          <div>
            <p className="text-sm font-semibold">{seasonMonth}월 제철 식재료</p>
            <p className="text-[11px] text-neutral-400">재료를 누르면 그 재료로 만드는 레시피가 나와요 · 레시피가 있는 재료만 보여요</p>
            {allergyWords.length > 0 && <p className="text-[11px] text-neutral-500">고른 알레르기와 관련된 재료는 빼고 보여 드려요</p>}
          </div>
          {season.error && (
            <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">제철 식재료를 불러오지 못했어요 · 잠시 뒤 다시 열어 주세요</p>
          )}
          {([["채소·고기", SEASON[seasonMonth] ?? []], ["수산물", SEAFOOD[seasonMonth] ?? []], ["과일", FRUIT[seasonMonth] ?? []]] as [string, { name: string; recipes: string[] }[]][])
            .map(([label, all]) => [label, all.filter((x) => x.recipes.length > 0 && !blockedIng(x.name))] as const) // 레시피가 있는 재료만 (막다른 화면 방지), 알레르기 관련 재료는 뺌
            .filter(([, items]) => items.length > 0)
            .map(([label, items]) => (
            <div key={label} className="space-y-2">
              <p className="text-xs font-semibold text-neutral-500">{label}</p>
              <div className="grid grid-cols-3 gap-2">
                {items.map(({ name: ing, recipes }) => (
                  <button key={ing} onClick={() => { setSeasonIng(ing); go("seasonList"); }} className="text-left">
                    <div className="flex aspect-square items-center justify-center rounded-xl bg-neutral-200 text-[10px] text-neutral-400">재료 사진</div>
                    <p className="mt-1 text-xs text-neutral-700">{ing}</p>
                    <p className="text-[10px] text-neutral-400">{recipes.length ? "레시피 " + recipes.length : "레시피 준비 중"}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p className="text-[11px] text-neutral-400">출처 : 농촌진흥청 국립식량과학원 농식품 올바로 「이달의 식재료」 · 해양수산부 「이달의 수산물」</p>
        </div>
      </div>
    ),

    askVote: askLink !== "open" ? (
      // 링크로 받은 사람 : 새로 물어봐서 닫힌 링크 / 기간이 지난 링크 (decisions A4·B3)
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="오늘 저녁 뭐 먹을까?" onBack={back} />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          {askLink === "closed" ? (
            <>
              <p className="font-semibold">새 질문이 있어요</p>
              <p className="text-xs text-neutral-500">OO님이 다시 물어봐서 이 질문은 닫혔어요</p>
              <div className="w-full pt-2"><Btn onClick={() => setAskLink("open")}>새 질문 보기</Btn></div>
            </>
          ) : askLink === "answered" ? (
            <>
              <p className="font-semibold">이미 답한 질문이에요</p>
              <p className="text-xs text-neutral-500">답은 한 번만 보낼 수 있어요</p>
            </>
          ) : askLink === "none" ? (
            <p className="font-semibold">질문을 찾을 수 없어요</p>
          ) : askLink === "mine" ? (
            <>
              <p className="font-semibold">내가 보낸 질문이에요</p>
              <p className="text-xs text-neutral-500">상대가 답하면 홈 맨 위 카드에 보여요</p>
            </>
          ) : (
            <>
              <p className="font-semibold">기간이 지난 링크예요</p>
              <p className="text-xs text-neutral-500">오늘 저녁 질문은 다음 날 새벽 4시까지 답할 수 있어요 · OO님에게 다시 물어봐 달라고 해 주세요</p>
            </>
          )}
        </div>
      </div>
    ) : (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="오늘 저녁 뭐 먹을까?" onBack={back} />
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <p className="text-sm font-semibold">OO님이 오늘 저녁 후보 {(asked.length ? asked : TODAY.slice(0, 2).map((r) => r.name)).length}개를 보냈어요</p>
          <p className="text-[11px] text-neutral-500">먹고 싶은 걸 골라 주세요 · 여러 개 골라도 돼요</p>
          {(asked.length ? asked : TODAY.slice(0, 2).map((r) => r.name)).map((n) => {
            const r = TODAY.find((x) => x.name === n)!;
            const on = votes.includes(n);
            return (
              <Card key={n} selected={on} onClick={() => setVotes(on ? votes.filter((v) => v !== n) : [...votes, n])}>
                <div className="flex items-center gap-3">
                  <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-200" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{n}</p>
                    <Meta r={r} />
                  </div>
                  <span className={"shrink-0 rounded-full px-2.5 py-1 text-xs " + (on ? "bg-neutral-800 text-white" : "border border-neutral-300 text-neutral-500")}>{on ? "👍 좋아요" : "좋아요"}</span>
                </div>
              </Card>
            );
          })}
          <p className="text-[11px] text-neutral-400">상대가 보는 화면 예시예요 · 링크로 받으면 로그인 없이 이 질문만 볼 수 있어요 · 답은 한 번, 다음 날 새벽 4시까지</p>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-2 p-4">
          <Btn ghost onClick={() => { setAskReply([]); back(); setToast("답을 보냈어요 · 다른 걸 찾아볼게요"); }}>다 별로예요</Btn>
          <Btn disabled={votes.length === 0} onClick={() => { if (!asked.length) setAsked(TODAY.slice(0, 2).map((r) => r.name)); setAskReply(votes); back(); setToast("답을 보냈어요"); }}>답 보내기</Btn>
        </div>
      </div>
    ),

    notifs: (
      // 알림 목록 (decisions B7) : 상대가 한 일 4가지만, 최신이 위, 최근 2주
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="알림" onBack={back} />
        <div className="flex-1 overflow-y-auto">
          {[
            { d: "오늘", t: "18:12", text: "OO님이 오늘 저녁 질문에 답했어요", sub: "참치 김치볶음밥 좋아요", to: () => { setTab("today"); reset("home"); } },
            { d: "오늘", t: "12:40", text: "OO님이 오늘 저녁 메뉴를 물어봤어요", sub: "후보 2개", to: () => { setAskLink("open"); go("askVote"); } },
            { d: "12월 6일 (토)", t: "10:05", text: "OO님이 이번 주말 메뉴를 정했어요", sub: "무 소고기국", to: () => { setTab("weekend"); reset("home"); } },
            { d: "12월 5일 (금)", t: "21:30", text: "OO님이 레시피를 공유했어요", sub: "닭개장", to: () => { setRecipe(WEEKEND[0]); go("recipe"); } },
          ].map((n, i, arr) => (
            <div key={i}>
              {(i === 0 || arr[i - 1].d !== n.d) && <p className="bg-neutral-100 px-4 py-1.5 text-[11px] text-neutral-500">{n.d}</p>}
              <button onClick={n.to} className="flex w-full items-start gap-3 border-b border-neutral-100 px-4 py-3 text-left">
                <span className="w-10 shrink-0 text-[11px] text-neutral-400">{n.t}</span>
                <span className="flex-1">
                  <span className="block text-sm">{n.text}</span>
                  <span className="block text-[11px] text-neutral-500">{n.sub}</span>
                </span>
                <span className="text-xs text-neutral-400">›</span>
              </button>
            </div>
          ))}
          <p className="p-4 text-center text-[11px] text-neutral-400">최근 2주 알림이에요 · 물어보기·답·주말 메뉴·공유만 알려 드려요</p>
        </div>
      </div>
    ),

    seasonList: (
      <div className="flex min-h-0 flex-1 flex-col">
        <Header title={seasonIng + " 레시피"} onBack={back} />
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          <div className="flex gap-3 rounded-xl bg-neutral-100 p-3">
            <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-300" />
            <div className="flex-1 text-xs text-neutral-500">
              <p className="text-sm font-semibold text-neutral-900">{seasonMonth}월 제철 {seasonIng}</p>
              <p className="mt-1">고르는 법 · 보관법 한 줄 (이달의 식재료 상세)</p>
            </div>
          </div>
          {seasonRecipes.map((n) => (
            <Card key={n} onClick={() => openRecipe({ name: n, time: "", pot: "", serving: "", kind: "season", src: curIng ? srcText(curIng.source) : undefined })}>
              <div className="flex gap-3">
                <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-200" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{n}</p>
                  <p className="mt-1 text-[11px] text-neutral-400">공공데이터 레시피 (원문)</p>
                </div>
              </div>
            </Card>
          ))}
          {seasonRecipes.length === 0 && (
            <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">이 재료 레시피는 준비 중이에요 (식약처 레시피 DB에서 채울 예정)</p>
          )}
          <p className="text-[11px] text-neutral-400">재료·알레르기를 확인한 레시피만 보여요 · 고른 알레르기 재료가 든 레시피는 빼요</p>
          {curIng?.source && <p className="text-[11px] text-neutral-400">출처 : {srcText(curIng.source)}</p>}
        </div>
      </div>
    ),

    avatar: (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="이미지·부르는 이름" onBack={back} />
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {["남자", "여자"].map((g) => (
            <div key={g}>
              <p className="mb-2 text-xs text-neutral-500">{g}</p>
              <div className="grid grid-cols-5 gap-2">
                {LOOKS.map((l) => {
                  const id = g + " " + l;
                  return (
                    <button key={id} onClick={() => setAvatar(id)} className={"flex aspect-square items-center justify-center rounded-full bg-neutral-200 p-1 text-[9px] leading-tight text-neutral-600 " + (avatar === id ? "ring-2 ring-neutral-800" : "")}>
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div>
            <p className="mb-2 text-xs text-neutral-500">부르는 이름</p>
            <div className="flex flex-wrap gap-2">{NAMES.map((n) => <Chip key={n} label={n} on={nick === n} onClick={() => setNick(n)} />)}</div>
            <input value={NAMES.includes(nick) ? "" : nick} onChange={(e) => setNick(e.target.value)} placeholder="애칭 직접 쓰기" className="mt-2 w-full rounded-lg border border-neutral-300 p-2 text-sm" />
          </div>
        </div>
        <div className="p-4"><Btn onClick={back}>저장</Btn></div>
      </div>
    ),
  };

  const jump: [Screen, string][] = [
    ["login", "로그인"], ["onb1", "온보딩 1"], ["onb2", "온보딩 2"], ["invitePrompt", "초대 묻기"], ["invite", "초대 링크"],
    ["code", "코드 입력"], ["home", "홈"], ["review", "평가"], ["shorts", "랜덤 메뉴"], ["season", "제철 식재료"], ["records", "기록"], ["profile", "프로필"], ["avatar", "이미지 고르기"], ["askVote", "상대 : 오늘 저녁 고르기"], ["notifs", "알림"],
  ];

  return (
    <div className={"flex min-h-screen items-center justify-center bg-neutral-100 sm:py-6" + (dark ? " wf-dark" : "")}>
      {/* 3개 넘게 고를 때 : 지금 3개를 보여 주고 그대로 둘지, 하나 빼고 바꿀지 */}
      {limitAsk && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={() => setLimitAsk(null)}>
          <div className="w-full max-w-[390px] space-y-2 rounded-t-2xl bg-white p-5 text-neutral-900 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-semibold">{limitAsk.kind === "dinner" ? "오늘 저녁 결정 메뉴는 최대 3개예요" : "최대 3개까지 고를 수 있어요"}</p>
            <p className="text-sm text-neutral-500">
              {limitAsk.kind === "todayPick" && dinner.length > 0 ? `결정 메뉴 ${dinner.length}개와 합쳐 3개예요. ` : ""}
              <b className="text-neutral-800">{limitAsk.incoming}</b> 넣으려면 하나를 빼 주세요
            </p>
            <div className="space-y-1.5 pt-1">
              {limitAsk.items.map((n) => (
                <div key={n} className="flex items-center gap-3 rounded-lg bg-neutral-100 p-2">
                  <span className="h-9 w-9 shrink-0 rounded-md bg-neutral-300" />
                  <span className="flex-1 text-sm">{n}</span>
                  <button
                    className="shrink-0 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs"
                    onClick={() => {
                      const inc = limitAsk.incoming;
                      if (limitAsk.kind === "todayPick") setTodayPicks(todayPicks.map((x) => (x === n ? inc : x)));
                      if (limitAsk.kind === "weekendPick") { const ni = WEEKEND.findIndex((r) => r.name === inc); setPicks(picks.map((i) => (WEEKEND[i].name === n ? ni : i))); }
                      if (limitAsk.kind === "dinner") { setDinner(dinner.map((x) => (x === n ? inc : x))); setTodayPicks(todayPicks.filter((x) => x !== inc)); }
                      setLimitAsk(null);
                      setToast(`${n} 빼고 ${inc}(으)로 바꿨어요`);
                    }}
                  >
                    빼고 교체
                  </button>
                </div>
              ))}
            </div>
            <div className="pt-1"><Btn ghost onClick={() => setLimitAsk(null)}>지금대로 두기</Btn></div>
          </div>
        </div>
      )}
      {/* 탈퇴 확인 팝업 (decisions A7) */}
      {leaveAsk && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={() => setLeaveAsk(false)}>
          <div className="w-full max-w-[390px] space-y-2 rounded-t-2xl bg-white p-5 text-neutral-900 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-semibold">정말 탈퇴할까요?</p>
            <ul className="list-disc space-y-1 pb-1 pl-5 text-sm text-neutral-600">
              <li>내 계정·입맛·스크랩이 지워져요</li>
              <li>{connected ? "우리 집 기록은 \"떠난 사람\"으로 OO님에게 남고, 내 자리는 비어요" : "혼자 쓰던 우리 집과 기록도 모두 지워져요"}</li>
              <li>같은 계정으로 다시 가입하면 처음부터 시작해요</li>
            </ul>
            <Btn onClick={() => { setLeaveAsk(false); setToast("탈퇴했어요"); setScreen("login"); setHistory([]); }}>탈퇴하기</Btn>
            <button onClick={() => setLeaveAsk(false)} className="w-full py-2 text-sm text-neutral-500">취소</button>
          </div>
        </div>
      )}
      {/* 로그인 필요 팝업 */}
      {loginAsk && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={() => setLoginAsk(null)}>
          <div className="w-full max-w-[390px] space-y-2 rounded-t-2xl bg-white p-5 text-neutral-900 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-semibold">로그인이 필요해요</p>
            <p className="text-sm text-neutral-500">{loginAsk.reason}</p>
            <p className="pb-1 text-[11px] text-neutral-400">지금까지 고른 입맛은 그대로 가져가요</p>
            {(["카카오로 시작하기", "Google로 시작하기"] as const).map((l, i) => (
              <Btn key={l} ghost={i === 1} onClick={() => { const t = loginAsk.then; setGuest(false); setLoginAsk(null); setToast("로그인했어요"); t?.(); }}>{l}</Btn>
            ))}
            <button onClick={() => setLoginAsk(null)} className="w-full py-2 text-sm text-neutral-500">나중에</button>
          </div>
        </div>
      )}
      {/* 테스트용 "상태" 버튼 : PC에서는 휴대폰 틀 밖 오른쪽 위, 휴대폰에서는 오른쪽 아래 */}
      <button onClick={() => setPanel(true)} className="fixed bottom-20 right-3 z-40 rounded-full bg-amber-300 px-3 py-1.5 text-xs font-semibold text-black shadow-lg sm:bottom-auto sm:right-6 sm:top-6">상태</button>
      <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-neutral-50 text-neutral-900 sm:h-[844px] sm:w-[390px] sm:rounded-[2.5rem] sm:border-8 sm:border-neutral-800 sm:shadow-xl wf-bezel">
        {screens[screen]}

        {/* 아래 메뉴 : 앞 3개는 메뉴를 추천하는 영역, 뒤 2개는 관리하는 영역 */}
        {showNav && (
          <nav className="grid shrink-0 grid-cols-5 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)]">
            {([["home", "홈"], ["shorts", "랜덤 메뉴"], ["season", "제철 식재료"], ["records", "기록"], ["profile", "프로필"]] as [Screen, string][]).map(([s, l]) => (
              <button key={s} onClick={() => reset(s)} className={"py-3 text-[11px] " + (s === "records" ? "border-l border-neutral-200 " : "") + (screen === s ? "font-semibold text-neutral-900" : "text-neutral-400")}>
                <div className={"mx-auto mb-1 h-5 w-5 rounded " + (screen === s ? "bg-neutral-800" : "bg-neutral-300")} />
                {l}
              </button>
            ))}
          </nav>
        )}

        {toast && (
          <div className="absolute bottom-24 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-neutral-800 px-4 py-2 text-xs text-white">
            <span>{toast}</span>
            {toastUndo && <button onClick={() => { toastUndo(); setToast(null); setToastUndo(null); }} className="font-semibold underline">되돌리기</button>}
          </div>
        )}


        {panel && (
          <div className="absolute inset-0 z-30 flex flex-col bg-black/40" onClick={() => setPanel(false)}>
            <div className="mt-auto max-h-[80%] space-y-4 overflow-y-auto rounded-t-2xl bg-white p-4 text-sm" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <p className="font-semibold">와이어프레임 상태 (테스트용)</p>
                <button onClick={() => setPanel(false)} className="text-neutral-400">닫기</button>
              </div>
              <div className="space-y-2">
                <label className="flex items-center justify-between"><span>다크 모드</span><input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /></label>
                <label className="flex items-center justify-between"><span>비회원</span><input type="checkbox" checked={guest} onChange={(e) => setGuest(e.target.checked)} /></label>
                <label className="flex items-center justify-between"><span>상대와 연결됨</span><input type="checkbox" checked={connected} onChange={(e) => setConnected(e.target.checked)} /></label>
                <label className="flex items-center justify-between"><span>초대 링크로 들어온 사람</span><input type="checkbox" checked={joiner} onChange={(e) => setJoiner(e.target.checked)} /></label>
                <label className="flex items-center justify-between">
                  <span>링크로 받은 화면</span>
                  <select value={askLink} onChange={(e) => setAskLink(e.target.value as typeof askLink)} className="rounded border px-2 py-1">
                    <option value="open">답하기</option>
                    <option value="closed">새 질문이 있음</option>
                    <option value="expired">기간 지남</option>
                    <option value="answered">이미 답함</option>
                    <option value="none">찾을 수 없음</option>
                    <option value="mine">내가 보낸 질문</option>
                  </select>
                </label>
                <label className="flex items-center justify-between"><span>로그인 실패</span><input type="checkbox" checked={loginError} onChange={(e) => setLoginError(e.target.checked)} /></label>
                <label className="flex items-center justify-between">
                  <span>초대 코드 입력 오류</span>
                  <select value={codeError} onChange={(e) => setCodeError(e.target.value as typeof codeError)} className="rounded border px-2 py-1">
                    <option value="">없음</option>
                    <option value="wrong">틀린 코드</option>
                    <option value="expired">기간 지난 코드</option>
                    <option value="full">이미 2명</option>
                  </select>
                </label>
                <label className="flex items-center justify-between">
                  <span>초대 화면</span>
                  <select value={inviteState} onChange={(e) => setInviteState(e.target.value as typeof inviteState)} className="rounded border px-2 py-1">
                    <option value="code">코드 있음</option>
                    <option value="expired">만료됨</option>
                    <option value="full">2명 다 참</option>
                  </select>
                </label>
                <label className="flex items-center justify-between"><span>상대가 직접 고친 칸 (보기만)</span><input type="checkbox" checked={partnerLocked} onChange={(e) => setPartnerLocked(e.target.checked)} /></label>
                <label className="flex items-center justify-between"><span>레시피 찾을 수 없음</span><input type="checkbox" checked={recipeMissing} onChange={(e) => setRecipeMissing(e.target.checked)} /></label>
                <label className="flex items-center justify-between">
                  <span>후보 개수</span>
                  <select value={fewMenus} onChange={(e) => setFewMenus(e.target.value as typeof fewMenus)} className="rounded border px-2 py-1">
                    <option value="many">넉넉함</option>
                    <option value="few">3개 미만</option>
                    <option value="none">없음</option>
                  </select>
                </label>
                <button onClick={() => { setPanel(false); setToast("저장하지 못했어요. 다시 시도해 주세요"); }} className="w-full rounded border px-2 py-1 text-left">저장 실패 토스트 보기</button>
                <label className="flex items-center justify-between"><span>알림 안 읽음</span><input type="checkbox" checked={!notifSeen} onChange={(e) => setNotifSeen(!e.target.checked)} /></label>
                <label className="flex items-center justify-between"><span>지난주 평가 안 함</span><input type="checkbox" checked={!reviewed} onChange={(e) => setReviewed(!e.target.checked)} /></label>
                <label className="flex items-center justify-between">
                  <span>담아 둔 횟수</span>
                  <select value={made} onChange={(e) => { setMadeBy({ [menus[0].name]: Number(e.target.value) }); setEatenBy({}); setDoneBy({ [menus[0].name]: Number(e.target.value) > 0 }); }} className="rounded border px-2 py-1">
                    {[0, 1, 2, 3].map((n) => <option key={n} value={n}>{n}번</option>)}
                  </select>
                </label>
                <label className="flex items-center justify-between">
                  <span>주말 밀프렙 단계</span>
                  <select value={stage} onChange={(e) => setStage(e.target.value as WeekStage)} className="rounded border px-2 py-1">
                    <option value="none">후보 고르기</option>
                    <option value="sent">상대가 고르는 중</option>
                    <option value="confirmed">결정 (장보기)</option>
                    <option value="cooked">다 만듦</option>
                  </select>
                </label>
              </div>
              <div>
                <p className="mb-2 text-xs text-neutral-500">화면 바로가기</p>
                <div className="flex flex-wrap gap-1.5">
                  {jump.map(([s, l]) => (
                    <button key={s} onClick={() => { reset(s); setPanel(false); }} className="rounded-full border border-neutral-300 px-2.5 py-1 text-xs">{l}</button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-neutral-400">메뉴·레시피·기록은 모두 예시 데이터예요</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
