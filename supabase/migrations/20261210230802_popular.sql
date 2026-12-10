-- S11 : 인기 (PRD 점수표 "인기 1~10위", decisions C1)
-- 스크랩은 개인 것(A8)이라 표는 내 것만 읽힘 → 전체 사용자 스크랩 "수"만 메뉴별로 돌려주는 함수
-- 최근 p_days일, 수가 p_min 이상인 메뉴만, 많은 순 10개 (C1 : 5번 이상일 때만 순위로 침)
-- 누가 스크랩했는지는 돌려주지 않음
-- 여러 번 실행해도 괜찮게 썼음

create or replace function public.popular_recipes(p_days int default 7, p_min int default 5)
returns table (recipe_id bigint, scraps bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select s.recipe_id, count(*) as scraps
  from public.scraps s
  join public.recipes r on r.id = s.recipe_id and r.is_published
  where s.created_at >= now() - make_interval(days => greatest(p_days, 1))
  group by s.recipe_id
  having count(*) >= greatest(p_min, 1)
  order by count(*) desc, s.recipe_id
  limit 10
$$;

revoke execute on function public.popular_recipes(int, int) from public;
grant execute on function public.popular_recipes(int, int) to anon, authenticated;
