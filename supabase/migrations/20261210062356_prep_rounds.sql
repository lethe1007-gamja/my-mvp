-- S15 : 주말 메뉴 정하기 (B1, B2, B5)
-- prep_rounds = 밀프렙 회차 (정한 주에 속함, 우리 집·주마다 1개)
-- prep_items  = 회차의 메뉴 (최대 3개). stored_count·done_at은 S18에서 씀
-- events      = 기록장 (한 줄 = 한 일, 쓰기만 하고 고치거나 지우지 않음)
-- 여러 번 실행해도 괜찮게 썼음

-- 한 주의 시작 날짜 (월요일, 한국 시간 새벽 4시 기준)
create or replace function public.kst_week_start(p_at timestamptz default now())
returns date language sql stable set search_path = '' as $$
  select date_trunc('week', ((p_at at time zone 'Asia/Seoul') - interval '4 hours'))::date
$$;

create table if not exists public.prep_rounds (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  week_start date not null,
  created_at timestamptz not null default now(),
  unique (household_id, week_start)
);

create table if not exists public.prep_items (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.prep_rounds(id) on delete cascade,
  recipe_id bigint not null references public.recipes(id),
  stored_count smallint,          -- 담아 둔 번 수 (S18)
  done_at timestamptz,            -- 다 만든 때 (S18)
  created_at timestamptz not null default now(),
  unique (round_id, recipe_id)
);

create table if not exists public.events (
  id bigint generated always as identity primary key,
  household_id uuid not null references public.households(id) on delete cascade,
  seat_id uuid references public.seats(id) on delete set null,
  at timestamptz not null default now(),
  type text not null,             -- weekend_decided 등
  tab text check (tab in ('today', 'weekend')),
  recipe_id bigint references public.recipes(id),
  amount smallint
);
create index if not exists events_household_at on public.events (household_id, at desc);

alter table public.prep_rounds enable row level security;
alter table public.prep_items enable row level security;
alter table public.events enable row level security;
revoke insert, update, delete on public.prep_rounds, public.prep_items, public.events from anon, authenticated;
grant select on public.prep_rounds, public.prep_items, public.events to authenticated;

drop policy if exists "우리 집 회차만 읽기" on public.prep_rounds;
create policy "우리 집 회차만 읽기" on public.prep_rounds for select to authenticated
  using (household_id = public.my_household_id());
drop policy if exists "우리 집 회차 메뉴만 읽기" on public.prep_items;
create policy "우리 집 회차 메뉴만 읽기" on public.prep_items for select to authenticated
  using (exists (select 1 from public.prep_rounds r where r.id = round_id and r.household_id = public.my_household_id()));
drop policy if exists "우리 집 기록만 읽기" on public.events;
create policy "우리 집 기록만 읽기" on public.events for select to authenticated
  using (household_id = public.my_household_id());

-- 주말 메뉴 정하기 : 이번 주 회차에 메뉴를 더함 (합쳐서 최대 3개), 기록장에 한 줄씩, 열린 주말 물어보기는 닫음
create or replace function public.decide_weekend(p_recipe_ids bigint[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat uuid;
  v_round uuid;
  v_new bigint[];
  v_have int;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  select id into v_seat from public.seats where user_id = auth.uid();

  insert into public.prep_rounds (household_id, week_start) values (v_hh, public.kst_week_start())
  on conflict (household_id, week_start) do nothing;
  select id into v_round from public.prep_rounds where household_id = v_hh and week_start = public.kst_week_start();

  -- 공개된 주말 레시피 중 아직 이 회차에 없는 것만
  select coalesce(array_agg(distinct r.id), '{}') into v_new
  from public.recipes r
  where r.id = any(coalesce(p_recipe_ids, '{}')) and r.is_published and r.kind = 'weekend'
    and not exists (select 1 from public.prep_items i where i.round_id = v_round and i.recipe_id = r.id);
  if cardinality(v_new) = 0 then
    raise exception '정할 메뉴가 없어요';
  end if;

  select count(*) into v_have from public.prep_items where round_id = v_round;
  if v_have + cardinality(v_new) > 3 then
    raise exception '주말 메뉴는 3개까지 정할 수 있어요';
  end if;

  insert into public.prep_items (round_id, recipe_id) select v_round, unnest(v_new);
  insert into public.events (household_id, seat_id, type, tab, recipe_id)
    select v_hh, v_seat, 'weekend_decided', 'weekend', unnest(v_new);

  update public.asks set closed_at = now()
  where household_id = v_hh and tab = 'weekend' and closed_at is null;
end;
$$;

revoke execute on function public.decide_weekend(bigint[]) from public, anon;
grant execute on function public.decide_weekend(bigint[]) to authenticated;
