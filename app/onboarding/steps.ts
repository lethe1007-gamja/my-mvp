// 입맛 온보딩 4단계 순서 (2026-12-16 작성자 결정)
// ① 나 · 좋아하는 메뉴 → ② 나 · 못 먹는 것 → ③ 상대 · 좋아하는 메뉴 → ④ 상대 · 못 먹는 것
// 화면은 두 개(/onboarding/likes, /onboarding/avoid)를 쓰고 ?who=me|you 로 누구 차례인지 나눔
// joined=1(초대로 막 들어옴), from=profile(프로필에서 고치러 옴)은 단계를 넘어가도 계속 들고 감

export type Who = "me" | "you";
export type Flow = { joined: boolean; fromProfile: boolean };

export const whoOf = (v: string | string[] | undefined): Who => (v === "you" ? "you" : "me");

export function stepNo(page: "likes" | "avoid", who: Who) {
  return (who === "me" ? 0 : 2) + (page === "likes" ? 1 : 2);
}

export const STEP_TOTAL = 4;

export function stepUrl(page: "likes" | "avoid", who: Who, f: Flow) {
  const q = new URLSearchParams({ who });
  if (f.joined) q.set("joined", "1");
  if (f.fromProfile) q.set("from", "profile");
  return `/onboarding/${page}?${q}`;
}

// 앞 단계 주소 (1단계는 없음)
export function prevUrl(page: "likes" | "avoid", who: Who, f: Flow) {
  if (page === "avoid") return stepUrl("likes", who, f);
  if (who === "you") return stepUrl("avoid", "me", f);
  return f.fromProfile ? "/profile" : undefined;
}

// 머리말 제목 : "1 / 4  좋아하는 메뉴"
export function stepTitle(page: "likes" | "avoid", who: Who) {
  return `${stepNo(page, who)} / ${STEP_TOTAL}  ${page === "likes" ? "좋아하는 메뉴" : "못 먹는 것"}`;
}

// 4단계를 마치거나 상대 칸을 건너뛸 때 갈 곳
// 프로필에서 왔으면 프로필, 상대가 이미 들어와 있거나 예전 쿠키 비회원이면 홈, 아니면 "상대도 초대할까요?" (/onboarding/done)
export function finishUrl(f: Flow, o: { partnerJoined: boolean; guest: boolean }) {
  if (f.fromProfile) return "/profile";
  return o.partnerJoined || o.guest ? "/home" : "/onboarding/done";
}
