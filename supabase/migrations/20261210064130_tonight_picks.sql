-- S20 : 오늘 저녁 바로 정하기 (B1, C1)
-- tonight_picks = 그날의 오늘 저녁 결정 메뉴 (최대 3개, 그날 = 한국 시간 새벽 4시 기준)
-- 여러 번 실행해도 괜찮게 썼음

create or replace function public.kst_today(p_at timestamptz default now())
returns date language sql stable set search_path = '' as $$
  select ((p_at at time zone 'Asia/Seoul') - interval '4 hours')::date
$$;

create table if not exists public.tonight_picks (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  day date not null,
  recipe_id bigint not null references public.recipes(id),
  created_by uuid references public.seats(id) on delete set null,
  created_at timestamptz not null default now(),
  removed_at timestamptz,          -- [×] 빼기 (나중 슬라이스)
  unique (household_id, day, recipe_id)
);

alter table public.tonight_picks enable row level security;
revoke insert, update, delete on public.tonight_picks from anon, authenticated;
grant select on public.tonight_picks to authenticated;
drop policy if exists "우리 집 오늘 저녁만 읽기" on public.tonight_picks;
create policy "우리 집 오늘 저녁만 읽기" on public.tonight_picks for select to authenticated
  using (household_id = public.my_household_id());

-- 오늘 저녁 정하기 : 그날 결정 메뉴에 더함 (합쳐서 최대 3개), 기록장 한 줄씩, 열린 오늘 저녁 물어보기는 닫음
create or replace function public.decide_tonight(p_recipe_ids bigint[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat uuid;
  v_day date := public.kst_today();
  v_new bigint[];
  v_have int;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  select id into v_seat from public.seats where user_id = auth.uid();

  select coalesce(array_agg(distinct r.id), '{}') into v_new
  from public.recipes r
  where r.id = any(coalesce(p_recipe_ids, '{}')) and r.is_published and r.kind = 'today'
    and not exists (select 1 from public.tonight_picks t
                    where t.household_id = v_hh and t.day = v_day and t.recipe_id = r.id and t.removed_at is null);
  if cardinality(v_new) = 0 then
    raise exception '정할 메뉴가 없어요';
  end if;

  select count(*) into v_have from public.tonight_picks where household_id = v_hh and day = v_day and removed_at is null;
  if v_have + cardinality(v_new) > 3 then
    raise exception '오늘 저녁 메뉴는 3개까지 정할 수 있어요';
  end if;

  insert into public.tonight_picks (household_id, day, recipe_id, created_by)
    select v_hh, v_day, unnest(v_new), v_seat
  on conflict (household_id, day, recipe_id) do update set removed_at = null, created_by = excluded.created_by, created_at = now();
  insert into public.events (household_id, seat_id, type, tab, recipe_id)
    select v_hh, v_seat, 'tonight_decided', 'today', unnest(v_new);

  update public.asks set closed_at = now()
  where household_id = v_hh and tab = 'today' and closed_at is null;
end;
$$;

revoke execute on function public.decide_tonight(bigint[]) from public, anon;
grant execute on function public.decide_tonight(bigint[]) to authenticated;
