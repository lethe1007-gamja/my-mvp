-- S5 : 못 먹는 것·알레르기 고르기 (온보딩 2)
-- avoid_items = 못 먹는 것 칩 목록 (콘텐츠, D2). 대시보드에서만 고침
--   match_kind 'group' : 재료 사전 ingredients.groups에 match_value가 들어 있는 재료를 쓴 레시피를 뺌
--   match_kind 'taste' : 레시피의 맛 칸(D1, 레시피 슬라이스에서 추가)에 match_value가 있으면 뺌
-- seats : avoid_ids(못 먹는 것), allergen_names(알레르기, allergens 표의 이름), 칸마다 본인이 고쳤는지(A2)
-- 여러 번 실행해도 괜찮게 썼음

-- 1. 못 먹는 것 칩 표
create table if not exists public.avoid_items (
  id bigint generated always as identity primary key,
  grp text not null,                   -- 화면 묶음 이름
  name text not null unique,           -- 칩 이름
  match_kind text not null check (match_kind in ('group', 'taste')),
  match_value text not null,           -- 재료 묶음 이름 또는 맛 이름
  sort smallint not null default 0
);
insert into public.avoid_items (grp, name, match_kind, match_value, sort) values
  ('채소·향','가지','group','가지',1),
  ('채소·향','오이','group','오이',2),
  ('채소·향','고수','group','고수',3),
  ('채소·향','버섯','group','버섯',4),
  ('채소·향','당근','group','당근',5),
  ('채소·향','피망·파프리카','group','피망·파프리카',6),
  ('채소·향','셀러리','group','셀러리',7),
  ('채소·향','깻잎','group','깻잎',8),
  ('채소·향','미나리','group','미나리',9),
  ('식감·부위','내장 (곱창·순대)','group','내장',11),
  ('식감·부위','날것 (회·육회)','group','날것',12),
  ('식감·부위','비계','group','비계',13),
  ('식감·부위','껍질 (닭·생선)','group','껍질',14),
  ('식감·부위','가시 많은 생선','group','가시 많은 생선',15),
  ('맛','매운 것','taste','매운 것',21),
  ('맛','향신료 (마라·카레향)','taste','향신료',22),
  ('맛','비린 것','taste','비린 것',23),
  ('맛','신 것','taste','신 것',24),
  ('맛','단 반찬','taste','단 반찬',25),
  ('안 먹는 고기 (종교·신념)','돼지고기','group','돼지고기',31),
  ('안 먹는 고기 (종교·신념)','소고기','group','소고기',32),
  ('안 먹는 고기 (종교·신념)','양고기','group','양고기',33),
  ('안 먹는 고기 (종교·신념)','해산물 전체','group','해산물',34),
  ('안 먹는 고기 (종교·신념)','고기 전체 (채식)','group','고기',35)
on conflict (name) do nothing;

alter table public.avoid_items enable row level security;
grant select on public.avoid_items to anon, authenticated;
drop policy if exists "누구나 읽기" on public.avoid_items;
create policy "누구나 읽기" on public.avoid_items for select to anon, authenticated using (true);

-- 2. 재료 사전에 묶음 칸 (예 : 새우 → {해산물}, 곱창 → {내장, 소고기}). 채우는 건 레시피를 넣을 때
alter table public.ingredients add column if not exists groups text[] not null default '{}';

-- 3. 자리 표에 칸 추가
alter table public.seats add column if not exists avoid_ids bigint[] not null default '{}';
alter table public.seats add column if not exists allergen_names text[] not null default '{}';
alter table public.seats add column if not exists avoid_self boolean not null default false;
alter table public.seats add column if not exists allergen_self boolean not null default false;

-- 4. 저장 (자리 번호, 못 먹는 것 id 목록, 알레르기 이름 목록)
--   내 자리 : 늘 저장, 두 칸 모두 본인이 고친 것으로 표시
--   상대 자리 : 상대가 직접 고친 칸은 그대로 두고, 안 고친 칸만 바꿈 (A2)
create or replace function public.save_avoid(p_slot smallint, p_avoid_ids bigint[], p_allergens text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
  v_seat public.seats%rowtype;
  v_avoid bigint[];
  v_all text[];
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;

  select * into v_seat from public.seats where household_id = v_hh and slot = p_slot;
  if not found then
    raise exception '자리를 찾을 수 없어요';
  end if;

  -- 목록에 있는 것만
  select coalesce(array_agg(a.id order by a.sort), '{}') into v_avoid
  from public.avoid_items a where a.id = any(coalesce(p_avoid_ids, '{}'));
  select coalesce(array_agg(a.name order by a.sort), '{}') into v_all
  from public.allergens a where a.name = any(coalesce(p_allergens, '{}'));

  if v_seat.user_id = auth.uid() then
    update public.seats
      set avoid_ids = v_avoid, allergen_names = v_all, avoid_self = true, allergen_self = true
      where id = v_seat.id;
  else
    update public.seats
      set avoid_ids = case when avoid_self then avoid_ids else v_avoid end,
          allergen_names = case when allergen_self then allergen_names else v_all end
      where id = v_seat.id;
  end if;
end;
$$;

revoke execute on function public.save_avoid(smallint, bigint[], text[]) from public, anon;
grant execute on function public.save_avoid(smallint, bigint[], text[]) to authenticated;
