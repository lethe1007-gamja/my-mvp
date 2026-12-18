-- home_data에 사진 주소 더하기 (2026-12-19)
-- ① 열린 물어보기(open_ask)의 names에 image_url : 홈 "짝꿍이 고르는 중" 카드 사진 (지금은 후보 목록에서 찾아 씀)
-- ② 보관 중인 주말 메뉴(frozen)의 recipes에 image_url : 나중에 보관 중인 주말 메뉴 카드에 사진을 넣을 때 씀
-- 나머지는 20261214120000_home_data.sql과 똑같음. 여러 번 실행해도 괜찮음 (create or replace)

create or replace function public.home_data(p_tab text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with
  d as (select public.kst_today() as today, public.kst_week_start() as wk),
  -- 두 자리의 "못 먹는 것" 번호 모음
  av as (
    select coalesce(array_agg(distinct a), '{}'::bigint[]) as ids
    from public.seats st, unnest(st.avoid_ids) as a
    where st.slot is not null
  ),
  -- 이 탭의 레시피 + 재료 + 알레르기 (기존 recipes 조회와 같은 모양)
  rec as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'kind', r.kind, 'name', r.name, 'minutes', r.minutes, 'servings', r.servings,
      'image_url', r.image_url, 'cookware', r.cookware, 'cookware_count', r.cookware_count,
      'freezable', r.freezable, 'menu_kind', r.menu_kind, 'tastes', to_jsonb(r.tastes),
      'temp', r.temp, 'soup', r.soup, 'cook_method', r.cook_method,
      'main_ingredients', to_jsonb(r.main_ingredients),
      'recipe_ingredients', coalesce((
        select jsonb_agg(jsonb_build_object('ingredients', jsonb_build_object(
          'id', i.id, 'name', i.name, 'groups', to_jsonb(i.groups),
          'ingredient_allergens', coalesce((
            select jsonb_agg(jsonb_build_object('allergen', ia.allergen))
            from public.ingredient_allergens ia where ia.ingredient_id = i.id
          ), '[]'::jsonb)
        )))
        from public.recipe_ingredients ri
        join public.ingredients i on i.id = ri.ingredient_id
        where ri.recipe_id = r.id
      ), '[]'::jsonb)
    ) order by r.id), '[]'::jsonb) as v
    from public.recipes r
    where r.kind = p_tab
  ),
  avoid as (
    select coalesce(jsonb_agg(jsonb_build_object('match_kind', a.match_kind, 'match_value', a.match_value)), '[]'::jsonb) as v
    from public.avoid_items a where a.id in (select unnest(ids) from av)
  ),
  -- 쿨타임에 걸리는 최근 결정 메뉴 (주말 = 28일, 오늘 저녁 = 오늘 포함 3일)
  recent as (
    select coalesce(jsonb_agg(jsonb_build_object('recipe_id', x.recipe_id)), '[]'::jsonb) as v
    from (
      select pi.recipe_id from public.prep_items pi
      where p_tab = 'weekend' and pi.created_at >= now() - interval '28 days'
      union all
      select tp.recipe_id from public.tonight_picks tp
      where p_tab = 'today' and tp.removed_at is null and tp.day >= (select today from d) - 2
    ) x
  ),
  rated as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'seat_id', rt.seat_id, 'value', rt.value,
      'prep_items', jsonb_build_object('recipe_id', pi.recipe_id)
    )), '[]'::jsonb) as v
    from public.ratings rt join public.prep_items pi on pi.id = rt.prep_item_id
  ),
  pop as (
    select coalesce(jsonb_agg(jsonb_build_object('recipe_id', p.recipe_id, 'scraps', p.scraps)), '[]'::jsonb) as v
    from public.popular_recipes(7, 5) p
  ),
  seas as (
    select coalesce(jsonb_agg(jsonb_build_object('ingredient_id', s.ingredient_id, 'display_name', s.display_name)), '[]'::jsonb) as v
    from public.seasonal s
    where s.featured and s.month = extract(month from (select today from d))::int
  ),
  asks_done as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'recipe_ids', to_jsonb(a.recipe_ids), 'answer_liked', to_jsonb(a.answer_liked), 'answer_all_bad', a.answer_all_bad
    )), '[]'::jsonb) as v
    from public.asks a
    where a.tab = p_tab and a.answered_at is not null and a.created_at >= now() - interval '14 days'
  ),
  yest as (
    select coalesce(jsonb_agg(jsonb_build_object('recipes', jsonb_build_object(
      'cook_method', r.cook_method, 'main_ingredients', to_jsonb(r.main_ingredients)
    ))), '[]'::jsonb) as v
    from public.tonight_picks tp join public.recipes r on r.id = tp.recipe_id
    where p_tab = 'today' and tp.day = (select today from d) - 1 and tp.removed_at is null
  ),
  -- 이번 주 회차 (메뉴 + 레시피 정보). 없으면 null
  wr as (
    select jsonb_build_object('prep_items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', pi.id, 'recipe_id', pi.recipe_id, 'stored_count', pi.stored_count,
        'done_at', pi.done_at, 'created_at', pi.created_at,
        'recipes', jsonb_build_object(
          'name', r.name, 'minutes', r.minutes, 'servings', r.servings, 'cookware', r.cookware,
          'cookware_count', r.cookware_count, 'freezable', r.freezable, 'image_url', r.image_url,
          'main_ingredients', to_jsonb(r.main_ingredients))
      ) order by pi.created_at)
      from public.prep_items pi join public.recipes r on r.id = pi.recipe_id
      where pi.round_id = pr.id
    ), '[]'::jsonb)) as v
    from public.prep_rounds pr where pr.week_start = (select wk from d)
    limit 1
  ),
  ate as (
    select coalesce(jsonb_agg(jsonb_build_object('prep_item_id', e.prep_item_id, 'amount', e.amount, 'at', e.at)), '[]'::jsonb) as v
    from public.events e where e.type = 'ate' and e.prep_item_id is not null
  ),
  -- 이 탭의 열린 물어보기 (+ 후보 이름)
  oa as (
    select jsonb_build_object(
      'token', a.token, 'recipe_ids', to_jsonb(a.recipe_ids), 'answer_liked', to_jsonb(a.answer_liked),
      'answer_all_bad', a.answer_all_bad, 'answered_at', a.answered_at,
      'names', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'image_url', r.image_url))
                         from public.recipes r where r.id = any (a.recipe_ids)), '[]'::jsonb)
    ) as v
    from public.asks a
    where a.tab = p_tab and a.closed_at is null and a.expires_at > now()
    order by a.created_at desc limit 1
  ),
  -- 오늘 저녁 탭에서만 : 오늘 정한 메뉴, 얼려 둔 메뉴, 이번 주말 물어보기 상태
  pk as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', tp.id, 'recipe_id', tp.recipe_id, 'created_at', tp.created_at,
      'recipes', jsonb_build_object('name', r.name, 'minutes', r.minutes, 'servings', r.servings,
        'cookware', r.cookware, 'cookware_count', r.cookware_count, 'freezable', r.freezable, 'image_url', r.image_url)
    ) order by tp.created_at), '[]'::jsonb) as v
    from public.tonight_picks tp left join public.recipes r on r.id = tp.recipe_id
    where p_tab = 'today' and tp.day = (select today from d) and tp.removed_at is null
  ),
  fz as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', pi.id, 'recipe_id', pi.recipe_id, 'stored_count', pi.stored_count, 'done_at', pi.done_at,
      'recipes', jsonb_build_object('name', r.name, 'image_url', r.image_url)
    ) order by pi.done_at), '[]'::jsonb) as v
    from public.prep_items pi left join public.recipes r on r.id = pi.recipe_id
    where p_tab = 'today' and pi.done_at is not null
  ),
  wa as (
    select jsonb_build_object('answered_at', a.answered_at) as v
    from public.asks a
    where p_tab = 'today' and a.tab = 'weekend' and a.closed_at is null and a.expires_at > now()
    order by a.created_at desc limit 1
  )
  select jsonb_build_object(
    'recipes', (select v from rec),
    'avoid_items', (select v from avoid),
    'recent', (select v from recent),
    'ratings', (select v from rated),
    'popular', (select v from pop),
    'seasonal', (select v from seas),
    'asks_answered', (select v from asks_done),
    'yesterday', (select v from yest),
    'week_round', (select v from wr),
    'ate', (select v from ate),
    'open_ask', (select v from oa),
    'picks', (select v from pk),
    'frozen', (select v from fz),
    'weekend_ask', (select v from wa)
  )
$$;

revoke execute on function public.home_data(text) from public, anon;
grant execute on function public.home_data(text) to authenticated;
