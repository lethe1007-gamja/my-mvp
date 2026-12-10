// S30 : 프로필 이미지·부르는 이름 (PRD "프로필 화면")
// 이미지 id : m1~m5(남자), f1~f5(여자). 일러스트가 생기면 public/avatars/{id}.png 로 넣고 components/ui.tsx Avatar만 고침
export const LOOKS = ["짧은 머리", "긴 머리", "묶은 머리", "안경", "곱슬 머리"];
export const AVATARS = [
  ...LOOKS.map((label, i) => ({ id: `m${i + 1}`, group: "남자", label })),
  ...LOOKS.map((label, i) => ({ id: `f${i + 1}`, group: "여자", label })),
];
export const NICKNAMES = ["남편", "아내", "남자친구", "여자친구"];
export const NICK_MAX = 10;

export const avatarLabel = (id: string | null | undefined) => AVATARS.find((a) => a.id === id)?.label ?? null;

// 사람을 부르는 말 : 한글로 끝나면 그대로("남편"), 아니면 "님"을 붙임("sun" → "sun님"). 영어 이름은 받침을 알 수 없어서 (2026-12-11)
export function callName(name: string | null | undefined) {
  const n = name?.trim() || "상대";
  return isHangul(n.charCodeAt(n.length - 1)) ? n : `${n}님`;
}

// 화면에서 상대를 부르는 말 : 상대가 정한 부르는 이름, 없으면 "상대"
export function partnerName(seats: { slot: number; name?: string | null }[], mySlot: number | null) {
  return callName(seats.find((s) => s.slot !== mySlot)?.name);
}

const isHangul = (c: number) => c >= 0xac00 && c <= 0xd7a3;

// 받침에 따라 조사 붙이기 : josa("남편", "이", "가") → "남편이", josa("아내", "이", "가") → "아내가"
// 끝의 괄호는 건너뛰고 봄 ("카레 (테스트)" → "카레"). "으로/로"는 ㄹ 받침도 "로" ("물로")
export function josa(word: string, withFinal: string, withoutFinal: string) {
  const base = word.replace(/\s*\([^)]*\)\s*$/, "") || word;
  const c = base.charCodeAt(base.length - 1);
  const fin = isHangul(c) ? (c - 0xac00) % 28 : 0;
  const hasFinal = withFinal === "으로" ? fin !== 0 && fin !== 8 : fin !== 0;
  return word + (hasFinal ? withFinal : withoutFinal);
}
