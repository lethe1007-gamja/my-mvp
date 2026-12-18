-- 물어보기 취소 (2026-12-19 작성자) : 홈 "짝꿍이 고르는 중" 카드의 [물어보기 취소]
-- 우리 집의 그 탭 열린 물어보기를 닫음 (closed_at). 짝꿍 링크는 "닫힌 질문"으로 보임
-- 여러 번 실행해도 괜찮음 (create or replace)

create or replace function public.cancel_ask(p_tab text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hh uuid := public.my_household_id();
begin
  if auth.uid() is null or v_hh is null then
    raise exception '로그인이 필요해요';
  end if;
  if p_tab not in ('today', 'weekend') then
    raise exception '탭이 잘못됐어요';
  end if;
  update public.asks set closed_at = now()
  where household_id = v_hh and tab = p_tab and closed_at is null;
end;
$$;

revoke execute on function public.cancel_ask(text) from public, anon;
grant execute on function public.cancel_ask(text) to authenticated;
