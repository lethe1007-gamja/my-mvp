-- S23 : 결정 메뉴·레시피 링크 공유 (PRD 결정 메뉴 [공유]·레시피 [공유하기], decisions A4)
-- 링크마다 추측할 수 없는 긴 열쇠. 열쇠로는 그 공유 1건만 보기 (로그인 없이)
-- 유효 기간 : 오늘 저녁 = 그날 끝(다음 날 새벽 4시), 주말 = 그 주 일요일 끝
-- 여러 번 실행해도 괜찮게 썼음

create table if not exists public.shares (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  token text not null unique,
  kind text not null check (kind in ('today', 'weekend', 'recipe')), -- 오늘 저녁 결정 메뉴 / 주말 결정 메뉴 / 레시피 하나
  recipe_ids bigint[] not null check (cardinality(recipe_ids) between 1 and 3),
  created_by uuid references public.seats(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists shares_household on public.shares (household_id, created_at desc);

alter table public.shares enable row level security;
revoke insert, update, delete on public.shares from anon, authenticated;
grant select on public.shares to authenticated;
drop policy if exists "우리 집 공유만 읽기" on public.shares;
create policy "우리 집 공유만 읽기" on public.shares for select to authenticated
  using (household_id = public.my_household_id());

-- 공유 만들기 → 열쇠. today·weekend는 지금 결정 메뉴 전부, recipe는 p_recipe_id 하나
create or replace function public.create_share(p_kind text, p_recipe_id bigint default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat uuid;
  v_ids bigint[];
  v_expires timestamptz;
  v_token text;
  v_rkind text;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  select id into v_seat from public.seats where user_id = auth.uid();

  if p_kind = 'today' then
    select coalesce(array_agg(recipe_id order by created_at), '{}') into v_ids
    from public.tonight_picks where household_id = v_hh and day = public.kst_today() and removed_at is null;
    v_expires := public.kst_day_end();
  elsif p_kind = 'weekend' then
    select coalesce(array_agg(i.recipe_id order by i.created_at), '{}') into v_ids
    from public.prep_items i join public.prep_rounds r on r.id = i.round_id
    where r.household_id = v_hh and r.week_start = public.kst_week_start();
    v_expires := public.kst_week_end();
  elsif p_kind = 'recipe' then
    select kind into v_rkind from public.recipes where id = p_recipe_id and is_published;
    if v_rkind is null then
      raise exception '공유할 수 없는 레시피예요';
    end if;
    v_ids := array[p_recipe_id];
    v_expires := case v_rkind when 'today' then public.kst_day_end() else public.kst_week_end() end;
  else
    raise exception '알 수 없는 공유';
  end if;
  if cardinality(v_ids) = 0 then
    raise exception '공유할 메뉴가 없어요';
  end if;

  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.shares (household_id, token, kind, recipe_ids, created_by, expires_at)
  values (v_hh, v_token, p_kind, v_ids, v_seat, v_expires);
  insert into public.events (household_id, seat_id, type, tab, recipe_id)
  select v_hh, v_seat, 'shared', case when p_kind in ('today', 'weekend') then p_kind end, unnest(v_ids);
  return v_token;
end;
$$;

-- 열쇠로 그 공유 1건 보기 (로그인 안 해도). 우리 집 다른 정보는 돌려주지 않음
create or replace function public.get_share(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v public.shares%rowtype;
begin
  select * into v from public.shares where token = p_token;
  if not found then
    return jsonb_build_object('status', 'none');
  end if;
  if v.expires_at <= now() then
    return jsonb_build_object('status', 'expired', 'kind', v.kind);
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'kind', v.kind,
    'recipe_ids', to_jsonb(v.recipe_ids),
    'sharer', (select name from public.seats where id = v.created_by),
    'expires_at', v.expires_at
  );
end;
$$;

revoke execute on function public.create_share(text, bigint) from public, anon;
grant execute on function public.create_share(text, bigint) to authenticated;
revoke execute on function public.get_share(text) from public;
grant execute on function public.get_share(text) to anon, authenticated;
