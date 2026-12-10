-- S6 : 상대에게 초대를 보낸다 (decisions A9)
-- households.invite_code = 대문자+숫자 6자리 (0·O·1·I·L 제외), invite_expires_at = 만든 때부터 7일
-- 새로 만들면 이전 코드·링크는 안 먹힘. 2명이 다 찼으면 만들지 않음. 코드를 보고 만드는 건 그 집 사람만
-- 여러 번 실행해도 괜찮게 썼음

alter table public.households add column if not exists invite_code text;
alter table public.households add column if not exists invite_expires_at timestamptz;
create unique index if not exists households_invite_code on public.households (invite_code) where invite_code is not null;

create or replace function public.create_invite()
returns table (code text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_code text;
  v_exp timestamptz := now() + interval '7 days';
  i int;
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if (select count(*) from public.seats where household_id = v_hh and user_id is not null) >= 2 then
    raise exception '우리 집이 다 찼어요';
  end if;
  loop
    v_code := '';
    for i in 1..6 loop
      v_code := v_code || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    end loop;
    exit when not exists (select 1 from public.households h where h.invite_code = v_code);
  end loop;
  update public.households set invite_code = v_code, invite_expires_at = v_exp where id = v_hh;
  return query select v_code, v_exp;
end;
$$;

revoke execute on function public.create_invite() from public, anon;
grant execute on function public.create_invite() to authenticated;
