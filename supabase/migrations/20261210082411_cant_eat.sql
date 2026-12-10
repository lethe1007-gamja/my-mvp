-- S26 보완 : 평가에서 "못 먹어요"를 고르면 그 사람의 못 먹는 메뉴 목록으로 옮김 (PRD 큐레이션 규칙 거부권, 2026-12-10)
-- seats.avoid_recipe_ids = 자리마다 못 먹는 메뉴(레시피 id). 추천 계산에서 두 사람 중 한 명이라도 있으면 뺌
-- 상대 칸을 대신 눌러도 상대 목록에 들어감 (평가 대신 누르기와 같은 방식). 빼는 건 프로필(S30)에서
-- 여러 번 실행해도 괜찮게 썼음

alter table public.seats add column if not exists avoid_recipe_ids bigint[] not null default '{}';

-- 평가 값에 "못 먹어요"(cant) 허용
alter table public.ratings drop constraint if exists ratings_value_check;
alter table public.ratings add constraint ratings_value_check check (value in ('like', 'dislike', 'cant'));

-- 평가 보내기 : cant 이면 그 자리의 못 먹는 메뉴 목록에 더함
create or replace function public.submit_review(p_round uuid, p_ratings jsonb, p_eaten jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_me uuid;
  r record;
  v_item public.prep_items%rowtype;
  v_now int;
  v_want int;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if not exists (select 1 from public.prep_rounds where id = p_round and household_id = v_hh) then
    raise exception '회차를 찾을 수 없어요';
  end if;
  select id into v_me from public.seats where user_id = auth.uid();

  -- 꺼내 먹은 번 수 맞추기
  for r in select (e->>'item')::uuid as item, (e->>'count')::int as cnt from jsonb_array_elements(coalesce(p_eaten, '[]')) e loop
    select * into v_item from public.prep_items where id = r.item and round_id = p_round;
    continue when not found;
    select coalesce(sum(amount), 0) into v_now from public.events where prep_item_id = r.item and type = 'ate';
    v_want := greatest(0, least(coalesce(v_item.stored_count, 0), r.cnt));
    if v_want <> v_now then
      insert into public.events (household_id, seat_id, type, tab, recipe_id, amount, prep_item_id)
      values (v_hh, v_me, 'ate', 'weekend', v_item.recipe_id, v_want - v_now, r.item);
    end if;
  end loop;

  -- 반응 저장 (그 집 자리, 그 회차 메뉴만)
  for r in select (e->>'item')::uuid as item, (e->>'seat')::uuid as seat, e->>'value' as val from jsonb_array_elements(coalesce(p_ratings, '[]')) e loop
    continue when r.val not in ('like', 'dislike', 'cant');
    select * into v_item from public.prep_items where id = r.item and round_id = p_round;
    continue when not found;
    continue when not exists (select 1 from public.seats where id = r.seat and household_id = v_hh);
    insert into public.ratings (prep_item_id, seat_id, value, by_seat_id) values (r.item, r.seat, r.val, v_me)
    on conflict (prep_item_id, seat_id) do update set value = excluded.value, by_seat_id = excluded.by_seat_id, created_at = now();
    insert into public.events (household_id, seat_id, type, tab, recipe_id, prep_item_id)
    values (v_hh, v_me, 'rated_' || r.val, 'weekend', v_item.recipe_id, r.item);
    -- 못 먹어요 : 그 자리의 못 먹는 메뉴 목록에 (이미 있으면 그대로)
    if r.val = 'cant' then
      update public.seats
      set avoid_recipe_ids = array_append(avoid_recipe_ids, v_item.recipe_id)
      where id = r.seat and not (v_item.recipe_id = any(avoid_recipe_ids));
    end if;
  end loop;

  update public.prep_rounds set reviewed_at = now() where id = p_round;
end;
$$;

revoke execute on function public.submit_review(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.submit_review(uuid, jsonb, jsonb) to authenticated;
