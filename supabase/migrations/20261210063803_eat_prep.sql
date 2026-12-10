-- S19 : 꺼내 먹음 +1 / 되돌림 −1 (B5). 먹은 번 수 = 기록장 합계 (저장 안 함)
-- 여러 번 실행해도 괜찮게 썼음

create or replace function public.eat_prep_item(p_item_id uuid, p_delta smallint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat uuid;
  v_item public.prep_items%rowtype;
  v_eaten int;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if p_delta not in (1, -1) then
    raise exception '+1 또는 −1만 할 수 있어요';
  end if;

  select i.* into v_item from public.prep_items i join public.prep_rounds r on r.id = i.round_id
  where i.id = p_item_id and r.household_id = v_hh
  for update of i;
  if not found or v_item.done_at is null then
    raise exception '담아 둔 메뉴를 찾을 수 없어요';
  end if;

  select coalesce(sum(amount), 0) into v_eaten from public.events where prep_item_id = p_item_id and type = 'ate';
  if v_eaten + p_delta < 0 then
    raise exception '되돌릴 게 없어요';
  end if;
  if v_eaten + p_delta > coalesce(v_item.stored_count, 0) then
    raise exception '남은 게 없어요';
  end if;

  select id into v_seat from public.seats where user_id = auth.uid();
  insert into public.events (household_id, seat_id, type, tab, recipe_id, amount, prep_item_id)
  values (v_hh, v_seat, 'ate', 'today', v_item.recipe_id, p_delta, p_item_id);
end;
$$;

revoke execute on function public.eat_prep_item(uuid, smallint) from public, anon;
grant execute on function public.eat_prep_item(uuid, smallint) to authenticated;
