-- S13 : 물어보기 만들기 (A4, B3)
-- asks = 물어보기 1건. 탭마다 열린 건은 1개 (새로 만들면 이전 건 닫힘)
-- token = 링크 열쇠 (추측할 수 없는 64자). 답 칸은 S14에서 추가
-- 만료 : 오늘 저녁 = 다음 날 새벽 4시, 주말 = 그 주 일요일 끝(다음 월요일 새벽 4시) (B1, 한국 시간)
-- 여러 번 실행해도 괜찮게 썼음

create table if not exists public.asks (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  tab text not null check (tab in ('today', 'weekend')),
  token text not null unique,
  recipe_ids bigint[] not null check (cardinality(recipe_ids) between 1 and 3),
  created_by uuid references public.seats(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  closed_at timestamptz
);
create index if not exists asks_household_tab on public.asks (household_id, tab, created_at desc);

alter table public.asks enable row level security;
revoke insert, update, delete on public.asks from anon, authenticated;
grant select on public.asks to authenticated;
drop policy if exists "우리 집 물어보기만 읽기" on public.asks;
create policy "우리 집 물어보기만 읽기" on public.asks for select to authenticated
  using (household_id = public.my_household_id());

-- 하루·한 주의 끝 (한국 시간 새벽 4시 기준, B1)
create or replace function public.kst_day_end(p_at timestamptz default now())
returns timestamptz language sql stable set search_path = '' as $$
  select ((((p_at at time zone 'Asia/Seoul') - interval '4 hours')::date + 1) + time '04:00') at time zone 'Asia/Seoul'
$$;
create or replace function public.kst_week_end(p_at timestamptz default now())
returns timestamptz language sql stable set search_path = '' as $$
  select ((date_trunc('week', ((p_at at time zone 'Asia/Seoul') - interval '4 hours'))::date + 7) + time '04:00') at time zone 'Asia/Seoul'
$$;

-- 물어보기 만들기 : 탭, 레시피 1~3개 → 열쇠를 돌려줌
create or replace function public.create_ask(p_tab text, p_recipe_ids bigint[])
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat uuid;
  v_ids bigint[];
  v_token text;
  v_kind text := case p_tab when 'today' then 'today' when 'weekend' then 'weekend' end;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if v_kind is null then
    raise exception '탭이 잘못됐어요';
  end if;

  -- 그 탭의 공개 레시피만, 고른 순서대로, 중복 없이
  select coalesce(array_agg(x.id order by x.ord), '{}') into v_ids
  from (
    select distinct on (u.id) u.id, u.ord
    from unnest(p_recipe_ids) with ordinality as u(id, ord)
    join public.recipes r on r.id = u.id and r.is_published and r.kind = v_kind
    order by u.id, u.ord
  ) x;
  if cardinality(v_ids) not between 1 and 3 then
    raise exception '후보는 1~3개만 보낼 수 있어요';
  end if;

  select id into v_seat from public.seats where user_id = auth.uid();

  -- 열린 이전 건 닫기 (B3)
  update public.asks set closed_at = now()
  where household_id = v_hh and tab = p_tab and closed_at is null;

  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.asks (household_id, tab, token, recipe_ids, created_by, expires_at)
  values (v_hh, p_tab, v_token, v_ids, v_seat,
          case p_tab when 'today' then public.kst_day_end() else public.kst_week_end() end);
  return v_token;
end;
$$;

revoke execute on function public.create_ask(text, bigint[]) from public, anon;
grant execute on function public.create_ask(text, bigint[]) to authenticated;
