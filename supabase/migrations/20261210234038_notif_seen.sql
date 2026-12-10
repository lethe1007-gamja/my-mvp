-- S24 : 종 알림 (decisions B7, 2026-12-10 챙김 알림 추가). 알림은 따로 저장하지 않고 기록(물어보기·기록장·자리·회차)에서 골라 보여 줌
-- 사람마다 "마지막으로 알림 목록을 본 시각"만 저장 → 그 뒤에 상대가 한 일이 있으면 종에 점
-- 여러 번 실행해도 괜찮게 썼음

alter table public.seats add column if not exists notif_seen_at timestamptz;
-- 상대가 우리 집에 들어온 시각 (알림 "OO가 우리 집에 들어왔어요")
alter table public.seats add column if not exists joined_at timestamptz;
-- 레시피 냉동 보관 일수 (알림 "냉동 보관 N일 남았어요"). 출처를 확인한 레시피만 운영자가 넣음, 비어 있으면 "만든 지 2주" 알림으로 대신
alter table public.recipes add column if not exists freeze_days smallint check (freeze_days is null or freeze_days > 0);

-- 알림 목록을 열면 모두 읽음
create or replace function public.mark_notifs_seen()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.seats set notif_seen_at = now() where user_id = auth.uid();
$$;

revoke execute on function public.mark_notifs_seen() from public, anon;
grant execute on function public.mark_notifs_seen() to authenticated;

-- 우리 집 들어오기 : S31(leave.sql) 내용 그대로 + 들어온 시각 기록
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

  update public.seats set user_id = auth.uid(), joined_at = now() where id = v_seat;
  update public.households set invite_code = null, invite_expires_at = null where id = v_hh.id;
  return 'ok';
end;
$$;

revoke execute on function public.join_household(text) from public, anon;
grant execute on function public.join_household(text) to authenticated;
