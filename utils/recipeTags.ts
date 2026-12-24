// 메뉴 카드 아래 작은 태그 : 시간 · 냄비 · 분량 · 냉동 (와이어프레임 Meta)
export type RecipeInfo = { minutes: number | null; servings: number | null; cookware: string | null; cookware_count: number | null; freezable: boolean };

// 분량 : 1번 = 두 사람이 함께 한 번 먹는 양이라 "2인분"으로 (12-24 레시피 새 틀). 여러 번 먹는 주말 메뉴는 "N번 분량" 그대로
export function servingText(servings: number | null) {
  if (!servings) return null;
  return servings === 1 ? "2인분" : `${servings}번 분량`;
}

export function recipeTags(r: RecipeInfo) {
  return [
    r.minutes ? `${r.minutes}분` : null,
    r.cookware ? `${r.cookware} ${r.cookware_count ?? 1}개` : null,
    servingText(r.servings),
    r.freezable ? "냉동 가능" : null, // 12-19 검수 : 기호(○) 대신 말로
  ];
}
