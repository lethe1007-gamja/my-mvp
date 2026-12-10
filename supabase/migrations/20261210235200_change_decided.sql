-- S16 : 결정 메뉴 [×] 빼기·되돌리기·다른 메뉴로 바꾸기 (PRD 결정 메뉴, decisions B6·B8)
-- 빼기 : 주말은 아직 안 만든 메뉴만 지움, 오늘 저녁은 removed_at 표시
-- 장보기 체크 (B6) : 메뉴가 바뀌어 목록에서 빠진 재료의 체크는 버리고, 남은 재료의 체크는 유지
--   빼기는 버린 체크를 돌려줘서 [되돌리기] 때 다시 넣음
-- 여러 번 실행해도 괜찮게 썼음

-- 지금 결정 메뉴에 없는 재료의 체크를 지우고, 지운 재료 id를 돌려줌 (안에서만 씀)
create or replace function public.prune_checks(p_hh uuid, p_tab text)
returns bigint[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_scope text := public.shopping_scope(p_tab);
  v_gone bigint[];
begin
  if v_scope is null then
    return '{}';
  end if;
  with need as (
    select ri.ingredient_id from public.prep_items i
      join public.recipe_ingredients ri on ri.recipe_id = i.recipe_id
      where p_tab = 'weekend' and i.round_id = substr(v_scope, 7)::uuid
    union
    select ri.ingredient_id from public.tonight_picks t
      join public.recipe_ingredients ri on ri.recipe_id = t.recipe_id
      where p_tab = 'today' and t.household_id = p_hh and t.day = public.kst_today() and t.removed_at is null
  ), del as (
    delete from public.shopping_checks c
    where c.household_id = p_hh and c.scope = v_scope and c.ingredient_id not in (select ingredient_id from need)
    returning c.ingredient_id
  )
  select coalesce(array_agg(ingredient_id), '{}') into v_gone from del;
  return v_gone;
end;
$$;
revoke execute on function public.prune_checks(uuid, text) from public, anon, authenticated;

-- [×] 빼기. p_id = 주말 prep_items.id / 오늘 저녁 tonight_picks.id. 버린 체크 재료 id를 돌려줌
create or replace function public.remove_decided(p_tab text, p_id uuid)
returns bigint[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if p_tab = 'weekend' then
    delete from public.prep_items i
    using public.prep_rounds r
    where i.id = p_id and r.id = i.round_id and r.household_id = v_hh
      and r.week_start = public.kst_week_start() and i.done_at is null;
  elsif p_tab = 'today' then
    update public.tonight_picks set removed_at = now()
    where id = p_id and household_id = v_hh and day = public.kst_today() and removed_at is null;
  else
    raise exception '알 수 없는 탭';
  end if;
  if not found then
    raise exception '뺄 수 없는 메뉴예요';
  end if;
  return public.prune_checks(v_hh, p_tab);
end;
$$;

-- [되돌리기] : 뺀 메뉴와 버린 체크를 다시 넣음 (3개 제한은 그대로)
create or replace function public.restore_decided(p_tab text, p_id uuid, p_recipe_id bigint, p_checks bigint[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_round uuid;
  v_scope text;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if p_tab = 'weekend' then
    select id into v_round from public.prep_rounds where household_id = v_hh and week_start = public.kst_week_start();
    if v_round is null or (select count(*) from public.prep_items where round_id = v_round) >= 3 then
      raise exception '되돌릴 수 없어요';
    end if;
    insert into public.prep_items (round_id, recipe_id) values (v_round, p_recipe_id) on conflict (round_id, recipe_id) do nothing;
  elsif p_tab = 'today' then
    if (select count(*) from public.tonight_picks where household_id = v_hh and day = public.kst_today() and removed_at is null) >= 3 then
      raise exception '되돌릴 수 없어요';
    end if;
    update public.tonight_picks set removed_at = null where id = p_id and household_id = v_hh and day = public.kst_today();
  end if;
  v_scope := public.shopping_scope(p_tab);
  if v_scope is not null and cardinality(coalesce(p_checks, '{}')) > 0 then
    insert into public.shopping_checks (household_id, scope, ingredient_id, checked_by)
    select v_hh, v_scope, x, (select id from public.seats where user_id = auth.uid()) from unnest(p_checks) x
    on conflict (household_id, scope, ingredient_id) do nothing;
  end if;
end;
$$;

-- 주말 결정 메뉴 하나를 다른 메뉴로 바꾸기 (아직 안 만든 것만). 겹치는 재료 중 체크를 남긴 수를 돌려줌
create or replace function public.swap_prep_item(p_item_id uuid, p_recipe_id bigint)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_item public.prep_items%rowtype;
  v_old bigint;
  v_kept int;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  select i.* into v_item from public.prep_items i join public.prep_rounds r on r.id = i.round_id
  where i.id = p_item_id and r.household_id = v_hh and r.week_start = public.kst_week_start() and i.done_at is null;
  if not found then
    raise exception '바꿀 수 없는 메뉴예요';
  end if;
  if not exists (select 1 from public.recipes where id = p_recipe_id and is_published and kind = 'weekend')
     or exists (select 1 from public.prep_items where round_id = v_item.round_id and recipe_id = p_recipe_id) then
    raise exception '그 메뉴로는 바꿀 수 없어요';
  end if;
  v_old := v_item.recipe_id;

  update public.prep_items set recipe_id = p_recipe_id, created_at = now() where id = p_item_id;
  insert into public.events (household_id, seat_id, type, tab, recipe_id)
  values (v_hh, (select id from public.seats where user_id = auth.uid()), 'weekend_decided', 'weekend', p_recipe_id);
  perform public.prune_checks(v_hh, 'weekend');

  select count(*) into v_kept from public.shopping_checks c
  where c.household_id = v_hh and c.scope = public.shopping_scope('weekend')
    and c.ingredient_id in (select ingredient_id from public.recipe_ingredients where recipe_id = v_old);
  return v_kept;
end;
$$;

revoke execute on function public.remove_decided(text, uuid) from public, anon;
revoke execute on function public.restore_decided(text, uuid, bigint, bigint[]) from public, anon;
revoke execute on function public.swap_prep_item(uuid, bigint) from public, anon;
grant execute on function public.remove_decided(text, uuid) to authenticated;
grant execute on function public.restore_decided(text, uuid, bigint, bigint[]) to authenticated;
grant execute on function public.swap_prep_item(uuid, bigint) to authenticated;
