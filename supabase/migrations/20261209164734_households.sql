-- S1 : 구글 로그인하면 우리 집과 자리 2개(나 + 빈자리)가 생김 (decisions A1)
-- 쓰기는 DB 함수로만, 읽기는 내 우리 집만 (RLS)

create table public.households (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table public.seats (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),            -- 자리 1 = 처음 만든 사람, 자리 2 = 초대로 들어올 사람
  user_id uuid unique references auth.users(id) on delete set null, -- 비어 있으면 빈자리
  name text,
  created_at timestamptz not null default now(),
  unique (household_id, slot)
);

alter table public.households enable row level security;
alter table public.seats enable row level security;

-- 앱에서 직접 쓰지 못하게 (쓰기는 아래 함수로만)
revoke insert, update, delete on public.households, public.seats from anon, authenticated;

-- 내 우리 집 id (정책 안에서 seats를 다시 읽을 때 무한 반복을 막으려고 security definer)
create or replace function public.my_household_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select household_id from public.seats where user_id = auth.uid() limit 1
$$;

create policy "내 우리 집만 읽기" on public.households
  for select to authenticated using (id = public.my_household_id());

create policy "내 우리 집 자리만 읽기" on public.seats
  for select to authenticated using (household_id = public.my_household_id());

-- 처음 로그인이면 우리 집 + 자리 2개를 만들고 true, 이미 있으면 false
create or replace function public.ensure_household()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  hid uuid;
begin
  if auth.uid() is null then
    raise exception '로그인이 필요해요';
  end if;
  if exists (select 1 from public.seats where user_id = auth.uid()) then
    return false;
  end if;
  insert into public.households default values returning id into hid;
  insert into public.seats (household_id, slot, user_id) values (hid, 1, auth.uid()), (hid, 2, null);
  return true;
end
$$;

revoke execute on function public.ensure_household() from public, anon;
grant execute on function public.ensure_household() to authenticated;
revoke execute on function public.my_household_id() from public, anon;
grant execute on function public.my_household_id() to authenticated;
