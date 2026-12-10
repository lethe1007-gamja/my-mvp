-- S9 : 레시피 칸 추가(D1), 제철 종류(D4), 알레르기 확인 전 공개 막기(D3)
-- 여러 번 실행해도 괜찮게 썼음

-- 1. 레시피에 칸 추가 (레시피를 넣을 때 사람이 채움)
alter table public.recipes add column if not exists menu_kind bigint references public.menu_kinds(id); -- 메뉴 종류 (온보딩 카드와 같음)
alter table public.recipes add column if not exists tastes text[] not null default '{}';             -- 맛 : 매운 것 / 향신료 / 비린 것 / 신 것 / 단 반찬 (avoid_items의 맛과 같은 이름)
alter table public.recipes add column if not exists temp text check (temp in ('따뜻한', '차가운'));
alter table public.recipes add column if not exists soup boolean;                                     -- 국물 있음
alter table public.recipes add column if not exists cook_method text;                                -- 국물 / 볶음 / 덮밥 / 면 등
alter table public.recipes add column if not exists main_ingredients text[] not null default '{}';   -- 주재료
alter table public.recipes add column if not exists storage text;                                    -- 보관·해동

-- 2. 종류에 제철(원문) 추가 (D4)
alter table public.recipes drop constraint if exists recipes_kind_check;
alter table public.recipes add constraint recipes_kind_check check (kind in ('today', 'weekend', 'seasonal'));

-- 3. 공개 막기 (D3) : 재료가 하나도 없거나, 알레르기를 확인하지 않은 재료가 있으면 공개(is_published)할 수 없음
create or replace function public.check_recipe_publishable(p_recipe_id bigint)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_names text;
begin
  if not exists (select 1 from public.recipe_ingredients where recipe_id = p_recipe_id) then
    raise exception '재료가 없는 레시피는 공개할 수 없어요';
  end if;
  select string_agg(i.name, ', ') into v_names
  from public.recipe_ingredients ri join public.ingredients i on i.id = ri.ingredient_id
  where ri.recipe_id = p_recipe_id and not i.allergens_checked;
  if v_names is not null then
    raise exception '알레르기를 확인하지 않은 재료가 있어서 공개할 수 없어요 : %', v_names;
  end if;
end;
$$;

-- 3-1. 레시피를 공개로 바꿀 때
create or replace function public.recipes_publish_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_published then
    perform public.check_recipe_publishable(new.id);
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists recipes_publish_guard on public.recipes;
create trigger recipes_publish_guard before insert or update on public.recipes
  for each row execute function public.recipes_publish_guard();

-- 3-2. 공개된 레시피에 확인 안 된 재료를 넣을 때
create or replace function public.recipe_ingredients_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.recipes r where r.id = new.recipe_id and r.is_published)
     and exists (select 1 from public.ingredients i where i.id = new.ingredient_id and not i.allergens_checked) then
    raise exception '공개된 레시피에는 알레르기를 확인한 재료만 넣을 수 있어요';
  end if;
  return new;
end;
$$;
drop trigger if exists recipe_ingredients_guard on public.recipe_ingredients;
create trigger recipe_ingredients_guard before insert or update on public.recipe_ingredients
  for each row execute function public.recipe_ingredients_guard();

-- 3-3. 공개된 레시피에 쓰인 재료의 "알레르기 확인함"을 끌 때
create or replace function public.ingredients_checked_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.allergens_checked and not new.allergens_checked and exists (
    select 1 from public.recipe_ingredients ri join public.recipes r on r.id = ri.recipe_id
    where ri.ingredient_id = new.id and r.is_published
  ) then
    raise exception '공개된 레시피에 쓰인 재료라 확인을 끌 수 없어요. 레시피를 먼저 비공개로 바꿔 주세요';
  end if;
  return new;
end;
$$;
drop trigger if exists ingredients_checked_guard on public.ingredients;
create trigger ingredients_checked_guard before update on public.ingredients
  for each row execute function public.ingredients_checked_guard();
