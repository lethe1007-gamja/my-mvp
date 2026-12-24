// 방문 측정 (GA4, 2026-12-25). 화면을 본 횟수·들어온 곳(UTM)·[시작하기] 누름만 셈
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
