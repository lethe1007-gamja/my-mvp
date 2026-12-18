-- answer_ask 닫힌 질문 오류 문구 (2026-12-19)
-- 예전엔 닫힌 질문이면 늘 "새 질문이 있어서 닫힌 질문이에요". 물어보기 취소(cancel_ask)가 생겨서
-- 새 질문이 열려 있을 때만 그 문구, 아니면 "닫힌 질문이에요 · 질문을 취소했거나 메뉴를 이미 정했어요"
-- 나머지는 20261210061919_ask_answer.sql과 똑같음. 여러 번 실행해도 괜찮음 (create or replace)

create or replace function public.answer_ask(p_token text, p_liked bigint[], p_all_bad boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  a public.asks%rowtype;
  v_seat uuid;
  v_liked bigint[];
begin
  select * into a from public.asks where token = p_token for update;
  if not found then raise exception '질문을 찾을 수 없어요'; end if;
  if a.answered_at is not null then raise exception '이미 답한 질문이에요'; end if;
  -- 닫힌 질문 : 새 질문이 열려 있으면 "다시 물어봄", 없으면 취소했거나 메뉴를 이미 정함 (12-19 물어보기 취소)
  if a.closed_at is not null then
    if exists (select 1 from public.asks n
               where n.household_id = a.household_id and n.tab = a.tab and n.closed_at is null and n.expires_at > now()) then
      raise exception '새 질문이 있어서 닫힌 질문이에요';
    end if;
    raise exception '닫힌 질문이에요 · 질문을 취소했거나 메뉴를 이미 정했어요';
  end if;
  if a.expires_at <= now() then raise exception '기간이 지난 질문이에요'; end if;

  -- 로그인한 그 집 사람이면 자리를 남김. 보낸 사람 본인은 답할 수 없음
  if auth.uid() is not null then
    select id into v_seat from public.seats where user_id = auth.uid() and household_id = a.household_id;
    if v_seat is not null and v_seat = a.created_by then
      raise exception '내가 보낸 질문이에요';
    end if;
  end if;

  select coalesce(array_agg(x order by x), '{}') into v_liked
  from unnest(coalesce(p_liked, '{}')) x where x = any(a.recipe_ids);

  if coalesce(p_all_bad, false) then
    v_liked := '{}';
  elsif cardinality(v_liked) = 0 then
    raise exception '좋아요를 하나 이상 골라 주세요';
  end if;

  update public.asks
  set answer_liked = v_liked, answer_all_bad = coalesce(p_all_bad, false), answered_at = now(), answered_seat = v_seat
  where id = a.id;
end;
$$;

revoke execute on function public.answer_ask(text, bigint[], boolean) from public;
grant execute on function public.answer_ask(text, bigint[], boolean) to anon, authenticated;
