-- "안 먹는 재료"의 소고기·해산물 묶음 더 채우기 (2026-12-25) : 가공식품 등 재료 18개
-- 기준 : 재료 사전 알레르기 정보에 쇠고기가 있으면 소고기·고기, 조개류가 있으면 해산물 묶음에도 넣음 (allergens_processed_apply.sql 다음에 만듦)
-- 있던 묶음은 그대로 두고 더하기만 함. 알레르기·레시피·화면 코드는 그대로
-- 처음에는 연습 실행으로 되어 있음 (v_practice). 여러 번 실행해도 결과 같음. 되돌리기 : avoid_groups_more_restore.sql

do $run$
declare
  -- ★ true = 연습 실행 (끝까지 해 보고 전부 취소, DB 안 바뀜) / false = 진짜 반영
  v_practice boolean := true;
  v_rows jsonb := $data$[
{"id":9,"n":"만두","was":["돼지고기","소고기","고기"],"g":["돼지고기","소고기","고기","해산물"]},
{"id":154,"n":"김치","was":["해산물"],"g":["해산물","소고기","고기"]},
{"id":163,"n":"카레가루","was":[],"g":["소고기","고기","해산물"]},
{"id":246,"n":"사각어묵","was":["해산물"],"g":["해산물","소고기","고기"]},
{"id":312,"n":"프랑크소시지","was":["돼지고기","고기"],"g":["돼지고기","고기","소고기","해산물"]},
{"id":321,"n":"훈제오리","was":["고기"],"g":["고기","소고기"]},
{"id":370,"n":"묵은지","was":["해산물"],"g":["해산물","소고기","고기"]},
{"id":386,"n":"소시지","was":["돼지고기","고기"],"g":["돼지고기","고기","소고기","해산물"]},
{"id":388,"n":"시판 만두","was":["돼지고기","소고기","고기"],"g":["돼지고기","소고기","고기","해산물"]},
{"id":400,"n":"옛날 소시지","was":["돼지고기","고기"],"g":["돼지고기","고기","소고기","해산물"]},
{"id":426,"n":"카레맛 소시지","was":["돼지고기","고기"],"g":["돼지고기","고기","소고기","해산물"]},
{"id":480,"n":"김칫국물","was":["해산물"],"g":["해산물","소고기","고기"]},
{"id":790,"n":"돈가스소스","was":["돼지고기","고기"],"g":["돼지고기","고기","소고기","해산물"]},
{"id":1022,"n":"훈제오리 슬라이스","was":["고기"],"g":["고기","소고기"]},
{"id":1139,"n":"비엔나소시지","was":["돼지고기","고기"],"g":["돼지고기","고기","소고기","해산물"]},
{"id":1430,"n":"배추김치","was":["해산물"],"g":["해산물","소고기","고기"]},
{"id":1759,"n":"모둠 어묵","was":["해산물"],"g":["해산물","소고기","고기"]},
{"id":1973,"n":"어묵","was":["해산물"],"g":["해산물","소고기","고기"]}
]$data$::jsonb;
  v_miss text;
  v_n int;
begin
  -- 확인 1 : 번호와 이름이 맞고, 묶음이 예상한 값(바꾸기 전 또는 이미 바꾼 뒤)인지
  select string_agg(x.n, ', ') into v_miss
  from jsonb_to_recordset(v_rows) as x(id bigint, n text, was jsonb, g jsonb)
  where not exists (
    select 1 from public.ingredients i
    where i.id = x.id and i.name = x.n and to_jsonb(i.groups) in (x.was, x.g)
  );
  if v_miss is not null then
    raise exception '재료 사전과 달라요 : %', v_miss;
  end if;

  update public.ingredients i
  set groups = array(select jsonb_array_elements_text(x.g))
  from jsonb_to_recordset(v_rows) as x(id bigint, n text, g jsonb)
  where i.id = x.id;
  get diagnostics v_n = row_count;
  if v_n <> 18 then
    raise exception '바꾼 재료가 18개가 아니에요 : %개', v_n;
  end if;

  if v_practice then
    raise exception '연습 실행 성공 : 재료 %개. DB는 안 바뀌었어요. 진짜로 하려면 v_practice를 false로 바꿔 주세요', v_n;
  end if;
  raise notice '반영 끝 : 재료 %개', v_n;
end
$run$;

-- 결과 보기 : 소고기·해산물·고기 전체를 고르면 빠지는 메뉴 개수 (연습 실행이면 여기까지 오지 않음)
select a.name,
  (select count(distinct r.id) from public.recipes r
    join public.recipe_ingredients ri on ri.recipe_id = r.id
    join public.ingredients i on i.id = ri.ingredient_id
    where r.is_published and (i.name = a.match_value or a.match_value = any(i.groups))) as hidden
from public.avoid_items a where a.match_value in ('소고기', '해산물', '고기') order by a.sort;
