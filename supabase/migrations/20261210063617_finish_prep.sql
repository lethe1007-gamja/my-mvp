-- S18 : 다 만들고 담아 둔 번 수 적기 (B2)
-- 여러 번 실행해도 괜찮게 썼음

-- 기록장에 회차 메뉴 칸 (꺼내 먹음 +1/−1을 메뉴별로 셈, S19)
alter table public.events add column if not exists prep_item_id uuid references public.prep_items(id) on delete set null;

-- 담아 둔 번 수 저장. 처음이면 다 만든 때를 남기고 기록장 "다 만듦", 고치면 기록장 "번 수 고침"
create or replace function public.finish_prep_item(p_item_id uuid, p_count smallint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat uuid;
  v_item public.prep_items%rowtype;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if p_count is null or p_count < 0 or p_count > 20 then
    raise exception '번 수는 0~20 사이로 적어 주세요';
  end if;

  select i.* into v_item from public.prep_items i join public.prep_rounds r on r.id = i.round_id
  where i.id = p_item_id and r.household_id = v_hh;
  if not found then
    raise exception '메뉴를 찾을 수 없어요';
  end if;
  select id into v_seat from public.seats where user_id = auth.uid();

  update public.prep_items set stored_count = p_count, done_at = coalesce(done_at, now()) where id = p_item_id;
  insert into public.events (household_id, seat_id, type, tab, recipe_id, amount, prep_item_id)
  values (v_hh, v_seat, case when v_item.done_at is null then 'prep_done' else 'prep_count_changed' end, 'weekend', v_item.recipe_id, p_count, p_item_id);
end;
$$;

revoke execute on function public.finish_prep_item(uuid, smallint) from public, anon;
grant execute on function public.finish_prep_item(uuid, smallint) to authenticated;
