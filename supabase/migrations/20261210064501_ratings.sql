-- S26 : 지난 주말 메뉴 평가 (B4)
-- ratings = 메뉴마다 자리별 반응 (좋아요 like / 별로예요 dislike). 상대 것을 대신 눌러도 됨 (누른 사람은 by_seat_id)
-- prep_rounds.reviewed_at = 평가하거나 건너뛴 때 (다시 묻지 않음)
-- 여러 번 실행해도 괜찮게 썼음

alter table public.prep_rounds add column if not exists reviewed_at timestamptz;

create table if not exists public.ratings (
  id bigint generated always as identity primary key,
  prep_item_id uuid not null references public.prep_items(id) on delete cascade,
  seat_id uuid not null references public.seats(id) on delete cascade,
  value text not null check (value in ('like', 'dislike')),
  by_seat_id uuid references public.seats(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (prep_item_id, seat_id)
);

alter table public.ratings enable row level security;
revoke insert, update, delete on public.ratings from anon, authenticated;
grant select on public.ratings to authenticated;
drop policy if exists "우리 집 평가만 읽기" on public.ratings;
create policy "우리 집 평가만 읽기" on public.ratings for select to authenticated
  using (exists (select 1 from public.seats s where s.id = seat_id and s.household_id = public.my_household_id()));

-- 평가 보내기
--   p_ratings : [{"item": 회차메뉴id, "seat": 자리id, "value": "like"|"dislike"}]
--   p_eaten   : [{"item": 회차메뉴id, "count": 꺼내 먹은 번 수}] → 기록장 합계와 다르면 차이만큼 한 줄 (0 ~ 담아 둔 수)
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
    continue when r.val not in ('like', 'dislike');
    select * into v_item from public.prep_items where id = r.item and round_id = p_round;
    continue when not found;
    continue when not exists (select 1 from public.seats where id = r.seat and household_id = v_hh);
    insert into public.ratings (prep_item_id, seat_id, value, by_seat_id) values (r.item, r.seat, r.val, v_me)
    on conflict (prep_item_id, seat_id) do update set value = excluded.value, by_seat_id = excluded.by_seat_id, created_at = now();
    insert into public.events (household_id, seat_id, type, tab, recipe_id, prep_item_id)
    values (v_hh, v_me, 'rated_' || r.val, 'weekend', v_item.recipe_id, r.item);
  end loop;

  update public.prep_rounds set reviewed_at = now() where id = p_round;
end;
$$;

-- 건너뛰기
create or replace function public.skip_review(p_round uuid)
returns void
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
  update public.prep_rounds set reviewed_at = now() where id = p_round and household_id = v_hh and reviewed_at is null;
  if found then
    insert into public.events (household_id, seat_id, type, tab)
    values (v_hh, (select id from public.seats where user_id = auth.uid()), 'review_skipped', 'weekend');
  end if;
end;
$$;

revoke execute on function public.submit_review(uuid, jsonb, jsonb) from public, anon;
revoke execute on function public.skip_review(uuid) from public, anon;
grant execute on function public.submit_review(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.skip_review(uuid) to authenticated;
