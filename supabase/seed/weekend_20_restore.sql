-- 되돌리기 : weekend_20_apply.sql을 실행하기 전 상태로 (2026-12-25에 받아 둔 DB 값)
-- 지금 메뉴 5개를 예전 글로, 옮긴 7개를 주말로, 숨긴 10개를 다시 보이게. 새 메뉴 15개는 지우지 않고 숨김 (이미 정한 집이 있을 수 있어서)
-- 재료 사전에 더한 춘장·미역은 그대로 둠. 처음에는 연습 실행으로 되어 있음 (v_practice). 여러 번 실행해도 결과 같음

do $run$
declare
  -- ★ true = 연습 실행 (끝까지 해 보고 전부 취소, DB 안 바뀜) / false = 진짜 반영
  v_practice boolean := true;
  v_rows jsonb := $data$[
{"id":386,"was":"아욱국","name":"아욱국","kind":"weekend","minutes":30,"cookware":"냄비","cookware_count":1,"servings":2,"freezable":true,"freeze_days":28,"storage":"냉장 3일 · 냉동 4주. 1번 먹을 만큼 국물째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 냄비에 한 번 팔팔 끓여 데워요.","steps":["아욱은 줄기 끝의 두꺼운 부분을 꺾어 섬유질을 벗긴다. 물에 담가 손으로 바락바락 주물러 쓴맛을 뺀다. 여러 번 헹궈 물기를 꼭 짠다.","냄비에 쌀뜨물을 붓고 된장, 고추장을 푼다.","②의 냄비에 마른새우를 넣어 끓인다. 바글바글 끓어오르면 중간불로 줄여 한소끔 끓인다.","③의 국물에 아욱을 넣고 아욱의 초록색이 진해 질 때까지 끓인다.","국물이 끓고 있을 때 대파, 마늘을 넣어 마무리한다.","대접에 담아 완성한다.","※ 아욱대신 시금치나 우거지, 호박잎 등을 활용해도 좋다.","※ 쌀뜨물이 없을 경우에는 소량의 쌀가루, 들깨가루, 밀가루 등을 사용 해서 국물을 만들어 사용해도 좋다."],"image_url":"/thumbs/recipe-386.webp","source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":["매운 것"],"temp":"따뜻한","soup":true,"cook_method":"국물","main_ingredients":["아욱","새우"],"is_published":true,"allergens":["대두","밀","새우"],"ings":[{"n":"아욱","a":250,"u":"g","m":null,"s":1},{"n":"쌀뜨물","a":8,"u":"컵","m":null,"s":2},{"n":"새우","a":1,"u":"컵","m":"마른","s":3},{"n":"된장","a":40,"u":"g","m":null,"s":4},{"n":"고추장","a":10,"u":"g","m":null,"s":5},{"n":"대파","a":20,"u":"g","m":null,"s":6},{"n":"마늘","a":10,"u":"g","m":null,"s":7}]},
{"id":455,"was":"소고기 장조림","name":"육장(장조림)","kind":"weekend","minutes":60,"cookware":"냄비","cookware_count":1,"servings":3,"freezable":false,"freeze_days":null,"storage":"냉장 7일. 반찬이라 냉장고에 두고 꺼내 먹어요. 국물에 잠기게 담아 두고, 먹을 만큼만 덜어 차갑게 먹어요. 메추리알은 얼리면 질겨져서 냉동은 권하지 않아요.","steps":["홍두깨살을 찬물에 담가 핏물을 뺀 다음 끓는 물에 대파 1대, 통마늘 3쪽, 저민 생강 1톨, 다시마, 통후추를 같이 넣고 꼬치로 찔러보아 핏물 이 나오지 않을 정도로 무르게 삶는다.","육수를 식혀 면보에 받쳐 기름을 제거한다.","꽈리고추는 이쑤시개로 구멍을 내고 마른고추를 반으로 잘라 씨를 빼 고 생강을 편으로 썬다.","식힌 육수 5컵에 간장과 설탕을 분량의 1/2만 넣은 다음 삶은 고기와 마른고추, 생강편을 넣고 끓인다.","남은 간장과 설탕, 꽈리고추와 삶은 메추리알, 마늘 3쪽을 넣고 마늘이 익을 때까지 끓여준다.","※ 메추리알 대신 달걀로 대체하거나, 우엉, 연근 등 뿌리채소를 넣어서 조림하면 별미장조림으로 활용할 수 있다.","※ 장조림용 소스로 돼지고기나 닭가슴살에 이용해도 좋다."],"image_url":"/thumbs/recipe-455.webp","source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":["단 반찬"],"temp":"차가운","soup":false,"cook_method":"조림","main_ingredients":["소고기","메추리알"],"is_published":true,"allergens":["달걀","대두","밀","쇠고기"],"ings":[{"n":"소고기","a":300,"u":"g","m":"홍두깨살","s":1},{"n":"대파","a":1,"u":"대","m":null,"s":2},{"n":"마늘","a":6,"u":"쪽","m":null,"s":3},{"n":"생강","a":2,"u":"톨","m":null,"s":4},{"n":"통후추","a":null,"u":null,"m":"약간","s":5},{"n":"메추리알","a":1,"u":"컵","m":null,"s":6},{"n":"꽈리고추","a":50,"u":"g","m":null,"s":7},{"n":"마른고추","a":2,"u":"개","m":null,"s":8},{"n":"간장","a":200,"u":"g","m":null,"s":9},{"n":"설탕","a":120,"u":"g","m":null,"s":10},{"n":"다시마","a":10,"u":"g","m":null,"s":11}]},
{"id":592,"was":"배추 짬뽕탕","name":"배추백짬뽕탕","kind":"weekend","minutes":40,"cookware":"큰 냄비","cookware_count":1,"servings":2,"freezable":true,"freeze_days":14,"storage":"냉장 2일 · 냉동 2주. 해물이 들어가 빨리 드세요. 1번 먹을 만큼 국물째 나눠 얼리고, 냉장실에서 녹인 뒤 냄비에 팔팔 끓여 데워요.","steps":["배춧잎과 양파는 굵게 채 썰고, 마늘은 납작 썰고, 대파와 고추는 송송 썰고, 부추는 6cm 길이로 썬다.","오징어는 씻어 채 썰고, 새우는 내장과 수염을 제거하고, 바지락은 해감된 것으로 준비하여 씻어 물기를 뺀다.","중간 불로 달군 냄비에 식용유, 마늘, 대파를 넣고 볶은 뒤 양파를 넣고 센 불로 올려 볶다가 돼지고기, 바지락, 청주를 넣어 볶는다.","배추를 넣고 고루 섞이도록 볶다가 간장(2큰술), 굴소스(2큰술)를 넣고 고 루 섞은 뒤 물(10컵)을 붓고 끓인다.","바글바글 끓어오르면 오징어와 새우를 넣고 뽀얀 국물이 우러나올 때까지 끓인다.","소금, 후춧가루로 간하고, 마지막에 부추와 고추를 넣고 불을 끈다.","※ 바지락 대신 닭 육수를 사용해 국물 맛을 내도 된다.","※ 밥이나 면 중 선택하여 제공한다."],"image_url":"/thumbs/recipe-592.webp","source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","source_url":"https://www.nics.go.kr/food/kfi/foodMonth/list?menuId=PS03599","menu_kind":null,"tastes":["매운 것"],"temp":"따뜻한","soup":true,"cook_method":"국물","main_ingredients":["돼지고기","오징어"],"is_published":true,"allergens":["대두","돼지고기","밀","새우","오징어","조개류"],"ings":[{"n":"배춧잎","a":8,"u":"장","m":null,"s":1},{"n":"양파","a":1.33,"u":"개","m":null,"s":2},{"n":"마늘","a":8,"u":"쪽","m":null,"s":3},{"n":"대파","a":20,"u":"cm","m":null,"s":4},{"n":"홍고추","a":2,"u":"개","m":null,"s":5},{"n":"청양고추","a":2,"u":"개","m":null,"s":6},{"n":"부추","a":16,"u":"줄기","m":null,"s":7},{"n":"돼지고기","a":1,"u":"컵","m":"채 썬","s":8},{"n":"바지락","a":4,"u":"컵","m":null,"s":9},{"n":"오징어","a":1,"u":"마리","m":null,"s":10},{"n":"새우중하","a":8,"u":"마리","m":null,"s":11},{"n":"식용유","a":6,"u":"큰술","m":null,"s":12},{"n":"청주","a":4,"u":"큰술","m":null,"s":13},{"n":"간장","a":2,"u":"큰술","m":null,"s":14},{"n":"굴소스","a":2,"u":"큰술","m":null,"s":15},{"n":"소금","a":null,"u":null,"m":"약간","s":16},{"n":"후춧가루","a":null,"u":null,"m":"약간","s":17}]},
{"id":635,"was":"닭볶음탕","name":"토마토시금치 닭볶음탕","kind":"weekend","minutes":45,"cookware":"큰 냄비","cookware_count":1,"servings":2,"freezable":true,"freeze_days":28,"storage":"냉장 3일 · 냉동 4주. 1번 먹을 만큼 국물째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 냄비에 한 번 팔팔 끓여 데워요. 감자는 얼리면 퍽퍽해져요. 빼고 얼리거나 먼저 건져 드세요.","steps":["닭다리살, 닭안심살은 키친타월로 물기를 제거하고 끓는 물에 데쳐 한입 크기로 썬다.","칼집을 낸 토마토를 뜨거운 물에 살짝 데치고 껍질을 제거하여 깍둑썰고, 방울토마토는 모양을 살려 반으로 자른다.","양파, 감자는 껍질을 제거하고 깍둑썬다. 시금치는 밑동을 제거하고 깨끗이 씻어 한입 크기로 썬다.","볼에 손질한 닭고기, 양파, 감자를 담고, 고추장, 고춧가루, 다진 마늘, 진간장, 알룰로스를 넣어 버무린다.","달군 팬에 넣고 중약 불로 살짝 볶은 후 물을 부어 끓인다. 채소가 익으면 불을 끄고 시금치를 넣어 잔열로 익힌다.","접시에 담고 삶은 스파게티면을 곁들여 마무리한다."],"image_url":"/thumbs/kind-7.webp","source":"식약처 조리식품의 레시피 DB · 3571번","source_url":null,"menu_kind":7,"tastes":["매운 것"],"temp":"따뜻한","soup":true,"cook_method":"국물","main_ingredients":["닭고기","토마토"],"is_published":true,"allergens":["닭고기","대두","밀","토마토"],"ings":[{"n":"닭고기","a":220,"u":"g","m":"다리살 50g · 안심 60g","s":1},{"n":"토마토","a":140,"u":"g","m":null,"s":2},{"n":"방울토마토","a":60,"u":"g","m":null,"s":3},{"n":"시금치","a":20,"u":"g","m":null,"s":4},{"n":"양파","a":40,"u":"g","m":null,"s":5},{"n":"감자","a":28,"u":"g","m":null,"s":6},{"n":"스파게티","a":20,"u":"g","m":"건면","s":7},{"n":"고추장","a":20,"u":"g","m":null,"s":8},{"n":"고춧가루","a":12,"u":"g","m":null,"s":9},{"n":"마늘","a":12,"u":"g","m":"다진 것","s":10},{"n":"간장","a":16,"u":"g","m":"진간장","s":11},{"n":"알룰로스","a":16,"u":"g","m":null,"s":12}]},
{"id":641,"was":"돼지갈비찜","name":"과일갈비찜","kind":"weekend","minutes":75,"cookware":"큰 냄비","cookware_count":1,"servings":2,"freezable":true,"freeze_days":28,"storage":"냉장 4일 · 냉동 4주. 1번 먹을 만큼 양념째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 팬에 물을 조금 넣고 데우거나 전자레인지에 2~3분 데워요. 오이는 얼리면 물러져서 빼고 얼려요.","steps":["돼지갈비는 물에 담그어 핏물을 충분히 제거한다.","홍고추는 어슷썰어 냄비에 볶는다.","핏물을 제거한 돼지갈비를 홍고추와 함께 넣어 볶아준다.","배는 강판에 갈고, 파, 마늘, 생강은 다진 뒤 간장과 올리고당, 설탕, 후춧가루, 소주와 함께 넣고 골고루 섞어서 양념장을 만든다.","사과, 대추, 밤, 오이, 양파, 당근, 무는 사각 깍둑 썰기로 준비한다.","볶아진 갈비(③)에 양념장(④)과 물을 넣고 은근히 갈비를 졸이다가, 국물이 자작하게 남으면, 손질한 과일과 채소 등(⑤)을 참기름과 함께 넣고, 한 번 더 졸여 완성한다."],"image_url":"/thumbs/kind-14.webp","source":"식약처 조리식품의 레시피 DB · 551번","source_url":null,"menu_kind":14,"tastes":[],"temp":"따뜻한","soup":false,"cook_method":"찜","main_ingredients":["돼지고기"],"is_published":true,"allergens":["대두","돼지고기","밀"],"ings":[{"n":"돼지갈비","a":600,"u":"g","m":null,"s":1},{"n":"홍고추","a":20,"u":"g","m":null,"s":2},{"n":"참기름","a":20,"u":"g","m":null,"s":3},{"n":"참깨","a":8,"u":"g","m":null,"s":4},{"n":"배","a":80,"u":"g","m":null,"s":5},{"n":"사과","a":80,"u":"g","m":null,"s":6},{"n":"대추","a":80,"u":"g","m":null,"s":7},{"n":"밤","a":40,"u":"g","m":null,"s":8},{"n":"오이","a":80,"u":"g","m":null,"s":9},{"n":"양파","a":80,"u":"g","m":null,"s":10},{"n":"당근","a":80,"u":"g","m":null,"s":11},{"n":"무","a":80,"u":"g","m":null,"s":12},{"n":"간장","a":80,"u":"g","m":"저염, 양념장","s":13},{"n":"올리고당","a":80,"u":"g","m":"양념장","s":14},{"n":"설탕","a":40,"u":"g","m":"양념장","s":15},{"n":"마늘","a":80,"u":"g","m":"다진 것, 양념장","s":16},{"n":"대파","a":40,"u":"g","m":"다진 것, 양념장","s":17},{"n":"생강","a":20,"u":"g","m":"다진 것, 양념장","s":18},{"n":"후춧가루","a":0.12,"u":"g","m":"양념장","s":19},{"n":"소주","a":40,"u":"g","m":"양념장","s":20}]}
]$data$::jsonb;
  v_r jsonb;
  v_id bigint;
  v_name text;
  v_miss text;
  v_n int;
  v_s int;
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

    if v_id is null then
      -- 새 메뉴 (다시 실행하면 같은 이름을 고쳐 씀)
      select r.id into v_id from public.recipes r where r.name = v_r->>'name';
      if v_id is null then
        insert into public.recipes (name, kind, source) values (v_r->>'name', v_r->>'kind', v_r->>'source') returning id into v_id;
      elsif not exists (select 1 from public.recipes r where r.id = v_id and r.kind = 'weekend' and r.source = v_r->>'source') then
        raise exception '% : 같은 이름의 다른 레시피가 이미 있어요 (id %)', v_r->>'name', v_id;
      end if;
    else
      -- 번호가 다른 메뉴를 가리키면 멈춤
      select r.name into v_name from public.recipes r where r.id = v_id;
      if v_name is null or v_name not in (v_r->>'was', v_r->>'name') then
        raise exception 'id % : 예상한 메뉴(%)가 아니에요 : %', v_id, v_r->>'was', v_name;
      end if;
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
      freeze_days = (v_r->>'freeze_days')::smallint,
      storage = v_r->>'storage',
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

  -- 주말로 되돌리기
  update public.recipes r set kind = 'weekend' from (values (20, '시금치된장전골'), (254, '오리고기찜'), (317, '양파닭고기조림'), (338, '닭 버섯 조림'), (378, '단호박갈치조림'), (400, '블루베리 돈육조림'), (466, '토란 들깨탕')) as x(id, name) where r.id = x.id and r.name = x.name;
  get diagnostics v_n = row_count;
  if v_n <> 7 then
    raise exception '주말로 되돌리기 : 7개가 아니에요 : %개', v_n;
  end if;
  -- 다시 보이기
  update public.recipes r set is_published = true from (values (144, '고사리들깨탕'), (204, '돼지고기 야채조림'), (206, '돈육된장찌개'), (210, '쑥완자탕'), (235, '미나리삼겹살찜'), (353, '수삼돈육조림'), (443, '닭가슴살 채소조림'), (454, '무사골 곰탕'), (597, '늙은 호박 해물 된장찌개'), (606, '늙은호박 찌개')) as x(id, name) where r.id = x.id and r.name = x.name;
  get diagnostics v_n = row_count;
  if v_n <> 10 then
    raise exception '다시 보이기 : 10개가 아니에요 : %개', v_n;
  end if;
  -- 새 메뉴 숨기기
  update public.recipes r set is_published = false
  where r.kind = 'weekend' and (r.name, r.source) in (('미트소스 스파게티', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('간장찜닭', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('닭갈비', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('함박스테이크', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('하이라이스', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('짜장밥', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('육개장', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('돼지고기 김치찜', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('소고기 미역국', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('버터치킨커리', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('비프스튜', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('칠리 콘 카르네', '밥해먹자가 집에서 하기 쉽게 새로 썼어요'), ('알밤 닭카레', '농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요'), ('고구마 간장닭조림', '농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요'), ('통마늘 떡갈비', '농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요'));
  get diagnostics v_n = row_count;
  if v_n <> 15 then
    raise exception '새 메뉴 숨기기 : 15개가 아니에요 : %개', v_n;
  end if;

  -- 확인 3 : 앱에 보이는 메뉴 개수
  select count(*) filter (where r.kind = 'weekend'), count(*) filter (where r.kind = 'seasonal') into v_n, v_s from public.recipes r where r.is_published;
  if v_n <> 22 or v_s <> 83 then
    raise exception '개수가 달라요 : 주말 % (22이어야 함), 제철 % (83이어야 함)', v_n, v_s;
  end if;
  -- 확인 4 : 제철 화면의 대표 레시피가 숨겨져서 재료가 사라지지 않는지
  select string_agg(s.month || '월 ' || s.display_name, ', ') into v_miss
  from public.seasonal s join public.recipes r on r.id = s.recipe_id
  where s.featured and not r.is_published and r.id in (20, 144, 204, 206, 210, 235, 254, 317, 338, 353, 378, 386, 400, 443, 454, 455, 466, 592, 597, 606, 635, 641);
  if v_miss is not null then
    raise exception '제철 화면에서 사라지는 재료가 있어요 : %', v_miss;
  end if;

  if v_practice then
    raise exception '연습 실행 성공 : 주말 %개, 제철 %개. DB는 안 바뀌었어요. 진짜로 하려면 v_practice를 false로 바꿔 주세요', v_n, v_s;
  end if;
  raise notice '되돌리기 끝 : 주말 %개, 제철 %개', v_n, v_s;
end
$run$;

-- 결과 보기 : 주말 메뉴 목록 (연습 실행이면 여기까지 오지 않음)
select r.id, r.name, r.minutes, r.servings, r.freeze_days, r.image_url, jsonb_array_length(r.steps) as steps,
  (select count(*) from public.recipe_ingredients ri where ri.recipe_id = r.id) as ings
from public.recipes r where r.kind = 'weekend' and r.is_published order by r.id;
