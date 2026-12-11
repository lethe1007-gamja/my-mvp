-- 냄비·팬 칸이 비어 있던 6개 채움 (2026-12-11) : 만드는 법에 쓰인 도구로 Claude가 정한 값 → 직접 확인
-- 전자레인지만 쓰는 3개는 "내열 용기 1개", 삶거나 끓이는 3개는 "냄비 1개"
-- 육장(장조림)은 고기를 무르게 삶고 졸이는 과정이라 시간을 25분에서 60분으로 고침 (25분은 너무 짧았음)
update public.recipes r
set cookware = v.cookware, cookware_count = v.cnt, minutes = coalesce(v.minutes, r.minutes)
from (values
  ('귀리 훈제오리 덮밥', '내열 용기', 1, null::int),
  ('현미크림수프 리소토', '내열 용기', 1, null),
  ('현미게살 죽', '내열 용기', 1, null),
  ('무화과비빔장의 비빔칼국수', '냄비', 1, null),
  ('늙은 호박 해물 된장찌개', '냄비', 1, null),
  ('육장(장조림)', '냄비', 1, 60)
) as v(name, cookware, cnt, minutes)
where r.name = v.name and r.source like '농식품 올바로%';

select name, kind, minutes, cookware, cookware_count from public.recipes where cookware is null and kind in ('today','weekend') and is_published;
