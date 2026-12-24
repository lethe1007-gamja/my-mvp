-- 되돌리기 : seasonal_7_moved_apply.sql을 실행하기 전 상태로 (2026-12-25에 받아 둔 DB 값)
-- 처음에는 연습 실행으로 되어 있음 (v_practice). 여러 번 실행해도 결과 같음

do $run$
declare
  -- ★ true = 연습 실행 (끝까지 해 보고 전부 취소, DB 안 바뀜) / false = 진짜 반영
  v_practice boolean := true;
  v_rows jsonb := $data$[
{"id":20,"was":"시금치된장전골","name":"시금치된장전골","kind":"seasonal","minutes":40,"cookware":"큰 냄비","cookware_count":1,"servings":2,"freezable":true,"storage":"냉장 3일 · 냉동 4주. 1번 먹을 만큼 국물째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 냄비에 한 번 팔팔 끓여 데워요. 시금치는 데우면 색이 누래져요. 먹을 때 새로 넣으면 좋아요.","freeze_days":28,"steps":["마른 표고버섯은 물(4컵)에 담가 불린다.","쇠고기는 키친타월로 핏물을 닦아낸 뒤 설탕, 간장, 다진 파, 참기름을 넣어 양념한다.","느타리버섯은 밑동을 제거해 얇게 찢고, 양파와 표고버섯은 채 썬다.","시금치는 뿌리를 제거하고, 대파는 길게 어슷 썬다.","버섯을 불린 물에 된장을 풀어 섞는다.","전골냄비에 다듬은 재료를 둘러 담고 된장육수를 붓는다.","시금치를 더 넣고 중간 불에서 끓인다.","※ 재료를 둘러 담지 않고 함께 넣어 국으로 끓여도 좋다.","※ 많은 양의 시금치를 넣을 때는 풋내가 나지 않도록 끓는 물에 살짝 데친 뒤 넣는다."],"source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","tastes":[],"main_ingredients":["소고기","시금치"],"allergens":["대두","밀","쇠고기"],"ings":[{"n":"표고버섯","a":6,"u":"개","m":"마른","s":1},{"n":"소고기","a":240,"u":"g","m":"불고기용","s":2},{"n":"느타리버섯","a":200,"u":"g","m":null,"s":3},{"n":"양파","a":0.5,"u":"개","m":null,"s":4},{"n":"대파","a":24,"u":"cm","m":"2작은술 다진","s":5},{"n":"시금치","a":2,"u":"줌","m":"=140g","s":6},{"n":"설탕","a":2,"u":"작은술","m":null,"s":7},{"n":"간장","a":2,"u":"큰술","m":null,"s":8},{"n":"참기름","a":1,"u":"작은술","m":null,"s":9},{"n":"된장","a":6,"u":"큰술","m":null,"s":10}]},
{"id":254,"was":"오리고기찜","name":"오리고기찜","kind":"seasonal","minutes":30,"cookware":"큰 찜기","cookware_count":1,"servings":2,"freezable":true,"storage":"냉장 3일 · 냉동 3주. 1번 먹을 만큼 나눠 얼려요. 냉장실에서 녹인 뒤 전자레인지에 2~3분 데우거나 찜기에 다시 쪄요. 부추는 얼리면 물러져요. 고기만 얼리고 부추는 먹을 때 새로 올려요.","freeze_days":21,"steps":["양파는 두껍게 채 썬다.","부추는 7cm 길이로 썬다.","찜기에 양파를 깐 뒤 오리고기를 올려 익힌다.","고기가 다 익으면 불을 끄고 부추를 올려 뚜껑을 덮은 뒤 잔열로 숨이 살짝 죽을 정도로만 익힌다.","고기와 부추를 그릇에 담고 쌈장과 쌈채소를 곁들인다.","※ 많은 양을 조리할 때는 김이 고루 올라오도록 찜기 가운데에는 재료를 올리 지 않는 게 좋다."],"source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","tastes":[],"main_ingredients":["오리고기","부추"],"allergens":["대두","밀"],"ings":[{"n":"부추","a":2,"u":"줌","m":null,"s":1},{"n":"오리고기 슬라이스","a":600,"u":"g","m":null,"s":2},{"n":"양파","a":2,"u":"개","m":null,"s":3},{"n":"쌈채소","a":null,"u":null,"m":"적당량","s":4},{"n":"쌈장","a":null,"u":null,"m":"적당량","s":5}]},
{"id":317,"was":"양파닭고기조림","name":"양파닭고기조림","kind":"seasonal","minutes":70,"cookware":"큰 팬","cookware_count":1,"servings":2,"freezable":true,"storage":"냉장 4일 · 냉동 4주. 1번 먹을 만큼 양념째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 팬에 물을 조금 넣고 데우거나 전자레인지에 2~3분 데워요. 청경채 볶음은 얼리지 말고 먹을 때 새로 볶아요.","freeze_days":28,"steps":["닭 넓적다릿살은 씻은 후 껍질 쪽에 칼집을 넣고 소금(약간), 후춧가루(약간), 청주(2T)를 뿌려 밑간한다.","양파는 동그란 모양을 살려 도톰하게 썰고, 청경채는 2~4등분한다.","팬에 양념장을 넣고 중약 불에서 15분 정도 끓인다.","팬에 식용유(2T)를 두르고 닭고기를 얹어 앞뒤로 노릇한 색이 나도록 굽는다.","끓인 양념장을 체에 걸러 부은 후 중간 불에서 조린다.","닭고기에 간이 배면 양파를 넣고 10분 정도 더 조린다.","새 팬에 식용유(2T)를 두른 뒤 청경채를 넣고 소금(약간), 후춧가루(약간)를 뿌려가며 살짝 볶는다.","그릇에 닭고기양파조림을 담고 청경채 볶음을 곁들여 마무리.","※ 밥 위에 얹어 덮밥으로 활용할 수 있다.","※ 양념장의 양을 1.5배로 늘리고, 감자, 당근, 호박 등의 채소와 불린 납작 당면을 넣고 조려도 좋다."],"source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","tastes":["매운 것"],"main_ingredients":["닭고기","양파"],"allergens":["닭고기","대두","밀"],"ings":[{"n":"닭 넓적다릿살","a":600,"u":"g","m":null,"s":1},{"n":"양파","a":2,"u":"개","m":null,"s":2},{"n":"청경채","a":6,"u":"포기","m":null,"s":3},{"n":"소금","a":null,"u":null,"m":"약간","s":4},{"n":"후춧가루","a":null,"u":null,"m":"약간","s":5},{"n":"청주","a":2,"u":"큰술","m":"4큰술 양념장","s":6},{"n":"식용유","a":4,"u":"큰술","m":null,"s":7},{"n":"건고추","a":2,"u":"개","m":null,"s":8},{"n":"청양고추","a":2,"u":"개","m":null,"s":9},{"n":"황설탕 또는 흑설탕","a":4,"u":"큰술","m":null,"s":10},{"n":"간장","a":8,"u":"큰술","m":null,"s":11},{"n":"마늘","a":2,"u":"큰술","m":"다진","s":12},{"n":"생강즙","a":2,"u":"작은술","m":null,"s":13},{"n":"물","a":1,"u":"컵","m":"=200ml","s":14}]},
{"id":338,"was":"닭 버섯 조림","name":"닭 버섯 조림","kind":"seasonal","minutes":50,"cookware":"큰 냄비","cookware_count":2,"servings":2,"freezable":true,"storage":"냉장 4일 · 냉동 4주. 1번 먹을 만큼 양념째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 팬에 물을 조금 넣고 데우거나 전자레인지에 2~3분 데워요.","freeze_days":28,"steps":["닭다리 살을 발라내서 소금, 후추, 청주로 간을 한 후 10분 후에 전분을 묻혀 팬에 기름을 넉넉히 두르고 튀겨낸다.","새송이, 생표고, 양송이는 한입 크기로 자른다.","팬에 기름을 두르고 마늘을 볶다가 2의 버섯을 볶는다.","조림장 재료를 냄비에 담고 중간불로 냄비 뚜껑을 열고 살짝 윤기가 돌 정도로 끓여준다. * 조림장은 1/2만 사용하여 적당히 조려내고, 남은 양은 다른 식재료의 소스로 사용해도 좋다.","달궈진 팬에 3의 닭고기와 버섯을 넣고 조림장으로 윤기나게 조린다.","접시에 담아 완성한다.","※ 닭가슴살, 닭봉을 이용해도 좋다.","※ 감자, 단호박, 양파 등을 튀기거나 오븐에 구워서 버섯 대용으로 이용해도 좋다.","※ 조림장을 만들어두었다가 이용하면 조리시간을 단축 할 수 있다."],"source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","tastes":[],"main_ingredients":["닭고기","버섯"],"allergens":["닭고기","대두","밀"],"ings":[{"n":"닭다리","a":1000,"u":"g","m":null,"s":1},{"n":"새송이버섯","a":2,"u":"개","m":null,"s":2},{"n":"생표고","a":4,"u":"개","m":null,"s":3},{"n":"양송이","a":6,"u":"개","m":null,"s":4},{"n":"마늘","a":4,"u":"개","m":null,"s":5},{"n":"전분","a":60,"u":"g","m":null,"s":6},{"n":"소금","a":null,"u":null,"m":null,"s":7},{"n":"후춧가루","a":null,"u":null,"m":"약간","s":8},{"n":"간장","a":100,"u":"g","m":null,"s":9},{"n":"물","a":100,"u":"g","m":null,"s":10},{"n":"청주","a":20,"u":"g","m":null,"s":11},{"n":"파·마늘·생강 각","a":10,"u":"g","m":null,"s":12},{"n":"다시마","a":2,"u":"장","m":"5cm","s":13},{"n":"홍고추","a":40,"u":"g","m":null,"s":14}]},
{"id":378,"was":"단호박갈치조림","name":"단호박갈치조림","kind":"seasonal","minutes":35,"cookware":"큰 냄비","cookware_count":1,"servings":2,"freezable":true,"storage":"냉장 2일 · 냉동 2주. 생선이 들어가 빨리 드세요. 1번 먹을 만큼 양념째 나눠 얼리고, 냉장실에서 녹인 뒤 냄비에 약불로 데워요. 단호박은 얼리면 조금 물러져요.","freeze_days":14,"steps":["단호박은 씨를 제거하고 길이를 2등분한 뒤 2cm 두께로 썰고, 양파는 채 썰고, 대파와 홍고추는 어슷 썬다.","분량의 재료를 섞어 양념장을 만든다.","냄비에 물(3컵)과 단호박을 넣어 센 불에 끓인다.","끓어오르면 양파, 고사리, 갈치, 양념장을 넣어 중간 불로 끓인다.","국물을 끼얹어가며 졸이다가 국물이 자작해지면 대파, 홍고추를 얹고 2분간 더 끓인다.","※ 갈치 대신 고등어, 삼치 등 제철 생선을 사용할 수 있다.","※ 단호박은 껍질째 사용하는 것이 영양도 좋고 익혔을 때 덜 부서진다.","※ 단호박은 배식하기 좋은 크기로 자유롭게 썬다."],"source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","tastes":["매운 것","비린 것"],"main_ingredients":["갈치","단호박"],"allergens":["대두","밀"],"ings":[{"n":"단호박","a":0.67,"u":"통","m":"=400g","s":1},{"n":"손질된 갈치","a":8,"u":"토막","m":"=500g","s":2},{"n":"양파","a":0.5,"u":"개","m":null,"s":3},{"n":"고사리","a":1,"u":"줌","m":"=140g","s":4},{"n":"대파","a":2,"u":"대","m":null,"s":5},{"n":"홍고추","a":2,"u":"개","m":null,"s":6},{"n":"설탕","a":1,"u":"작은술","m":null,"s":7},{"n":"고춧가루","a":4,"u":"큰술","m":null,"s":8},{"n":"마늘","a":1,"u":"큰술","m":"다진","s":9},{"n":"생강즙","a":2,"u":"작은술","m":null,"s":10},{"n":"간장","a":4,"u":"큰술","m":null,"s":11},{"n":"고추장","a":1,"u":"큰술","m":null,"s":12},{"n":"후춧가루","a":null,"u":null,"m":"약간","s":13}]},
{"id":400,"was":"블루베리 돼지고기조림","name":"블루베리 돈육조림","kind":"seasonal","minutes":35,"cookware":"큰 팬","cookware_count":1,"servings":2,"freezable":true,"storage":"냉장 4일 · 냉동 4주. 1번 먹을 만큼 양념째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 팬에 물을 조금 넣고 데우거나 전자레인지에 2~3분 데워요. 양파·부추 무침은 얼리지 말고 먹을 때 새로 무쳐요.","freeze_days":28,"steps":["양파는 곱게 채 썰고, 부추는 5cm 길이로 썰고, 마늘은 2등분한다.","팬에 블루베리소스 재료를 넣어 중간 불로 끓인다.","중간 불로 달군 마른 팬에 고기를 얹어 굽다가 소스. 마늘, 구운 고기를 넣어 국물이 자작해질 때까지 조린다.","고기를 먹기 좋은 크기로 썰어 담는다.","양파와 부추에 간장, 매실액, 참기름, 참깨를 넣고 버무려 곁들인다.","※ 구울 때 뚜껑을 닫아두면 속까지 촉촉하게 잘 익는다.","※ 소스가 끓으면서 블루베리의 새콤함이 줄어들고 진한 맛을 낸다.","※ 돼지 앞다릿살 대신 뒷다릿살이나 안심, 등심 등 저지방 부위를 사용하면 좋다."],"source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","tastes":["단 반찬"],"main_ingredients":["돼지고기"],"allergens":["대두","돼지고기","밀"],"ings":[{"n":"양파","a":0.5,"u":"개","m":null,"s":1},{"n":"부추","a":2,"u":"줌","m":null,"s":2},{"n":"마늘","a":10,"u":"쪽","m":null,"s":3},{"n":"돼지고기 앞다릿살","a":600,"u":"g","m":null,"s":4},{"n":"간장","a":3,"u":"큰술","m":"블루베리소스에 ⅔컵 더","s":5},{"n":"매실액","a":2,"u":"큰술","m":null,"s":6},{"n":"참기름","a":1,"u":"큰술","m":null,"s":7},{"n":"참깨","a":0.5,"u":"작은술","m":null,"s":8},{"n":"블루베리","a":2,"u":"컵","m":null,"s":9},{"n":"설탕","a":2,"u":"큰술","m":null,"s":10},{"n":"맛술","a":4,"u":"큰술","m":null,"s":11},{"n":"물","a":0.67,"u":"컵","m":null,"s":12}]},
{"id":466,"was":"토란 들깨탕","name":"토란 들깨탕","kind":"seasonal","minutes":30,"cookware":"냄비","cookware_count":1,"servings":2,"freezable":true,"storage":"냉장 3일 · 냉동 4주. 1번 먹을 만큼 국물째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 냄비에 한 번 팔팔 끓여 데워요. 토란은 얼리면 조금 물러져요.","freeze_days":28,"steps":["토란은 껍질을 벗겨 쌀뜨물에 소금을 넣고 삶아 찬물에 헹궈 준비한다.","냄비에 향신채와 물을 붓고, 끓으면 쇠고기를 넣어 푹 삶은 후 잘게 찢 어둔다(육수는 버리지 않는다).","다진 파, 다진 마늘, 국간장, 소금, 참기름, 후춧가루를 섞어 ②의 고기 를 양념해 둔다.","②의 고기 삶은 물에 양념한 쇠고기와 삶은 토란을 넣어 끓여준다.","④를 충분하게 끓인 후 들깨가루를 넣어 끓여 간을 맞춘다. ☞ 거피 들깨가루가 없을 경우에는 들깨 또는 들깨가루를 물을 넣고 믹서기로 갈아서 체에 받쳐서 사용한다.","⑤의 재료를 그릇에 담고 실파를 쫑쫑 썰어 탕 위에 올린다.","※ 소고기대신 멸치와 다시마 육수를 이용해도 좋다.","※ 토란은 감자와 달리 오랫동안 뭉근하게 끓여주면 더욱더 맛이 난다.","※ 단체급식에서 많은 양을 조리할 때는 거피들깨가루와 쌀뜨물만을 가지고는 탕으로 끓이기 어렵기 때문에 쌀가루를 들깨가루와 함께 풀어서 사용하면 된다."],"source":"농식품 올바로 「이달의 식재료」 이달의 레시피 (2026-12-11 받음, 원문 그대로)","tastes":[],"main_ingredients":["소고기","토란"],"allergens":["대두","밀","쇠고기"],"ings":[{"n":"토란","a":400,"u":"g","m":null,"s":1},{"n":"소고기","a":100,"u":"g","m":null,"s":2},{"n":"대파","a":1,"u":"뿌리","m":"15g 다진 · 다진 마늘 6g","s":3},{"n":"마늘","a":4,"u":"쪽","m":null,"s":4},{"n":"거피들깨가루","a":50,"u":"g","m":null,"s":5},{"n":"물","a":800,"u":"g","m":null,"s":6},{"n":"쌀뜨물","a":600,"u":"g","m":null,"s":7},{"n":"국간장","a":7,"u":"g","m":null,"s":8},{"n":"참기름","a":6,"u":"g","m":null,"s":9},{"n":"후춧가루","a":null,"u":null,"m":"약간","s":10},{"n":"소금","a":null,"u":null,"m":"약간","s":11},{"n":"실파","a":2,"u":"줄기","m":null,"s":12}]},
{"id":650,"was":"간장찜닭","name":"간장찜닭","kind":"weekend","minutes":45,"cookware":"냄비","cookware_count":1,"servings":3,"freezable":true,"storage":"냉장 3일 · 냉동 4주. 한 김 식혀 2시간 안에 넣어요. 얼린 것은 전날 냉장실로 옮겨 녹이고, 닭고기 속까지 뜨거워지게 데워요.","freeze_days":28,"steps":[{"text":"닭다리살은 큼직하게 한입 크기로 썰어요. 감자와 당근은 도톰하게, 양파와 표고버섯은 굵게, 대파는 어슷하게 썰어요. 양념장은 섞어 둬요.","time":"12분","title":"재료 썰기"},{"cue":"껍질이 노릇해지면 다음으로 가요","fire":"중강 불","text":"넓은 냄비에 식용유를 두르고 닭고기를 껍질 쪽부터 구워요.","time":"6분","title":"닭고기 굽기"},{"cue":"감자와 당근에 젓가락이 쑥 들어가면 다음으로 가요","fire":"중간 불","text":"감자, 당근, 건고추, 양념장, 물을 넣고 끓으면 뚜껑을 덮어요. 10분 뒤 양파와 표고버섯을 넣어요.","time":"18분","title":"끓이기"},{"cue":"국물이 재료의 반쯤 남고 윤기가 나면 불을 꺼요","fire":"센 불","text":"뚜껑을 열고 국물을 끼얹어 가며 졸인 뒤 대파와 참기름을 넣어요.","time":"5분","title":"졸이기"},{"text":"건고추를 건지고 3번 먹을 양으로 국물까지 나눠 담아요. 감자는 냉장고에 둘 몫에 모아 담아요.","title":"나눠 담기"},{"cue":"당면이 투명해지고 닭고기 속까지 뜨거우면 불을 꺼요","fire":"중간 불","text":"당면 50g은 미리 찬물에 30분 불려요. 찜닭에 물 반 컵을 넣어 끓이다가 당면을 넣고 5분 더 끓여요.","time":"8분","title":"먹는 날"},"※ 당면을 미리 넣어 두면 불어서 국물이 없어져요. 꼭 먹는 날 넣어 주세요.","※ 감자는 얼리면 퍼석해져요. 다 얼릴 거면 감자를 빼고 당근을 하나 더 넣어요."],"source":"밥해먹자가 집에서 하기 쉽게 새로 썼어요","tastes":["매운 것"],"main_ingredients":["닭고기","당면"],"allergens":["닭고기","대두","밀"],"ings":[{"n":"닭다리살","a":900,"u":"g","m":null,"s":1},{"n":"감자","a":2,"u":"개","m":"중간 크기","s":2},{"n":"당근","a":1,"u":"개","m":null,"s":3},{"n":"양파","a":1,"u":"개","m":null,"s":4},{"n":"표고버섯","a":4,"u":"개","m":null,"s":5},{"n":"대파","a":1,"u":"대","m":null,"s":6},{"n":"건고추","a":2,"u":"개","m":"안 맵게 하려면 빼요","s":7},{"n":"식용유","a":1,"u":"큰술","m":null,"s":8},{"n":"물","a":600,"u":"ml","m":"종이컵 3컵쯤","s":9},{"n":"참기름","a":1,"u":"큰술","m":null,"s":10},{"n":"당면","a":150,"u":"g","m":"먹는 날마다 50g","s":11},{"n":"간장","a":8,"u":"큰술","m":"양념장","s":12},{"n":"흑설탕","a":3,"u":"큰술","m":"양념장","s":13},{"n":"올리고당","a":2,"u":"큰술","m":"양념장","s":14},{"n":"맛술","a":4,"u":"큰술","m":"양념장","s":15},{"n":"마늘","a":2,"u":"큰술","m":"다진 것, 양념장","s":16},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 5번, 양념장","s":17}]}
]$data$::jsonb;
  v_r jsonb;
  v_id bigint;
  v_name text;
  v_miss text;
  v_n int;
begin
  -- 식용유의 대두 표시를 다시 뺌
  delete from public.ingredient_allergens ia using public.ingredients i
  where i.id = ia.ingredient_id and i.name = '식용유' and ia.allergen = '대두';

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
      storage = v_r->>'storage',
      freeze_days = (v_r->>'freeze_days')::smallint,
      source = v_r->>'source',
      tastes = array(select jsonb_array_elements_text(v_r->'tastes')),
      main_ingredients = array(select jsonb_array_elements_text(v_r->'main_ingredients'))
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

  -- 확인 3 : 앱에 보이는 메뉴 개수는 그대로 (제철 90 · 주말 20)
  select count(*) into v_n from public.recipes r where r.kind in ('seasonal', 'weekend') and r.is_published;
  if v_n <> 110 then
    raise exception '제철과 주말 메뉴가 110개가 아니에요 : %개', v_n;
  end if;

  if v_practice then
    raise exception '연습 실행 성공 : 8개. DB는 안 바뀌었어요. 진짜로 하려면 v_practice를 false로 바꿔 주세요';
  end if;
  raise notice '되돌리기 끝 : 8개';
end
$run$;

-- 결과 보기 : 8개 메뉴의 재료 (연습 실행이면 여기까지 오지 않음)
select r.id, r.name, r.minutes, string_agg(i.name, ', ' order by ri.sort) as ings
from public.recipes r
join public.recipe_ingredients ri on ri.recipe_id = r.id
join public.ingredients i on i.id = ri.ingredient_id
where r.id in (20, 254, 317, 338, 378, 400, 466, 650)
group by r.id, r.name, r.minutes order by r.id;
