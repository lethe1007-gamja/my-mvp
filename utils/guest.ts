// S3 : 비회원 입맛은 브라우저 쿠키에만 저장 (decisions A3). 로그인하면 /auth/callback 에서 자리로 옮기고 지움
export const GUEST_COOKIE = "guest_taste";
// S7 : 초대 링크에서 로그인할 때 코드를 잠깐 적어 둠 (30분)
export const JOIN_COOKIE = "join_code";
// 비회원이 초대하려고 구글·카카오를 연결(가입)할 때 돌아갈 화면을 잠깐 적어 둠 (5분, 2026-12-16)
export const NEXT_COOKIE = "after_login";

export type GuestSeat = { liked: number[]; avoid: number[]; allergens: string[] };
export type GuestTaste = { me: GuestSeat; you: GuestSeat; skipPartner: boolean };

export const emptyGuest = (): GuestTaste => ({
  me: { liked: [], avoid: [], allergens: [] },
  you: { liked: [], avoid: [], allergens: [] },
  skipPartner: false,
});

// 쿠키 글자 → 입맛 (깨졌으면 null)
export function parseGuest(raw: string | undefined): GuestTaste | null {
  if (!raw) return null;
  try {
    const g = JSON.parse(decodeURIComponent(raw)) as Partial<GuestTaste>;
    const seat = (s?: Partial<GuestSeat>): GuestSeat => ({
      liked: Array.isArray(s?.liked) ? s.liked.filter(Number.isInteger) : [],
      avoid: Array.isArray(s?.avoid) ? s.avoid.filter(Number.isInteger) : [],
      allergens: Array.isArray(s?.allergens) ? s.allergens.filter((a) => typeof a === "string") : [],
    });
    return { me: seat(g.me), you: seat(g.you), skipPartner: Boolean(g.skipPartner) };
  } catch {
    return null;
  }
}

// 브라우저에서만 : 읽기·쓰기 (1년 보관)
export function readGuest(): GuestTaste | null {
  const hit = document.cookie.split("; ").find((c) => c.startsWith(GUEST_COOKIE + "="));
  return parseGuest(hit?.slice(GUEST_COOKIE.length + 1));
}
export function writeGuest(g: GuestTaste) {
  document.cookie = `${GUEST_COOKIE}=${encodeURIComponent(JSON.stringify(g))}; path=/; max-age=31536000; samesite=lax`;
}
