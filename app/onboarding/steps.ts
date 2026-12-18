// 입맛 온보딩 순서 (2026-12-18 작성자 결정, 12-16 4단계에서 바꿈)
// 나 : ① 좋아하는 메뉴 → ② 못 먹는 것 → 갈림길 "짝꿍 입맛은 어떻게 할까요?" (/onboarding/done)
//   [초대하기] 짝꿍이 들어와서 직접 고름 / [내가 대신 고를게요] 짝꿍 ① → ② / "나중에 할게요" 홈
// 짝꿍 칸을 대신 고를 때도 2단계로 따로 셈 (1 / 2, 2 / 2)
// 화면은 두 개(/onboarding/likes, /onboarding/avoid)를 쓰고 ?who=me|you 로 누구 차례인지 나눔
// joined=1(초대로 막 들어옴), from=profile(프로필에서 고치러 옴)은 단계를 넘어가도 계속 들고 감

export type Who = "me" | "you";
export type Flow = { joined: boolean; fromProfile: boolean };

export const whoOf = (v: string | string[] | undefined): Who => (v === "you" ? "you" : "me");

export function stepNo(page: "likes" | "avoid") {
  return page === "likes" ? 1 : 2;
}

export const STEP_TOTAL = 2;

export function stepUrl(page: "likes" | "avoid", who: Who, f: Flow) {
  const q = new URLSearchParams({ who });
  if (f.joined) q.set("joined", "1");
  if (f.fromProfile) q.set("from", "profile");
  return `/onboarding/${page}?${q}`;
}

// 앞 단계 주소 (나 1단계는 없음). 짝꿍 1단계는 갈림길로 돌아감
export function prevUrl(page: "likes" | "avoid", who: Who, f: Flow) {
  if (page === "avoid") return stepUrl("likes", who, f);
  if (f.fromProfile) return "/profile";
  return who === "you" ? "/onboarding/done" : undefined;
}

// 머리말 제목 : "1 / 2  좋아하는 메뉴"
export function stepTitle(page: "likes" | "avoid") {
  return `${stepNo(page)} / ${STEP_TOTAL}  ${page === "likes" ? "좋아하는 메뉴" : "못 먹는 것"}`;
}

// 그 사람의 2단계를 마치거나 짝꿍 칸을 건너뛸 때 갈 곳
// 프로필에서 왔으면 프로필. 짝꿍 칸(대신 고르기)을 마치면 홈
// 내 칸을 마치면 : 짝꿍이 이미 들어와 있거나 예전 쿠키 비회원이면 홈, 아니면 갈림길 (/onboarding/done)
export function finishUrl(f: Flow, o: { partnerJoined: boolean; guest: boolean; who: Who }) {
  if (f.fromProfile) return "/profile";
  if (o.who === "you") return "/home";
  return o.partnerJoined || o.guest ? "/home" : "/onboarding/done";
}
