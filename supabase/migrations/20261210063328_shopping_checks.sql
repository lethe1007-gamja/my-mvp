-- S17 : 장보기 체크 (B6)
-- 체크는 "재료 + 범위"에 붙음. 주말 = 이번 주 회차(round:회차id), 오늘 저녁 = 그날(day:날짜, S20에서 씀)
-- 범위가 바뀌면(새 회차, 다음 날) 새 목록이 되어 이전 체크는 자연히 안 보임
-- 여러 번 실행해도 괜찮게 썼음

create table if not exists public.shopping_checks (
  id bigint generated always as identity primary key,
  household_id uuid not null references public.households(id) on delete cascade,
  scope text not null,
  ingredient_id bigint not null references public.ingredients(id),
  checked_by uuid references public.seats(id) on delete set null,
  checked_at timestamptz not null default now(),
  unique (household_id, scope, ingredient_id)
);

alter table public.shopping_checks enable row level security;
revoke insert, update, delete on public.shopping_checks from anon, authenticated;
grant select on public.shopping_checks to authenticated;
drop policy if exists "우리 집 체크만 읽기" on public.shopping_checks;
create policy "우리 집 체크만 읽기" on public.shopping_checks for select to authenticated
  using (household_id = public.my_household_id());

-- 지금 탭의 장보기 범위 (주말 : 이번 주 회차가 없으면 null)
create or replace function public.shopping_scope(p_tab text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case p_tab
    when 'weekend' then (select 'round:' || r.id from public.prep_rounds r
                         where r.household_id = public.my_household_id() and r.week_start = public.kst_week_start())
    when 'today' then 'day:' || ((now() at time zone 'Asia/Seoul') - interval '4 hours')::date
  end
$$;

-- 체크하기 / 풀기. 주말에 목록 재료를 모두 체크하면 기록장에 "장보기 끝" 한 줄 (그 회차에 한 번)
create or replace function public.set_shopping_check(p_tab text, p_ingredient_id bigint, p_checked boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat uuid;
  v_scope text := public.shopping_scope(p_tab);
  v_round uuid;
  v_left int;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if v_scope is null then
    raise exception '장보기 목록이 없어요';
  end if;
  select id into v_seat from public.seats where user_id = auth.uid();

  if p_checked then
    insert into public.shopping_checks (household_id, scope, ingredient_id, checked_by)
    values (v_hh, v_scope, p_ingredient_id, v_seat)
    on conflict (household_id, scope, ingredient_id) do nothing;
  else
    delete from public.shopping_checks where household_id = v_hh and scope = v_scope and ingredient_id = p_ingredient_id;
  end if;

  if p_tab = 'weekend' and p_checked then
    v_round := substr(v_scope, 7)::uuid;
    select count(distinct ri.ingredient_id) into v_left
    from public.prep_items i join public.recipe_ingredients ri on ri.recipe_id = i.recipe_id
    where i.round_id = v_round
      and not exists (select 1 from public.shopping_checks c
                      where c.household_id = v_hh and c.scope = v_scope and c.ingredient_id = ri.ingredient_id);
    if v_left = 0 and not exists (
      select 1 from public.events e join public.prep_rounds r on r.id = v_round
      where e.household_id = v_hh and e.type = 'shopping_done' and e.tab = 'weekend' and e.at >= r.created_at
    ) then
      insert into public.events (household_id, seat_id, type, tab) values (v_hh, v_seat, 'shopping_done', 'weekend');
    end if;
  end if;
end;
$$;

revoke execute on function public.shopping_scope(text) from public, anon;
revoke execute on function public.set_shopping_check(text, bigint, boolean) from public, anon;
grant execute on function public.shopping_scope(text) to authenticated;
grant execute on function public.set_shopping_check(text, bigint, boolean) to authenticated;
