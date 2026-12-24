-- 제철 메뉴 6개의 재료와 만드는 법을 새 그림에 맞추기 (2026-12-25 : docs/decisions.md "제철 레시피 87개 새 틀")
-- 대상 : 고구마 닭조림 · 알밤 카레 · 한라봉 닭가슴살 샐러드 · 우엉비빔밥 · 참외샐러드 · 대추영양밥
-- 바뀌는 것은 재료·만드는 법·시간(우엉비빔밥만). 이름·그림·추천에 쓰는 값은 그대로
-- seasonal_83_apply.sql 다음에 실행하는 파일. 그 파일을 다시 돌리면 이 6개가 예전 글로 돌아가니, 그때는 이 파일도 다시 실행
-- 중간에 하나라도 안 맞으면 전부 취소됨. 처음에는 연습 실행으로 되어 있음 (v_practice). 여러 번 실행해도 결과 같음
-- 되돌리기 : seasonal_6_picture_restore.sql. 내용은 utils/recipeDraftsSeasonal.ts에서 옮김 (간·시간은 Claude 추정)

do $run$
declare
  -- ★ true = 연습 실행 (끝까지 해 보고 전부 취소, DB 안 바뀜) / false = 진짜 반영
  v_practice boolean := true;
  v_rows jsonb := $data$[
{"id":12,"was":"고구마 닭조림","name":"고구마 닭조림","kind":"seasonal","minutes":25,"cookware":"냄비","cookware_count":1,"servings":1,"freezable":true,"steps":[{"title":"재료 썰기","time":"6분","text":"고구마는 껍질째 씻어 한입 크기로 썰고 찬물에 담가 둬요. 닭고기와 당근도 한입 크기로, 양파는 굵게, 대파와 홍고추는 어슷하게 썰어요. 양념장은 섞어 둬요."},{"title":"닭고기 굽기","fire":"중간 불","time":"5분","text":"냄비에 식용유를 두르고 닭고기를 앞뒤로 구워요.","cue":"겉이 노릇해지면 다음으로 가요"},{"title":"조리기","fire":"중간 불","time":"12분","text":"물기를 뺀 고구마와 당근, 양파, 양념장을 넣고 뚜껑을 덮어 끓여요.","cue":"고구마와 당근에 젓가락이 쑥 들어가면 다음으로 가요"},{"title":"윤기 내기","fire":"센 불","time":"2분","text":"뚜껑을 열고 국물을 끼얹어 가며 조려요. 대파, 홍고추, 참깨를 뿌려요.","cue":"국물이 바닥에 자작하게 남으면 불을 꺼요"},"※ 고구마를 자주 뒤적이면 부서져요. 냄비를 살살 흔들어 주세요."],"image_url":"/thumbs/recipe-12.webp","source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":[],"temp":"따뜻한","soup":false,"cook_method":"조림","main_ingredients":["닭고기","고구마"],"is_published":true,"allergens":["닭고기","대두","밀"],"ings":[{"n":"고구마","a":1,"u":"개","m":"중간 크기","s":1},{"n":"닭다리살","a":300,"u":"g","m":null,"s":2},{"n":"양파","a":0.5,"u":"개","m":null,"s":3},{"n":"당근","a":0.25,"u":"개","m":null,"s":4},{"n":"대파","a":0.5,"u":"대","m":null,"s":5},{"n":"홍고추","a":0.5,"u":"개","m":"없으면 빼도 돼요","s":6},{"n":"식용유","a":1,"u":"큰술","m":null,"s":7},{"n":"참깨","a":null,"u":null,"m":"조금","s":8},{"n":"간장","a":4,"u":"큰술","m":"양념장","s":9},{"n":"올리고당","a":2,"u":"큰술","m":"양념장","s":10},{"n":"맛술","a":2,"u":"큰술","m":"양념장","s":11},{"n":"마늘","a":1,"u":"큰술","m":"다진 것, 양념장","s":12},{"n":"물","a":200,"u":"ml","m":"종이컵 1컵쯤, 양념장","s":13},{"n":"참기름","a":0.5,"u":"큰술","m":"양념장","s":14},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 3번, 양념장","s":15}]},
{"id":43,"was":"알밤 카레","name":"알밤 카레","kind":"seasonal","minutes":30,"cookware":"냄비","cookware_count":1,"servings":1,"freezable":true,"steps":[{"title":"재료 썰기","time":"6분","text":"밤은 반으로, 닭가슴살과 양파, 당근, 감자는 한입 크기로 썰어요. 쪽파는 송송 썰어요."},{"title":"볶기","fire":"중간 불","time":"5분","text":"냄비에 식용유를 두르고 닭가슴살, 양파, 당근, 감자, 밤을 볶아요.","cue":"닭고기 겉이 하얗게 변하면 다음으로 가요"},{"title":"끓이기","fire":"중간 불","time":"12분","text":"물을 붓고 끓여요.","cue":"밤과 감자에 젓가락이 쑥 들어가면 다음으로 가요"},{"title":"카레 풀기","fire":"약한 불","time":"5분","text":"불을 줄이고 카레를 넣어 저어 가며 끓여요. 밥에 얹고 쪽파를 뿌려요.","cue":"숟가락 뒤에 묻을 만큼 걸쭉해지면 불을 꺼요"},"※ 감자는 얼리면 퍼석해져요. 얼릴 몫은 감자를 으깨 섞어 주세요.","※ 깐 밤을 사면 껍질 벗기는 시간이 줄어요."],"image_url":"/thumbs/recipe-43.webp","source":"농식품 올바로 레시피를 집에서 하기 쉽게 정리했어요","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":["향신료"],"temp":"따뜻한","soup":false,"cook_method":"덮밥","main_ingredients":["닭고기","밤"],"is_published":true,"allergens":["닭고기","대두","밀","우유"],"ings":[{"n":"밤","a":9,"u":"개","m":"깐 것","s":1},{"n":"닭가슴살","a":1,"u":"쪽","m":null,"s":2},{"n":"양파","a":0.5,"u":"개","m":null,"s":3},{"n":"당근","a":0.25,"u":"개","m":null,"s":4},{"n":"감자","a":1,"u":"개","m":"중간 크기","s":5},{"n":"쪽파","a":null,"u":null,"m":"조금","s":6},{"n":"밥","a":2,"u":"공기","m":null,"s":7},{"n":"식용유","a":1,"u":"큰술","m":null,"s":8},{"n":"물","a":600,"u":"ml","m":"종이컵 3컵쯤","s":9},{"n":"고형카레","a":3,"u":"조각","m":null,"s":10}]},
{"id":86,"was":"한라봉 닭가슴살 샐러드","name":"한라봉 닭가슴살 샐러드","kind":"seasonal","minutes":25,"cookware":"냄비","cookware_count":1,"servings":1,"freezable":false,"steps":[{"title":"닭고기 삶기","fire":"중약 불","time":"15분","text":"냄비에 닭가슴살이 잠길 만큼 물을 붓고 소금을 넣어 삶아요.","cue":"가장 두꺼운 곳을 찔러 맑은 물이 나오면 건져요"},{"title":"채소 준비하기","time":"6분","text":"닭고기를 삶는 동안 양상추와 어린잎채소를 씻어 물기를 빼고 한입 크기로 뜯어요. 오이와 적양파는 얇게, 방울토마토는 반으로 썰어요."},{"title":"한라봉 썰기","time":"4분","text":"한라봉은 껍질을 벗겨 ¾은 한입 크기로 썰고, 나머지는 즙을 짜 소스 재료와 섞어요."},{"title":"담기","time":"2분","text":"닭고기를 결대로 찢어 채소, 한라봉과 담고 아몬드를 올려요. 먹기 직전에 소스를 뿌려요."},"※ 적양파가 매우면 찬물에 5분 담갔다 쓰세요.","※ 시판 삶은 닭가슴살을 쓰면 10분이면 돼요."],"image_url":"/thumbs/recipe-86.webp","source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":["신 것"],"temp":"차가운","soup":false,"cook_method":"샐러드","main_ingredients":["닭고기","한라봉"],"is_published":true,"allergens":["닭고기","토마토"],"ings":[{"n":"한라봉","a":1,"u":"개","m":null,"s":1},{"n":"닭가슴살","a":2,"u":"쪽","m":null,"s":2},{"n":"양상추","a":5,"u":"장","m":null,"s":3},{"n":"어린잎채소","a":null,"u":null,"m":"한 줌","s":4},{"n":"오이","a":0.5,"u":"개","m":null,"s":5},{"n":"방울토마토","a":5,"u":"개","m":null,"s":6},{"n":"적양파","a":0.25,"u":"개","m":null,"s":7},{"n":"아몬드슬라이스","a":1,"u":"큰술","m":null,"s":8},{"n":"소금","a":0.5,"u":"큰술","m":"삶는 물에","s":9},{"n":"올리브유","a":2,"u":"큰술","m":"소스","s":10},{"n":"식초","a":1,"u":"큰술","m":"소스","s":11},{"n":"꿀","a":1,"u":"큰술","m":"소스","s":12}]},
{"id":119,"was":"우엉비빔밥","name":"우엉비빔밥","kind":"seasonal","minutes":30,"cookware":"팬","cookware_count":1,"servings":1,"freezable":false,"steps":[{"title":"채소 썰기","time":"7분","text":"우엉은 껍질을 칼등으로 긁고 가늘게 채 썰어 물에 담가 둬요. 당근은 채 썰고 표고버섯은 얇게, 대파는 송송 썰어요."},{"title":"콩나물·시금치 데치기","fire":"센 불","time":"5분","text":"팬에 콩나물과 물 반 컵을 넣고 뚜껑을 덮어 익혀 건져요. 남은 물에 시금치를 30초만 숨을 죽이고, 찬물에 헹궈 물기를 꼭 짜요.","cue":"콩나물 머리가 노랗고 투명해지면 건져요"},{"title":"당근·버섯 볶기","fire":"중간 불","time":"3분","text":"팬의 물기를 닦고 식용유를 조금 둘러 당근과 표고버섯을 볶아 덜어 둬요.","cue":"버섯이 숨이 죽고 촉촉해지면 덜어요"},{"title":"우엉 조리기","fire":"중간 불","time":"10분","text":"남은 식용유로 우엉을 볶다가 양념장을 넣고 조려요.","cue":"국물이 거의 없고 윤기가 나면 불을 꺼요"},{"title":"담기","text":"밥에 우엉, 콩나물, 시금치, 당근, 표고버섯, 대파를 올리고 고추장, 참기름, 참깨를 얹어요."},"※ 고추장은 1큰술만 먼저 넣고 비벼 보며 더해 주세요.","※ 채 썬 우엉을 사면 10분이 줄어요."],"image_url":"/thumbs/recipe-119.webp","source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":["매운 것"],"temp":"따뜻한","soup":false,"cook_method":"덮밥","main_ingredients":["우엉"],"is_published":true,"allergens":["대두","밀"],"ings":[{"n":"우엉","a":200,"u":"g","m":"1대","s":1},{"n":"밥","a":2,"u":"공기","m":null,"s":2},{"n":"콩나물","a":100,"u":"g","m":"한 줌","s":3},{"n":"당근","a":0.25,"u":"개","m":null,"s":4},{"n":"시금치","a":100,"u":"g","m":"한 줌","s":5},{"n":"표고버섯","a":2,"u":"개","m":null,"s":6},{"n":"대파","a":null,"u":null,"m":"조금","s":7},{"n":"식용유","a":1,"u":"큰술","m":null,"s":8},{"n":"참기름","a":1,"u":"큰술","m":null,"s":9},{"n":"참깨","a":null,"u":null,"m":"조금","s":10},{"n":"고추장","a":2,"u":"큰술","m":null,"s":11},{"n":"간장","a":2.5,"u":"큰술","m":"양념장","s":12},{"n":"올리고당","a":1.5,"u":"큰술","m":"양념장","s":13},{"n":"맛술","a":1,"u":"큰술","m":"양념장","s":14},{"n":"물","a":100,"u":"ml","m":"종이컵 반 컵, 양념장","s":15}]},
{"id":367,"was":"참외샐러드","name":"참외샐러드","kind":"seasonal","minutes":15,"cookware":null,"cookware_count":null,"servings":1,"freezable":false,"steps":[{"title":"참외 썰기","time":"5분","text":"참외는 깨끗이 씻어 껍질을 줄무늬처럼 군데군데 벗기고, 반 갈라 씨를 덜어 내고 얇게 썰어요. 씨 쪽 즙은 체에 걸러 소스에 섞어요."},{"title":"채소 썰기","time":"4분","text":"오이는 얇게 썰어 소금을 뿌렸다가 물기를 짜고, 어린잎채소는 씻어 물기를 빼요."},{"title":"버무리기","time":"2분","text":"소스를 섞어 참외, 오이와 버무리고 어린잎채소를 살살 섞어요."},"※ 민트나 바질 잎이 있으면 조금 올려 보세요. 향이 좋아요.","※ 버무린 뒤에는 물이 생겨요. 바로 드세요."],"image_url":"/thumbs/recipe-367.webp","source":"농식품 올바로 레시피를 집에서 하기 쉽게 정리했어요","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":["신 것"],"temp":"차가운","soup":false,"cook_method":"샐러드","main_ingredients":["참외"],"is_published":true,"allergens":[],"ings":[{"n":"참외","a":2,"u":"개","m":null,"s":1},{"n":"오이","a":0.5,"u":"개","m":null,"s":2},{"n":"어린잎채소","a":null,"u":null,"m":"한 줌","s":3},{"n":"소금","a":null,"u":null,"m":"두 꼬집","s":4},{"n":"올리브유","a":2,"u":"큰술","m":"소스","s":5},{"n":"레몬즙","a":1,"u":"큰술","m":"소스","s":6},{"n":"꿀","a":0.5,"u":"큰술","m":"소스","s":7},{"n":"멸치액젓","a":0.5,"u":"큰술","m":"소스","s":8}]},
{"id":585,"was":"대추영양밥","name":"대추영양밥","kind":"seasonal","minutes":75,"cookware":"밥솥","cookware_count":1,"servings":1,"freezable":true,"steps":[{"title":"콩 불리기","text":"검은콩은 전날 밤이나 아침에 찬물에 담가 냉장고에 넣어 둬요.","cue":"콩이 두 배로 통통해지면 돼요"},{"title":"쌀 불리기","time":"30분","text":"쌀과 찹쌀을 씻어 물에 담가 둬요. 그동안 대추는 씨를 빼고 밤은 반으로 썰어요."},{"title":"밥 짓기","time":"40분","text":"밥솥에 물기 뺀 쌀, 물 320ml, 소금을 넣고 콩, 대추, 밤, 은행을 올려 지어요."},{"title":"섞기","time":"3분","text":"잣과 호박씨를 넣고 주걱으로 살살 섞어요. 부추를 넣은 양념장을 곁들여요."},"※ 콩을 못 불렸으면 물에 10분 끓여서 넣어 주세요.","※ 은행은 껍질을 깐 것을 쓰고, 한 번에 많이 먹지 않는 게 좋아요.","※ 남은 밥은 따뜻할 때 한 공기씩 담아 얼려요."],"image_url":"/thumbs/recipe-585.webp","source":"농식품 올바로 레시피를 집에서 하기 쉽게 정리했어요","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":[],"temp":"따뜻한","soup":false,"cook_method":"밥","main_ingredients":["대추","밤"],"is_published":true,"allergens":["대두","밀","잣"],"ings":[{"n":"대추","a":10,"u":"개","m":null,"s":1},{"n":"쌀","a":200,"u":"g","m":"종이컵 1컵 반쯤","s":2},{"n":"찹쌀","a":80,"u":"g","m":"종이컵 반 컵","s":3},{"n":"밤","a":5,"u":"개","m":"깐 것","s":4},{"n":"검은콩","a":2,"u":"큰술","m":null,"s":5},{"n":"은행","a":8,"u":"알","m":null,"s":6},{"n":"잣","a":1,"u":"큰술","m":null,"s":7},{"n":"호박씨","a":1,"u":"큰술","m":null,"s":8},{"n":"물","a":320,"u":"ml","m":null,"s":9},{"n":"소금","a":null,"u":null,"m":"두 꼬집","s":10},{"n":"간장","a":2.5,"u":"큰술","m":"양념장","s":11},{"n":"부추","a":null,"u":null,"m":"조금, 송송 썬 것, 양념장","s":12},{"n":"고춧가루","a":0.5,"u":"큰술","m":"양념장","s":13},{"n":"들기름","a":1,"u":"큰술","m":"양념장","s":14},{"n":"참깨","a":0.5,"u":"큰술","m":"양념장","s":15}]}
]$data$::jsonb;
  v_r jsonb;
  v_id bigint;
  v_name text;
  v_miss text;
  v_n int;
begin
  for v_r in select value from jsonb_array_elements(v_rows) loop
    v_id := (v_r->>'id')::bigint;

    -- 재료 이름이 모두 재료 사전에 있는지
    select string_agg(x.n, ', ') into v_miss
    from jsonb_to_recordset(v_r->'ings') as x(n text)
    where not exists (select 1 from public.ingredients i where i.name = x.n);
    if v_miss is not null then
      raise exception '% : 재료 사전에 없어요 : %', v_r->>'name', v_miss;
    end if;

    -- 번호가 다른 메뉴를 가리키면 멈춤
    select r.name into v_name from public.recipes r where r.id = v_id;
    if v_name is null or v_name not in (v_r->>'was', v_r->>'name') then
      raise exception 'id % : 예상한 메뉴(%)가 아니에요 : %', v_id, v_r->>'was', v_name;
    end if;

    -- 재료를 모두 바꾸고, 그다음 레시피 글과 값을 바꿈
    delete from public.recipe_ingredients ri where ri.recipe_id = v_id;
    insert into public.recipe_ingredients (recipe_id, ingredient_id, amount, unit, note, sort)
    select v_id, i.id, x.a, x.u, x.m, x.s
    from jsonb_to_recordset(v_r->'ings') as x(n text, a numeric, u text, m text, s smallint)
    join public.ingredients i on i.name = x.n;

    update public.recipes r set
      name = v_r->>'name',
      kind = v_r->>'kind',
      minutes = (v_r->>'minutes')::smallint,
      cookware = v_r->>'cookware',
      cookware_count = (v_r->>'cookware_count')::smallint,
      servings = (v_r->>'servings')::smallint,
      freezable = (v_r->>'freezable')::boolean,
      steps = v_r->'steps',
      image_url = v_r->>'image_url',
      source = v_r->>'source',
      source_url = v_r->>'source_url',
      menu_kind = (v_r->>'menu_kind')::bigint,
      tastes = array(select jsonb_array_elements_text(v_r->'tastes')),
      temp = v_r->>'temp',
      soup = (v_r->>'soup')::boolean,
      cook_method = v_r->>'cook_method',
      main_ingredients = array(select jsonb_array_elements_text(v_r->'main_ingredients')),
      is_published = (v_r->>'is_published')::boolean
    where r.id = v_id;

    -- 확인 1 : 재료 개수
    select count(*) into v_n from public.recipe_ingredients ri where ri.recipe_id = v_id;
    if v_n <> jsonb_array_length(v_r->'ings') then
      raise exception '% : 재료 개수가 달라요 (% / %)', v_r->>'name', v_n, jsonb_array_length(v_r->'ings');
    end if;
    -- 확인 2 : 화면에 나와야 하는 알레르기가 재료 사전에 모두 있는지
    select string_agg(e.a, ', ') into v_miss
    from jsonb_array_elements_text(v_r->'allergens') as e(a)
    where not exists (
      select 1 from public.recipe_ingredients ri
      join public.ingredient_allergens ia on ia.ingredient_id = ri.ingredient_id
      where ri.recipe_id = v_id and ia.allergen = e.a
    );
    if v_miss is not null then
      raise exception '% : 알레르기 표시가 빠져요 : %', v_r->>'name', v_miss;
    end if;
  end loop;

  -- 확인 3 : 앱에 보이는 제철 메뉴 개수는 그대로 83개
  select count(*) into v_n from public.recipes r where r.kind = 'seasonal' and r.is_published;
  if v_n <> 83 then
    raise exception '제철 메뉴가 83개가 아니에요 : %개', v_n;
  end if;

  if v_practice then
    raise exception '연습 실행 성공 : 6개. DB는 안 바뀌었어요. 진짜로 하려면 v_practice를 false로 바꿔 주세요';
  end if;
  raise notice '반영 끝 : 6개';
end
$run$;

-- 결과 보기 : 6개 메뉴의 재료 (연습 실행이면 여기까지 오지 않음)
select r.id, r.name, r.minutes, string_agg(i.name, ', ' order by ri.sort) as ings
from public.recipes r
join public.recipe_ingredients ri on ri.recipe_id = r.id
join public.ingredients i on i.id = ri.ingredient_id
where r.id in (12, 43, 86, 119, 367, 585)
group by r.id, r.name, r.minutes order by r.id;
