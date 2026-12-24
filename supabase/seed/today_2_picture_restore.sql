-- 되돌리기 : 김치볶음밥·마파두부를 예전 그림(온보딩 그림)으로 (2026-12-25)
-- 바꾸는 것은 그림 주소 2개뿐. 레시피 글과 재료는 그대로. 여러 번 실행해도 결과 같음
-- today_2_picture_apply.sql을 실행하기 전 상태로
do $run$
declare
  -- ★ true = 연습 실행 (끝까지 해 보고 전부 취소, DB 안 바뀜) / false = 진짜 반영
  v_practice boolean := true;
  v_n int;
begin
  update public.recipes r set image_url = x.url
  from (values (647, '김치볶음밥', '/thumbs/kind-11.webp'), (648, '마파두부', '/thumbs/kind-16.webp')) as x(id, name, url)
  where r.id = x.id and r.name = x.name;
  get diagnostics v_n = row_count;
  if v_n <> 2 then
    raise exception '2개가 아니에요 : %개. 번호와 이름을 확인해 주세요', v_n;
  end if;
  if v_practice then
    raise exception '연습 실행 성공 : 그림 %개. DB는 안 바뀌었어요. 진짜로 하려면 v_practice를 false로 바꿔 주세요', v_n;
  end if;
end
$run$;

-- 결과 보기 (연습 실행이면 여기까지 오지 않음)
select id, name, image_url from public.recipes where id in (647, 648) order by id;
