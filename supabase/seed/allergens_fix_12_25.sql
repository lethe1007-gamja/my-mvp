-- 재료 사전에 빠진 알레르기 채우기 (2026-12-25) : 지금 공개 중인 메뉴에 쓰이는 재료 6개
-- 추가만 함 (지우거나 덮어쓰지 않음). 몇 번 실행해도 같은 결과
-- 제품마다 다른 파김치(젓갈)·모둠 해물·시판 크림수프는 안전한 쪽으로 넣음
insert into public.ingredient_allergens (ingredient_id, allergen)
select i.id, v.allergen
from (values
  ('파김치', '새우'),
  ('모둠 해물', '새우'),
  ('모둠 해물', '오징어'),
  ('모둠 해물', '조개류'),
  ('시판 크림수프', '밀'),
  ('두반장', '대두'),
  ('두반장', '밀'),
  ('등심 샤브샤브용', '쇠고기'),
  ('백태', '대두')
) as v(name, allergen)
join public.ingredients i on i.name = v.name
on conflict (ingredient_id, allergen) do nothing
returning ingredient_id, allergen;
