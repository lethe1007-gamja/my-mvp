// 재료 양을 읽기 쉽게 (12-19 작성자 : "1.5개" → "1개 반" 스타일)
// - 세는 단위(개·큰술·컵·대 …) : 반은 "1개 반" · "반 개", 나머지 조각은 분수 글자 "1⅓개" · "¼개"
// - 재는 단위(g·ml·L·kg·cm)와 단위 없음 : 숫자 그대로 (g·ml은 10 넘으면 정수로)
const MEASURE = new Set(["g", "kg", "ml", "L", "cm", ""]);
const FRACS: [number, string][] = [
  [1 / 8, "⅛"], [1 / 6, "⅙"], [1 / 5, "⅕"], [1 / 4, "¼"], [1 / 3, "⅓"],
  [2 / 3, "⅔"], [3 / 4, "¾"],
];

const num = (n: number) => String(Math.round(n * 100) / 100);

export function fmtAmount(n: number, unit: string | null | undefined): string {
  const u = unit ?? "";
  if (MEASURE.has(u)) return ((u === "g" || u === "ml") && n >= 10 ? String(Math.round(n)) : num(n)) + u;
  const whole = Math.floor(n + 0.02);
  const frac = n - whole;
  if (Math.abs(frac) < 0.03) return `${whole}${u}`;
  if (Math.abs(frac - 0.5) < 0.03) return whole ? `${whole}${u} 반` : `반 ${u}`;
  const hit = FRACS.find(([v]) => Math.abs(frac - v) < 0.015);
  if (hit) return `${whole || ""}${hit[1]}${u}`;
  return num(n) + u;
}
