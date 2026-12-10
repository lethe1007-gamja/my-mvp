-- S31 : 탈퇴 (decisions A7)
-- 상대가 있으면 : 내 자리는 "떠난 사람" 자리로 바꿔 함께 쓴 기록(평가·정한 메뉴·+1·장보기)을 그 이름으로 남기고,
--   입맛·이미지·호칭은 지움. 같은 번호에 새 빈자리를 만들어 상대가 다시 초대할 수 있게 함. 답 안 온 물어보기는 닫음
-- 혼자였으면 : 우리 집과 기록을 모두 지움
-- 마지막으로 로그인 계정(auth.users)을 지움. 비밀 키 없이 본인만 부르는 DB 함수로
-- 스크랩(S22)은 계정이 지워질 때 같이 지워지게 만들 것
-- 여러 번 실행해도 괜찮게 썼음

-- 1. 떠난 사람 자리 : slot 비움(1·2 어느 자리도 아님) + 떠난 시각
alter table public.seats alter column slot drop not null;
alter table public.seats add column if not exists left_at timestamptz;

create or replace function public.leave_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_seat public.seats%rowtype;
begin
  if auth.uid() is null then
    raise exception '로그인이 필요해요';
  end if;

  select * into v_seat from public.seats where user_id = auth.uid();
  if found then
    if exists (select 1 from public.seats where household_id = v_seat.household_id and user_id is not null and id <> v_seat.id) then
      update public.asks set closed_at = now()
      where household_id = v_seat.household_id and closed_at is null and answered_at is null;
      update public.seats
      set user_id = null, slot = null, name = '떠난 사람', avatar = null,
          liked_kinds = '{}', liked_self = false, avoid_ids = '{}', allergen_names = '{}',
          avoid_self = false, allergen_self = false, avoid_recipe_ids = '{}', left_at = now()
      where id = v_seat.id;
      insert into public.seats (household_id, slot) values (v_seat.household_id, v_seat.slot);
    else
      delete from public.households where id = v_seat.household_id;
    end if;
  end if;

  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.leave_account() from public, anon;
grant execute on function public.leave_account() to authenticated;

-- 2. 초대 함수 다시 : 빈자리를 찾을 때 떠난 사람 자리(slot 없음)는 빼고 (S7 join.sql과 같고 이 조건만 더함)
-- 2-1. 코드 미리 보기 : 로그인 전에도 씀 (초대한 사람 이름과 상태만 알려 줌)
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
  where s.household_id = v_hh.id and s.slot is not null
  order by s.slot limit 1;

  if v_hh.invite_expires_at is null or v_hh.invite_expires_at < now() then
    return query select 'expired'::text, v_name;
  elsif not exists (select 1 from public.seats s where s.household_id = v_hh.id and s.user_id is null and s.slot is not null) then
    return query select 'full'::text, v_name;
  else
    return query select 'ok'::text, v_name;
  end if;
end;
$$;

revoke execute on function public.peek_invite(text) from public;
grant execute on function public.peek_invite(text) to anon, authenticated;

-- 2-2. 들어가기 : 빈자리에 내 계정을 연결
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
  where household_id = v_hh.id and user_id is null and slot is not null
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
