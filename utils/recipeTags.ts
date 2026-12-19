// 메뉴 카드 아래 작은 태그 : 시간 · 냄비 · 분량 · 냉동 (와이어프레임 Meta)
export type RecipeInfo = { minutes: number | null; servings: number | null; cookware: string | null; cookware_count: number | null; freezable: boolean };

export function recipeTags(r: RecipeInfo) {
  return [
    r.minutes ? `${r.minutes}분` : null,
    r.cookware ? `${r.cookware} ${r.cookware_count ?? 1}개` : null,
    r.servings ? `${r.servings}번 분량` : null,
    r.freezable ? "냉동 가능" : null, // 12-19 검수 : 기호(○) 대신 말로
  ];
}
