-- S30 : 프로필 이미지·부르는 이름 (PRD "프로필 화면", decisions A2)
-- seats.avatar = 일러스트 id (m1~m5 남자, f1~f5 여자). 비어 있으면 기본 이미지
-- 부르는 이름은 이미 있던 seats.name 칸을 씀 (물어보기 링크의 "OO님"도 이 칸을 읽음)
-- 이미지·이름은 본인만 고침 (상대 것은 보기만)
-- 여러 번 실행해도 괜찮게 썼음

alter table public.seats add column if not exists avatar text;

create or replace function public.save_profile(p_avatar text, p_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := nullif(trim(coalesce(p_name, '')), '');
begin
  if auth.uid() is null then
    raise exception '로그인이 필요해요';
  end if;
  if p_avatar is not null and p_avatar !~ '^[mf][1-5]$' then
    raise exception '없는 이미지예요';
  end if;
  if char_length(v_name) > 10 then
    raise exception '부르는 이름은 10자까지예요';
  end if;
  update public.seats set avatar = p_avatar, name = v_name where user_id = auth.uid();
  if not found then
    raise exception '자리를 찾을 수 없어요';
  end if;
end;
$$;

revoke execute on function public.save_profile(text, text) from public, anon;
grant execute on function public.save_profile(text, text) to authenticated;
