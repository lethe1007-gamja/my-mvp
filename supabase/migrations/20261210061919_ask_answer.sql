-- S14 : 받은 사람이 답하기 (A4, B3)
-- 로그인 없이 링크 열쇠로 그 물어보기 1건만 읽고 답함 (DB 함수만, 표는 직접 못 읽음)
-- 여러 번 실행해도 괜찮게 썼음

alter table public.asks add column if not exists answer_liked bigint[];             -- 좋아요 누른 후보
alter table public.asks add column if not exists answer_all_bad boolean not null default false; -- 다 별로예요
alter table public.asks add column if not exists answered_at timestamptz;
alter table public.asks add column if not exists answered_seat uuid references public.seats(id) on delete set null; -- 로그인한 그 집 사람이면 자리, 링크로 답하면 비어 있음

-- 질문 보기 : 상태(open|answered|closed|expired), 후보, 보낸 사람 이름, 닫혔으면 새 질문 열쇠
create or replace function public.get_ask(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a public.asks%rowtype;
  v_latest text;
begin
  select * into a from public.asks where token = p_token;
  if not found then
    return jsonb_build_object('status', 'none');
  end if;

  if a.closed_at is not null then
    select token into v_latest from public.asks
    where household_id = a.household_id and tab = a.tab and closed_at is null and expires_at > now()
    order by created_at desc limit 1;
  end if;

  return jsonb_build_object(
    'status', case
      when a.answered_at is not null then 'answered'
      when a.closed_at is not null then 'closed'
      when a.expires_at <= now() then 'expired'
      else 'open' end,
    'tab', a.tab,
    'latest_token', v_latest,
    'asker', (select s.name from public.seats s where s.id = a.created_by),
    'expires_at', a.expires_at,
    'recipes', coalesce((
      select jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'minutes', r.minutes, 'servings', r.servings, 'image_url', r.image_url) order by u.ord)
      from unnest(a.recipe_ids) with ordinality as u(id, ord)
      join public.recipes r on r.id = u.id and r.is_published
    ), '[]'::jsonb)
  );
end;
$$;

-- 답 보내기 : 좋아요 후보 목록 또는 다 별로예요. 1번만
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
  if a.closed_at is not null then raise exception '새 질문이 있어서 닫힌 질문이에요'; end if;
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

revoke execute on function public.get_ask(text) from public;
revoke execute on function public.answer_ask(text, bigint[], boolean) from public;
grant execute on function public.get_ask(text) to anon, authenticated;
grant execute on function public.answer_ask(text, bigint[], boolean) to anon, authenticated;
