-- S7 : 초대받은 사람이 우리 집에 들어온다 (decisions A1, A2, A9)
-- 코드 확인·빈자리 연결은 DB 함수로만. 들어오면 그 집 코드는 지움 (2명이 차서 더 쓸 데 없음)
-- 이미 자기 우리 집이 있는 사람(S8)은 아직 막음 → 'has_home'
-- 여러 번 실행해도 괜찮게 썼음

-- 1. 코드 미리 보기 : 로그인 전에도 씀 (초대한 사람 이름과 상태만 알려 줌)
--    status : ok / wrong(없는 코드) / expired / full
create or replace function public.peek_invite(p_code text)
returns table (status text, inviter text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_hh public.households%rowtype;
  v_name text;
begin
  select * into v_hh from public.households h where h.invite_code = v_code;
  if not found or length(v_code) <> 6 then
    return query select 'wrong'::text, null::text;
    return;
  end if;

  select coalesce(u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1))
    into v_name
  from public.seats s join auth.users u on u.id = s.user_id
  where s.household_id = v_hh.id and s.slot = 1;

  if v_hh.invite_expires_at is null or v_hh.invite_expires_at < now() then
    return query select 'expired'::text, v_name;
  elsif not exists (select 1 from public.seats s where s.household_id = v_hh.id and s.user_id is null) then
    return query select 'full'::text, v_name;
  else
    return query select 'ok'::text, v_name;
  end if;
end;
$$;

revoke execute on function public.peek_invite(text) from public;
grant execute on function public.peek_invite(text) to anon, authenticated;

-- 2. 들어가기 : 빈자리에 내 계정을 연결
--    결과 : ok / already(이미 이 집) / has_home(다른 우리 집이 있음, S8) / wrong / expired / full
create or replace function public.join_household(p_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_hh public.households%rowtype;
  v_mine uuid;
  v_seat uuid;
begin
  if auth.uid() is null then
    raise exception '로그인이 필요해요';
  end if;

  -- 같은 코드로 두 사람이 동시에 들어오지 않게 집을 잠금
  select * into v_hh from public.households h where h.invite_code = v_code for update;
  if not found or length(v_code) <> 6 then
    return 'wrong';
  end if;

  select household_id into v_mine from public.seats where user_id = auth.uid();
  if v_mine = v_hh.id then
    return 'already';
  elsif v_mine is not null then
    return 'has_home';
  end if;

  if v_hh.invite_expires_at is null or v_hh.invite_expires_at < now() then
    return 'expired';
  end if;

  select id into v_seat from public.seats
  where household_id = v_hh.id and user_id is null
  order by slot limit 1;
  if v_seat is null then
    return 'full';
  end if;

  update public.seats set user_id = auth.uid() where id = v_seat;
  update public.households set invite_code = null, invite_expires_at = null where id = v_hh.id;
  return 'ok';
end;
$$;

revoke execute on function public.join_household(text) from public, anon;
grant execute on function public.join_household(text) to authenticated;
