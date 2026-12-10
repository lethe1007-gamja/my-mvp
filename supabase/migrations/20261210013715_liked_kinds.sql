-- S4 : 좋아하는 메뉴 고르기 (온보딩 1)
-- menu_kinds = 온보딩 메뉴 카드 목록 (콘텐츠, D1 "메뉴 종류"와 같은 이름). 대시보드에서만 고침
-- seats.liked_kinds = 자리별로 고른 메뉴, liked_self = 본인이 직접 고쳤는지 (A2)
-- 여러 번 실행해도 괜찮게 썼음

-- 1. 메뉴 카드 표
create table if not exists public.menu_kinds (
  id bigint generated always as identity primary key,
  name text not null unique,
  image_url text,                       -- 없으면 이름만 보여 줌 (D6)
  sort smallint not null default 0
);
insert into public.menu_kinds (name, sort) values
  ('김치찌개',1),('된장찌개',2),('카레',3),('제육볶음',4),('비빔밥',5),('쌀국수',6),
  ('닭볶음탕',7),('불고기',8),('떡볶이',9),('파스타',10),('김치볶음밥',11),('순두부찌개',12),
  ('부대찌개',13),('갈비찜',14),('잡채',15),('마파두부',16),('오므라이스',17),('돈가스',18)
on conflict (name) do nothing;

alter table public.menu_kinds enable row level security;
grant select on public.menu_kinds to anon, authenticated;
drop policy if exists "누구나 읽기" on public.menu_kinds;
create policy "누구나 읽기" on public.menu_kinds for select to anon, authenticated using (true);

-- 2. 자리 표에 입맛 칸
alter table public.seats add column if not exists liked_kinds bigint[] not null default '{}';
alter table public.seats add column if not exists liked_self boolean not null default false;

-- 3. 좋아하는 메뉴 저장 (자리 번호 1|2, 메뉴 id 목록)
--   내 자리 : 늘 저장, liked_self = true
--   상대 자리 : 상대가 직접 고친 적이 없을 때만 저장 (A2)
create or replace function public.save_liked_kinds(p_slot smallint, p_ids bigint[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat public.seats%rowtype;
  v_ids bigint[];
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;

  select * into v_seat from public.seats where household_id = v_hh and slot = p_slot;
  if not found then
    raise exception '자리를 찾을 수 없어요';
  end if;

  -- 있는 메뉴만, 중복 없이
  select coalesce(array_agg(m.id order by m.sort), '{}') into v_ids
  from public.menu_kinds m where m.id = any(coalesce(p_ids, '{}'));

  if v_seat.user_id = auth.uid() then
    update public.seats set liked_kinds = v_ids, liked_self = true where id = v_seat.id;
  elsif v_seat.liked_self then
    raise exception '상대가 직접 고른 칸이라 바꿀 수 없어요';
  else
    update public.seats set liked_kinds = v_ids where id = v_seat.id;
  end if;
end;
$$;

revoke execute on function public.save_liked_kinds(smallint, bigint[]) from public, anon;
grant execute on function public.save_liked_kinds(smallint, bigint[]) to authenticated;
