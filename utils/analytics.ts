// 방문 측정 (GA4, 2026-12-25). 화면을 본 횟수·들어온 곳(UTM)·[시작하기] 누름·가입 수만 셈
// 측정 ID는 비밀 값이 아님 (사이트를 열면 누구나 볼 수 있는 번호). 비어 있으면 아무것도 보내지 않음
export const GA_ID: string = "G-D09KRTD1NZ";

// 주소 끝의 비밀 코드는 가림 : 초대 코드·물어보기·공유 링크를 아는 사람은 그 화면을 열 수 있어서 밖으로 보내면 안 됨
export const maskPath = (path: string) => path.replace(/^\/(ask|share|join)\/[^/]+/, "/$1/code");

// 확인용 화면은 세지 않음
export const skipPath = (path: string) => /^\/(wireframe|drafts)/.test(path);

// 보낼 주소 : 주소 뒤 값은 홍보 링크 표시(utm_…)만 남기고 모두 뺌
export function cleanUrl(href: string) {
  const u = new URL(href);
  const keep = new URLSearchParams([...u.searchParams].filter(([k]) => k.startsWith("utm_"))).toString();
  return u.origin + maskPath(u.pathname) + (keep ? "?" + keep : "");
}

// 들어온 곳 : 우리 사이트 주소면 똑같이 가림. 로그인하고 돌아온 것은 새로 들어온 곳이 아니라서 비움
export function cleanReferrer(ref: string, origin: string) {
  if (!ref) return "";
  const u = new URL(ref);
  if (u.origin === origin) return cleanUrl(ref);
  if (/(^|\.)(accounts\.google\.com|kakao\.com|supabase\.co)$/.test(u.hostname)) return "";
  return u.origin + u.pathname;
}

// 가입 표시 쿠키 : /auth/callback 이 적고(값 = google·kakao), 다음 화면의 components/Analytics.tsx 가 sign_up을 한 번 보내고 지움
export const SIGNUP_COOKIE = "signed_up";

// 방금 가입했으면 가입 방법, 아니면 null. 구글·카카오 연결이 1분 안에 처음 생겼을 때만 가입으로 봄
// - 바로 가입·초대 링크로 가입·비회원이 연결해서 가입 모두 여기에 걸림. 다시 로그인하면 연결이 예전에 생긴 것이라 안 셈
export function newMemberMethod(identities: { provider: string; created_at?: string }[] | undefined, now: number) {
  if (!identities?.length) return null;
  const fresh = identities.every((i) => i.created_at && Math.abs(now - Date.parse(i.created_at)) < 60_000);
  return fresh ? identities[0].provider : null;
}
