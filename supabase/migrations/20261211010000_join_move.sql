-- S8 : 이미 우리 집이 있는 사람이 초대를 받는다 (decisions A6)
-- 입맛·이미지·이름·스크랩만 가져가고, 내가 쓰던 우리 집(결정 메뉴·물어보기·기록·공유)은 지움
-- 스크랩은 계정(user_id)에 붙어 있어서 따로 옮길 게 없음 (A8)
-- p_move = false : 다른 우리 집이 있으면 'has_home'만 알려 줌 (화면이 "옮길까요?"를 묻는 데 씀)
-- p_move = true  : 확인을 받은 뒤 옮김
-- 내 우리 집에 이미 상대가 있으면 상대 집이 사라지므로 옮기지 않음 → 'has_partner'
-- 결과 : ok / already / has_home / has_partner / wrong / expired / full
-- 여러 번 실행해도 괜찮게 썼음

drop function if exists public.join_household(text);

create or replace function public.join_household(p_code text, p_move boolean default false)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_hh public.households%rowtype;
  v_mine uuid;
  v_old public.seats%rowtype;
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

  select * into v_old from public.seats where user_id = auth.uid();
  v_mine := v_old.household_id;
  if v_mine = v_hh.id then
    return 'already';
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

  if v_mine is not null then
    if exists (select 1 from public.seats where household_id = v_mine and user_id is not null and id <> v_old.id) then
      return 'has_partner';
    end if;
    if not p_move then
      return 'has_home';
    end if;
    -- 내 입맛·이미지·이름을 초대받은 자리로 옮김 (비어 있으면 상대가 적어 둔 칸을 그대로 둠, A2·A3)
    update public.seats s
    set name = coalesce(v_old.name, s.name),
        avatar = coalesce(v_old.avatar, s.avatar),
        liked_kinds = case when cardinality(v_old.liked_kinds) > 0 then v_old.liked_kinds else s.liked_kinds end,
        liked_self = (cardinality(v_old.liked_kinds) > 0) or s.liked_self,
        avoid_ids = case when cardinality(v_old.avoid_ids) > 0 or v_old.avoid_self then v_old.avoid_ids else s.avoid_ids end,
        avoid_self = v_old.avoid_self or s.avoid_self,
        allergen_names = case when cardinality(v_old.allergen_names) > 0 or v_old.allergen_self then v_old.allergen_names else s.allergen_names end,
        allergen_self = v_old.allergen_self or s.allergen_self,
        avoid_recipe_ids = v_old.avoid_recipe_ids
    where s.id = v_seat;
    -- 내가 쓰던 우리 집 지움 (자리·결정 메뉴·물어보기·기록이 같이 지워짐)
    delete from public.households where id = v_mine;
  end if;

  update public.seats set user_id = auth.uid(), joined_at = now() where id = v_seat;
  update public.households set invite_code = null, invite_expires_at = null where id = v_hh.id;
  return 'ok';
end;
$$;

revoke execute on function public.join_household(text, boolean) from public, anon;
grant execute on function public.join_household(text, boolean) to authenticated;
