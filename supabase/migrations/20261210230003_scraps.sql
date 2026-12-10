-- S22 : 레시피 스크랩 (decisions A8 : 개인 것)
-- 내 것만 읽음. 저장·취소는 DB 함수로만. 계정이 지워지면(탈퇴 S31) 같이 지워짐
-- 인기 순위(전체 스크랩 수)는 나중에 DB 함수로 수만 셈 (C1 : 5번 이상일 때만 태그)
-- 여러 번 실행해도 괜찮게 썼음

create table if not exists public.scraps (
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_id bigint not null references public.recipes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);
create index if not exists scraps_recipe on public.scraps (recipe_id);

alter table public.scraps enable row level security;
revoke insert, update, delete on public.scraps from anon, authenticated;
grant select on public.scraps to authenticated;
drop policy if exists "내 스크랩만 읽기" on public.scraps;
create policy "내 스크랩만 읽기" on public.scraps for select to authenticated using (user_id = auth.uid());

-- 누를 때마다 켜고 끔. 결과 : true = 스크랩함, false = 뺌
create or replace function public.toggle_scrap(p_recipe_id bigint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception '로그인이 필요해요';
  end if;
  delete from public.scraps where user_id = auth.uid() and recipe_id = p_recipe_id;
  if found then
    return false;
  end if;
  -- 공개된 레시피만
  if not exists (select 1 from public.recipes where id = p_recipe_id and is_published) then
    raise exception '레시피를 찾을 수 없어요';
  end if;
  insert into public.scraps (user_id, recipe_id) values (auth.uid(), p_recipe_id);
  return true;
end;
$$;

revoke execute on function public.toggle_scrap(bigint) from public, anon;
grant execute on function public.toggle_scrap(bigint) to authenticated;
