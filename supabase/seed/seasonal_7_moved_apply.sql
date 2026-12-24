-- 주말에서 제철로 옮긴 7개를 새 틀로 바꾸기 + 간장찜닭 팁 1줄 + 식용유 대두 표시 (2026-12-25)
-- 대상 : 시금치된장전골 · 오리고기찜 · 양파닭고기조림 · 닭 버섯 조림 · 단호박갈치조림 · 블루베리 돈육조림(→ 블루베리 돼지고기조림) · 토란 들깨탕 / 간장찜닭
-- 그림·종류·공개 여부는 그대로. 내용은 utils/recipeDraftsSeasonal.ts · recipeDraftsWeekend.ts에서 옮김 (간·시간은 Claude 추정)
-- 중간에 하나라도 안 맞으면 전부 취소됨. 처음에는 연습 실행으로 되어 있음 (v_practice). 여러 번 실행해도 결과 같음
-- 되돌리기 : seasonal_7_moved_restore.sql

do $run$
declare
  -- ★ true = 연습 실행 (끝까지 해 보고 전부 취소, DB 안 바뀜) / false = 진짜 반영
  v_practice boolean := true;
  v_rows jsonb := $data$[
{"id":20,"was":"시금치된장전골","name":"시금치된장전골","kind":"seasonal","minutes":25,"cookware":"냄비","cookware_count":1,"servings":1,"freezable":true,"storage":"냉장 3일 · 냉동 4주. 1번 먹을 만큼 국물째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 냄비에 한 번 팔팔 끓여 데워요. 시금치는 데우면 색이 누래져요. 먹을 때 새로 넣으면 좋아요.","freeze_days":28,"steps":[{"title":"고기 재우기","time":"4분","text":"키친타월로 소고기의 핏물을 눌러 닦고, 고기 양념에 버무려 둬요."},{"title":"채소 썰기","time":"7분","text":"시금치는 뿌리를 자르고 깨끗이 씻어요. 표고버섯과 양파는 도톰하게, 대파는 어슷하게 썰고 느타리버섯은 가닥가닥 뜯어요."},{"title":"끓이기","fire":"중간 불","time":"10분","text":"냄비에 버섯, 양파, 소고기를 둘러 담고 된장을 푼 물을 부어 끓여요. 거품은 걷어 내요.","cue":"고기에 붉은 곳이 없고 양파가 투명해지면 다음으로 가요"},{"title":"시금치 넣기","fire":"중간 불","time":"1분","text":"시금치와 대파를 올리고 국물을 끼얹어요.","cue":"시금치 숨이 죽으면 바로 불을 꺼요"},"※ 된장마다 짠 정도가 달라요. 2큰술만 먼저 풀고 맛을 보며 더해 주세요."],"source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","tastes":[],"main_ingredients":["소고기","시금치"],"allergens":["대두","밀","쇠고기"],"ings":[{"n":"시금치","a":150,"u":"g","m":"두 줌","s":1},{"n":"소고기","a":250,"u":"g","m":"불고기용","s":2},{"n":"표고버섯","a":3,"u":"개","m":null,"s":3},{"n":"느타리버섯","a":100,"u":"g","m":"두 줌","s":4},{"n":"양파","a":0.5,"u":"개","m":null,"s":5},{"n":"대파","a":1,"u":"대","m":null,"s":6},{"n":"된장","a":2.5,"u":"큰술","m":null,"s":7},{"n":"물","a":700,"u":"ml","m":"종이컵 3컵 반쯤","s":8},{"n":"간장","a":1,"u":"큰술","m":"고기 양념","s":9},{"n":"맛술","a":1,"u":"큰술","m":"고기 양념","s":10},{"n":"마늘","a":1,"u":"큰술","m":"다진 것, 고기 양념","s":11},{"n":"참기름","a":0.5,"u":"큰술","m":"고기 양념","s":12},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 3번, 고기 양념","s":13}]},
{"id":254,"was":"오리고기찜","name":"오리고기찜","kind":"seasonal","minutes":25,"cookware":"찜기","cookware_count":1,"servings":1,"freezable":true,"storage":"냉장 3일 · 냉동 3주. 1번 먹을 만큼 나눠 얼려요. 냉장실에서 녹인 뒤 전자레인지에 2~3분 데우거나 찜기에 다시 쪄요. 부추는 얼리면 물러져요. 고기만 얼리고 부추는 먹을 때 새로 올려요.","freeze_days":21,"steps":[{"title":"준비하기","time":"7분","text":"오리고기는 맛술, 소금, 후춧가루에 버무려요. 양파는 도톰하게 채 썰고 부추는 손가락 길이로 썰어요. 소스는 섞어 둬요."},{"title":"찌기","fire":"중간 불","time":"15분","text":"찜기에 물을 끓여 김이 오르면 양파를 깔고 오리고기를 겹치지 않게 펴 올려요. 뚜껑을 덮어 쪄요.","cue":"가장 두꺼운 고기를 잘라 붉은 곳이 없으면 불을 꺼요"},{"title":"부추 익히기","time":"1분","text":"불을 끈 채로 부추를 올리고 뚜껑을 덮어 남은 김으로 익혀요.","cue":"부추 숨이 살짝 죽으면 꺼내요"},{"title":"담기","time":"1분","text":"오리고기와 부추, 양파를 담고 참깨를 뿌려 소스에 찍어 먹어요."},"※ 찜기가 없으면 뚜껑 있는 팬에 양파를 깔고 물 반 컵을 부어 약한 불로 익혀요."],"source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","tastes":["신 것"],"main_ingredients":["오리고기","부추"],"allergens":["대두","밀"],"ings":[{"n":"오리고기 슬라이스","a":400,"u":"g","m":"양념 안 된 것","s":1},{"n":"부추","a":100,"u":"g","m":"한 줌","s":2},{"n":"양파","a":1,"u":"개","m":null,"s":3},{"n":"맛술","a":1,"u":"큰술","m":null,"s":4},{"n":"소금","a":null,"u":null,"m":"두 꼬집","s":5},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 3번","s":6},{"n":"참깨","a":null,"u":null,"m":"조금","s":7},{"n":"간장","a":2,"u":"큰술","m":"소스","s":8},{"n":"식초","a":1,"u":"큰술","m":"소스","s":9},{"n":"올리고당","a":1,"u":"큰술","m":"소스","s":10},{"n":"물","a":1,"u":"큰술","m":"소스","s":11},{"n":"고춧가루","a":0.5,"u":"작은술","m":"소스, 안 맵게 하려면 빼요","s":12}]},
{"id":317,"was":"양파닭고기조림","name":"양파닭고기조림","kind":"seasonal","minutes":30,"cookware":"팬","cookware_count":1,"servings":1,"freezable":true,"storage":"냉장 4일 · 냉동 4주. 1번 먹을 만큼 양념째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 팬에 물을 조금 넣고 데우거나 전자레인지에 2~3분 데워요.","freeze_days":28,"steps":[{"title":"재료 썰기","time":"7분","text":"양파는 굵게 썰고 대파는 손가락 길이로, 홍고추는 어슷하게 썰어요. 닭고기는 큼직하게 썰고 양념장은 섞어 둬요."},{"title":"닭고기 굽기","fire":"중간 불","time":"7분","text":"팬에 식용유를 두르고 닭고기를 껍질 쪽부터 구워요. 마늘도 옆에서 같이 구워요.","cue":"닭고기와 마늘이 노릇해지면 다음으로 가요"},{"title":"조리기","fire":"중간 불","time":"12분","text":"양파와 양념장을 넣고 뚜껑을 덮어 끓여요. 중간에 한 번 뒤집어요.","cue":"양파가 투명하고 닭고기 속까지 하얗게 익으면 다음으로 가요"},{"title":"윤기 내기","fire":"센 불","time":"3분","text":"뚜껑을 열고 대파와 홍고추를 넣어 국물을 끼얹어 가며 조려요. 참깨를 뿌려요.","cue":"국물이 바닥에 자작하게 남으면 불을 꺼요"},"※ 뼈 있는 닭으로 하려면 닭볶음탕용 닭 700g을 쓰고, 물 반 컵을 더 넣어 10분 더 조려요.","※ 양파에서 단맛이 나와요. 달지 않게 먹으려면 설탕을 반으로 줄여 주세요."],"source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","tastes":[],"main_ingredients":["닭고기","양파"],"allergens":["닭고기","대두","밀"],"ings":[{"n":"양파","a":2,"u":"개","m":null,"s":1},{"n":"닭다리살","a":400,"u":"g","m":null,"s":2},{"n":"마늘","a":6,"u":"쪽","m":null,"s":3},{"n":"대파","a":1,"u":"대","m":null,"s":4},{"n":"홍고추","a":0.5,"u":"개","m":"없으면 빼도 돼요","s":5},{"n":"식용유","a":1,"u":"큰술","m":null,"s":6},{"n":"참깨","a":null,"u":null,"m":"조금","s":7},{"n":"간장","a":3.5,"u":"큰술","m":"양념장","s":8},{"n":"설탕","a":1,"u":"큰술","m":"양념장","s":9},{"n":"올리고당","a":1,"u":"큰술","m":"양념장","s":10},{"n":"맛술","a":2,"u":"큰술","m":"양념장","s":11},{"n":"물","a":150,"u":"ml","m":"종이컵 1컵 조금 안 되게, 양념장","s":12},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 3번, 양념장","s":13}]},
{"id":338,"was":"닭 버섯 조림","name":"닭 버섯 조림","kind":"seasonal","minutes":30,"cookware":"팬","cookware_count":1,"servings":1,"freezable":true,"storage":"냉장 4일 · 냉동 4주. 1번 먹을 만큼 양념째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 팬에 물을 조금 넣고 데우거나 전자레인지에 2~3분 데워요.","freeze_days":28,"steps":[{"title":"재료 썰기","time":"8분","text":"버섯과 양파는 한입 크기로, 대파와 홍고추는 어슷하게 썰어요. 닭고기도 한입 크기로 썰어 전분을 얇게 묻혀요. 양념장은 섞어 둬요."},{"title":"닭고기 굽기","fire":"중간 불","time":"8분","text":"팬에 식용유를 두르고 닭고기를 앞뒤로 구워 덜어 둬요.","cue":"겉이 노릇하고 단단해지면 덜어요"},{"title":"버섯 볶기","fire":"중강 불","time":"4분","text":"같은 팬에 버섯과 양파를 볶아요.","cue":"버섯이 숨이 죽고 노릇해지면 다음으로 가요"},{"title":"조리기","fire":"중간 불","time":"6분","text":"닭고기와 양념장을 넣고 조려요. 대파와 홍고추를 넣어 섞고 참깨를 뿌려요.","cue":"닭고기 속까지 하얗게 익고 양념에 윤기가 나면 불을 꺼요"},"※ 버섯은 한두 가지만 써도 돼요. 모두 합쳐 250g쯤이면 알맞아요.","※ 전분이 국물을 걸쭉하게 해 줘요. 너무 되면 물을 2큰술 더해 주세요."],"source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","tastes":[],"main_ingredients":["닭고기","버섯"],"allergens":["닭고기","대두","밀"],"ings":[{"n":"닭다리살","a":400,"u":"g","m":null,"s":1},{"n":"표고버섯","a":4,"u":"개","m":null,"s":2},{"n":"양송이버섯","a":4,"u":"개","m":null,"s":3},{"n":"새송이버섯","a":1,"u":"개","m":null,"s":4},{"n":"양파","a":0.5,"u":"개","m":null,"s":5},{"n":"대파","a":0.5,"u":"대","m":null,"s":6},{"n":"홍고추","a":0.5,"u":"개","m":"없으면 빼도 돼요","s":7},{"n":"전분","a":2,"u":"큰술","m":null,"s":8},{"n":"식용유","a":2,"u":"큰술","m":null,"s":9},{"n":"참깨","a":null,"u":null,"m":"조금","s":10},{"n":"간장","a":3,"u":"큰술","m":"양념장","s":11},{"n":"올리고당","a":1.5,"u":"큰술","m":"양념장","s":12},{"n":"맛술","a":2,"u":"큰술","m":"양념장","s":13},{"n":"마늘","a":1,"u":"큰술","m":"다진 것, 양념장","s":14},{"n":"물","a":100,"u":"ml","m":"종이컵 반 컵, 양념장","s":15},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 3번, 양념장","s":16}]},
{"id":378,"was":"단호박갈치조림","name":"단호박갈치조림","kind":"seasonal","minutes":35,"cookware":"냄비","cookware_count":1,"servings":1,"freezable":true,"storage":"냉장 2일 · 냉동 2주. 생선이 들어가 빨리 드세요. 1번 먹을 만큼 양념째 나눠 얼리고, 냉장실에서 녹인 뒤 냄비에 약불로 데워요. 단호박은 얼리면 조금 물러져요.","freeze_days":14,"steps":[{"title":"재료 썰기","time":"10분","text":"단호박은 전자레인지에 3분 돌려 씨를 빼고 껍질째 도톰하게 썰어요. 양파는 굵게, 대파와 홍고추는 어슷하게 썰어요. 갈치는 물기를 닦고 양념장은 섞어 둬요."},{"title":"단호박 끓이기","fire":"센 불","time":"6분","text":"냄비에 단호박과 양파를 깔고 물과 양념장 절반을 넣어 끓여요.","cue":"국물이 팔팔 끓으면 다음으로 가요"},{"title":"갈치 조리기","fire":"중간 불","time":"13분","text":"갈치를 올리고 남은 양념장을 얹어요. 뒤집지 말고 국물을 끼얹어 가며 조려요.","cue":"갈치 살이 하얗게 변하고 단호박에 젓가락이 쑥 들어가면 다음으로 가요"},{"title":"마무리","fire":"중간 불","time":"2분","text":"대파와 홍고추를 올려 조금 더 끓여요.","cue":"국물이 바닥에 자작하게 남으면 불을 꺼요"},"※ 갈치는 옆쪽에 잔가시가 많아요. 먹을 때 양옆을 먼저 떼어 내세요.","※ 갈치 살은 잘 부서져요. 젓지 말고 냄비를 살살 흔들어 주세요."],"source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","tastes":["매운 것","비린 것"],"main_ingredients":["갈치","단호박"],"allergens":["대두","밀"],"ings":[{"n":"손질된 갈치","a":4,"u":"토막","m":"300g쯤","s":1},{"n":"단호박","a":0.5,"u":"통","m":"작은 것","s":2},{"n":"양파","a":0.5,"u":"개","m":null,"s":3},{"n":"대파","a":1,"u":"대","m":null,"s":4},{"n":"홍고추","a":0.5,"u":"개","m":"없으면 빼도 돼요","s":5},{"n":"물","a":400,"u":"ml","m":"종이컵 2컵쯤","s":6},{"n":"간장","a":3,"u":"큰술","m":"양념장","s":7},{"n":"고춧가루","a":2,"u":"큰술","m":"양념장","s":8},{"n":"고추장","a":0.5,"u":"큰술","m":"양념장","s":9},{"n":"맛술","a":2,"u":"큰술","m":"양념장","s":10},{"n":"설탕","a":0.5,"u":"큰술","m":"양념장","s":11},{"n":"마늘","a":1,"u":"큰술","m":"다진 것, 양념장","s":12},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 3번, 양념장","s":13}]},
{"id":400,"was":"블루베리 돈육조림","name":"블루베리 돼지고기조림","kind":"seasonal","minutes":30,"cookware":"팬","cookware_count":1,"servings":1,"freezable":true,"storage":"냉장 4일 · 냉동 4주. 1번 먹을 만큼 양념째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 팬에 물을 조금 넣고 데우거나 전자레인지에 2~3분 데워요. 청경채 볶음은 얼리지 말고 먹을 때 새로 볶아요.","freeze_days":28,"steps":[{"title":"재료 썰기","time":"6분","text":"돼지고기는 물기를 닦아 한입 크기로 썰고, 청경채는 길게 4등분해요. 블루베리는 씻어 물기를 빼고 양념장은 섞어 둬요."},{"title":"청경채 볶기","fire":"센 불","time":"2분","text":"팬에 식용유를 조금 두르고 청경채와 소금을 넣어 볶아 덜어 둬요.","cue":"잎이 숨이 죽고 줄기가 아삭할 때 덜어요"},{"title":"고기 굽기","fire":"중간 불","time":"7분","text":"남은 식용유를 두르고 돼지고기를 돌려 가며 구워요.","cue":"겉이 고루 노릇해지면 다음으로 가요"},{"title":"조리기","fire":"중간 불","time":"10분","text":"양념장과 블루베리 절반을 넣고 블루베리를 으깨 가며 조려요.","cue":"가장 큰 고기를 잘라 붉은 곳이 없으면 다음으로 가요"},{"title":"윤기 내기","fire":"센 불","time":"2분","text":"남은 블루베리를 넣고 살살 뒤적여요. 청경채를 곁들여 담아요.","cue":"소스가 고기에 묻을 만큼 걸쭉해지면 불을 꺼요"},"※ 블루베리가 시면 설탕을 반 큰술 더 넣어 주세요."],"source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","tastes":["단 반찬"],"main_ingredients":["돼지고기","블루베리"],"allergens":["대두","돼지고기","밀"],"ings":[{"n":"블루베리","a":150,"u":"g","m":"종이컵 1컵쯤, 냉동도 돼요","s":1},{"n":"돼지고기 앞다릿살","a":400,"u":"g","m":"덩어리","s":2},{"n":"청경채","a":3,"u":"포기","m":null,"s":3},{"n":"식용유","a":1,"u":"큰술","m":null,"s":4},{"n":"소금","a":null,"u":null,"m":"두 꼬집","s":5},{"n":"간장","a":3,"u":"큰술","m":"양념장","s":6},{"n":"설탕","a":1,"u":"큰술","m":"양념장","s":7},{"n":"맛술","a":3,"u":"큰술","m":"양념장","s":8},{"n":"마늘","a":1,"u":"큰술","m":"다진 것, 양념장","s":9},{"n":"물","a":150,"u":"ml","m":"종이컵 1컵 조금 안 되게, 양념장","s":10},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 3번, 양념장","s":11}]},
{"id":466,"was":"토란 들깨탕","name":"토란 들깨탕","kind":"seasonal","minutes":40,"cookware":"냄비","cookware_count":1,"servings":1,"freezable":true,"storage":"냉장 3일 · 냉동 4주. 1번 먹을 만큼 국물째 나눠 얼려요. 냉장실에서 하룻밤 녹인 뒤 냄비에 한 번 팔팔 끓여 데워요. 토란은 얼리면 조금 물러져요.","freeze_days":28,"steps":[{"title":"토란 삶기","fire":"중간 불","time":"12분","text":"냄비에 토란과 소금을 넣고 잠길 만큼 물을 부어 삶아요. 삶은 물은 버리고 토란을 찬물에 헹궈 큰 것은 반으로 썰어요.","cue":"젓가락이 겉에 살짝 들어가면 건져요"},{"title":"고기 볶기","fire":"중간 불","time":"4분","text":"같은 냄비에 참기름을 두르고 소고기, 마늘, 국간장을 볶아요. 대파는 송송 썰어 둬요.","cue":"고기에 붉은 곳이 없으면 다음으로 가요"},{"title":"끓이기","fire":"중간 불","time":"16분","text":"물과 토란을 넣고 끓여요. 거품은 걷어 내요.","cue":"토란에 젓가락이 쑥 들어가면 다음으로 가요"},{"title":"들깨 넣기","fire":"약한 불","time":"4분","text":"들깨가루와 대파를 넣고 저어 가며 끓여요. 후춧가루와 쪽파를 뿌려요.","cue":"국물이 뽀얗고 걸쭉해지면 불을 꺼요"},"※ 생토란은 맨손으로 만지면 가려울 수 있어요. 장갑을 끼고, 꼭 속까지 익혀 드세요.","※ 싱거우면 소금을 한 꼬집씩 넣어 맞춰 주세요."],"source":"농식품 올바로 레시피를 참고해 집밥으로 새로 썼어요","tastes":[],"main_ingredients":["소고기","토란"],"allergens":["대두","밀","쇠고기"],"ings":[{"n":"토란","a":400,"u":"g","m":"깐 것","s":1},{"n":"소고기","a":150,"u":"g","m":"국거리용","s":2},{"n":"들깨가루","a":5,"u":"큰술","m":"껍질 벗긴 것","s":3},{"n":"대파","a":0.5,"u":"대","m":null,"s":4},{"n":"쪽파","a":null,"u":null,"m":"조금","s":5},{"n":"마늘","a":1,"u":"큰술","m":"다진 것","s":6},{"n":"국간장","a":1.5,"u":"큰술","m":null,"s":7},{"n":"참기름","a":1,"u":"큰술","m":null,"s":8},{"n":"물","a":800,"u":"ml","m":"종이컵 4컵쯤","s":9},{"n":"소금","a":0.5,"u":"큰술","m":"토란 삶는 물에","s":10},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 2번","s":11}]},
{"id":650,"was":"간장찜닭","name":"간장찜닭","kind":"weekend","minutes":45,"cookware":"냄비","cookware_count":1,"servings":3,"freezable":true,"storage":"냉장 3일 · 냉동 4주. 한 김 식혀 2시간 안에 넣어요. 얼린 것은 전날 냉장실로 옮겨 녹이고, 닭고기 속까지 뜨거워지게 데워요.","freeze_days":28,"steps":[{"title":"재료 썰기","time":"12분","text":"닭다리살은 큼직하게 한입 크기로 썰어요. 감자와 당근은 도톰하게, 양파와 표고버섯은 굵게, 대파는 어슷하게 썰어요. 양념장은 섞어 둬요."},{"title":"닭고기 굽기","fire":"중강 불","time":"6분","text":"넓은 냄비에 식용유를 두르고 닭고기를 껍질 쪽부터 구워요.","cue":"껍질이 노릇해지면 다음으로 가요"},{"title":"끓이기","fire":"중간 불","time":"18분","text":"감자, 당근, 건고추, 양념장, 물을 넣고 끓으면 뚜껑을 덮어요. 10분 뒤 양파와 표고버섯을 넣어요.","cue":"감자와 당근에 젓가락이 쑥 들어가면 다음으로 가요"},{"title":"졸이기","fire":"센 불","time":"5분","text":"뚜껑을 열고 국물을 끼얹어 가며 졸인 뒤 대파와 참기름을 넣어요.","cue":"국물이 재료의 반쯤 남고 윤기가 나면 불을 꺼요"},{"title":"나눠 담기","text":"건고추를 건지고 3번 먹을 양으로 국물까지 나눠 담아요. 감자는 냉장고에 둘 몫에 모아 담아요."},{"title":"먹는 날","fire":"중간 불","time":"8분","text":"당면 50g은 미리 찬물에 30분 불려요. 찜닭에 물 반 컵을 넣어 끓이다가 당면을 넣고 5분 더 끓여요.","cue":"당면이 투명해지고 닭고기 속까지 뜨거우면 불을 꺼요"},"※ 당면을 미리 넣어 두면 불어서 국물이 없어져요. 꼭 먹는 날 넣어 주세요.","※ 감자는 얼리면 퍼석해져요. 다 얼릴 거면 감자를 빼고 당근을 하나 더 넣어요.","※ 그림처럼 뼈 있는 닭으로 하려면 닭볶음탕용 닭 1.5kg을 쓰고 10분 더 끓여요."],"source":"밥해먹자가 집에서 하기 쉽게 새로 썼어요","tastes":["매운 것"],"main_ingredients":["닭고기","당면"],"allergens":["닭고기","대두","밀"],"ings":[{"n":"닭다리살","a":900,"u":"g","m":null,"s":1},{"n":"감자","a":2,"u":"개","m":"중간 크기","s":2},{"n":"당근","a":1,"u":"개","m":null,"s":3},{"n":"양파","a":1,"u":"개","m":null,"s":4},{"n":"표고버섯","a":4,"u":"개","m":null,"s":5},{"n":"대파","a":1,"u":"대","m":null,"s":6},{"n":"건고추","a":2,"u":"개","m":"안 맵게 하려면 빼요","s":7},{"n":"식용유","a":1,"u":"큰술","m":null,"s":8},{"n":"물","a":600,"u":"ml","m":"종이컵 3컵쯤","s":9},{"n":"참기름","a":1,"u":"큰술","m":null,"s":10},{"n":"당면","a":150,"u":"g","m":"먹는 날마다 50g","s":11},{"n":"간장","a":8,"u":"큰술","m":"양념장","s":12},{"n":"흑설탕","a":3,"u":"큰술","m":"양념장","s":13},{"n":"올리고당","a":2,"u":"큰술","m":"양념장","s":14},{"n":"맛술","a":4,"u":"큰술","m":"양념장","s":15},{"n":"마늘","a":2,"u":"큰술","m":"다진 것, 양념장","s":16},{"n":"후춧가루","a":null,"u":null,"m":"톡톡 5번, 양념장","s":17}]}
]$data$::jsonb;
  v_r jsonb;
  v_id bigint;
  v_name text;
  v_miss text;
  v_n int;
begin
  -- 식용유 : 콩기름 제품에 "대두 함유"로 적혀 있어 대두를 더함
  insert into public.ingredient_allergens (ingredient_id, allergen)
  select i.id, '대두' from public.ingredients i where i.name = '식용유'
  on conflict (ingredient_id, allergen) do nothing;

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
  -- 확인 4 : 식용유에 대두가 들어갔는지
  if not exists (select 1 from public.ingredient_allergens ia join public.ingredients i on i.id = ia.ingredient_id where i.name = '식용유' and ia.allergen = '대두') then
    raise exception '식용유에 대두가 없어요';
  end if;

  if v_practice then
    raise exception '연습 실행 성공 : 8개. DB는 안 바뀌었어요. 진짜로 하려면 v_practice를 false로 바꿔 주세요';
  end if;
  raise notice '반영 끝 : 8개';
end
$run$;

-- 결과 보기 : 8개 메뉴의 재료 (연습 실행이면 여기까지 오지 않음)
select r.id, r.name, r.minutes, string_agg(i.name, ', ' order by ri.sort) as ings
from public.recipes r
join public.recipe_ingredients ri on ri.recipe_id = r.id
join public.ingredients i on i.id = ri.ingredient_id
where r.id in (20, 254, 317, 338, 378, 400, 466, 650)
group by r.id, r.name, r.minutes order by r.id;
