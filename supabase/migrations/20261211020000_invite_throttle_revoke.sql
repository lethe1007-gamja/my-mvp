-- RLS 점검(2026-12-11) 후속 : 보안 주의점 2건
-- 1) peek_invite : 로그인 없이 6자리 코드를 무제한 시도할 수 있고, 맞으면 상대 이메일 앞부분이 나오던 것을 막음
--    - 이름은 seats.name(프로필 호칭) → 소셜 계정 이름 순으로만 쓰고 이메일은 쓰지 않음
--    - 틀린 코드 시도를 기록하고, 최근 1분에 20번을 넘으면 맞는 코드도 'wrong'으로 답함
--      (앱이 서버(Vercel)에서 부르기 때문에 사용자별 IP로는 나눌 수 없어 전체 합계로 제한)
-- 2) 안 쓰는 공개 실행 권한 정리 : 트리거 함수 3개 + check_recipe_publishable
--    (kst_* 4개는 앱이 직접 부르므로 그대로 둠)

-- 1) 틀린 초대 코드 시도 기록 (앱 키로는 읽기·쓰기 모두 불가, 함수 안에서만 씀)
create table if not exists public.invite_misses (
  id bigint generated always as identity primary key,
  at timestamptz not null default now()
);
create index if not exists invite_misses_at on public.invite_misses (at);
alter table public.invite_misses enable row level security;
revoke all on public.invite_misses from anon, authenticated;

create or replace function public.peek_invite(p_code text)
returns table (status text, inviter text)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_hh public.households%rowtype;
  v_name text;
begin
  delete from public.invite_misses where at < now() - interval '1 hour';

  if (select count(*) from public.invite_misses where at > now() - interval '1 minute') >= 20 then
    return query select 'wrong'::text, null::text;
    return;
  end if;

  select * into v_hh from public.households h where h.invite_code = v_code;
  if not found or length(v_code) <> 6 then
    insert into public.invite_misses default values;
    return query select 'wrong'::text, null::text;
    return;
  end if;

  select coalesce(s.name, u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'full_name')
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

-- 2) 트리거 함수·검증 함수는 앱 키(anon·authenticated)로 부를 일이 없으므로 실행 권한을 거둠
--    (트리거는 실행할 때 호출한 사람의 실행 권한을 보지 않고, 운영자 작업은 postgres·service_role이 하므로 그 둘에는 명시로 줌)
revoke execute on function public.recipes_publish_guard() from public, anon, authenticated;
revoke execute on function public.recipe_ingredients_guard() from public, anon, authenticated;
revoke execute on function public.ingredients_checked_guard() from public, anon, authenticated;
revoke execute on function public.check_recipe_publishable(bigint) from public, anon, authenticated;
grant execute on function public.recipes_publish_guard() to postgres, service_role;
grant execute on function public.recipe_ingredients_guard() to postgres, service_role;
grant execute on function public.ingredients_checked_guard() to postgres, service_role;
grant execute on function public.check_recipe_publishable(bigint) to postgres, service_role;
