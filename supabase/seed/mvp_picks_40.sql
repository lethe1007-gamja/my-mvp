-- MVP 콘텐츠 40개 : 제철 원문 레시피 중 오늘 저녁 20개 + 주말 밀프렙 20개를 골라 종류를 바꾸고 조리 정보를 채움 (2026-12-11, 작성자 결정)
-- ★ 조리 시간(분)은 만드는 법에 적힌 시간에 단계당 3분을 더한 Claude의 추정, 냄비·팬은 만드는 법의 단어로 추정 (원문에 없음 → 직접 확인)
-- 냄비·팬이 안 나온 6개는 칸을 비워 둠. 분량(번)·보관 일수는 정하지 않아 비워 둠. 냉동 가능은 주말 20개만 true (국·찌개·조림·찜 → 추정)
-- 오늘 저녁 중 기준(30분·1개)을 넘는 것 (A안으로 허용) : 메밀샐러드국수, 한라봉꽁치영양밥, 참나물불고기비빔밥, 오디수제비, 파김치 어묵국밥
-- 이름·재료·만드는 법은 그대로 둠. 여러 번 실행해도 괜찮음

update public.recipes r
set kind = v.kind, minutes = v.minutes, cookware = v.cookware, cookware_count = v.cookware_count, freezable = v.freezable
from (values
  ('감자죽', 'today', 25, '팬', 1, false),
  ('귀리 훈제오리 덮밥', 'today', 25, null, null, false),
  ('도토리온국수', 'today', 30, '팬', 1, false),
  ('양배추볶음밥', 'today', 30, '팬', 1, false),
  ('율무볶음밥', 'today', 30, '팬', 1, false),
  ('현미크림수프 리소토', 'today', 30, null, null, false),
  ('무화과비빔장의 비빔칼국수', 'today', 30, null, null, false),
  ('차돌박이미나리덮밥', 'today', 30, '팬', 1, false),
  ('파김치 볶음우동', 'today', 30, '팬', 1, false),
  ('팥스프', 'today', 30, '냄비', 1, false),
  ('멜론볶음밥', 'today', 30, '팬', 1, false),
  ('고사리크림파스타', 'today', 35, '팬', 1, false),
  ('현미게살 죽', 'today', 35, null, null, false),
  ('녹두 칼국수', 'today', 40, '냄비', 1, false),
  ('알밤 카레', 'today', 50, '냄비', 2, false),
  ('메밀샐러드국수', 'today', 40, '냄비', 1, false),
  ('한라봉꽁치영양밥', 'today', 50, '냄비', 1, false),
  ('참나물불고기비빔밥', 'today', 30, '팬', 1, false),
  ('오디수제비', 'today', 35, '냄비', 1, false),
  ('파김치 어묵국밥', 'today', 40, '냄비', 1, false),
  ('시금치된장전골', 'weekend', 30, '냄비', 1, true),
  ('늙은호박 찌개', 'weekend', 30, '냄비', 1, true),
  ('늙은 호박 해물 된장찌개', 'weekend', 35, null, null, true),
  ('배추백짬뽕탕', 'weekend', 30, '냄비', 1, true),
  ('아욱국', 'weekend', 30, '냄비', 1, true),
  ('토란 들깨탕', 'weekend', 30, '냄비', 1, true),
  ('무사골 곰탕', 'weekend', 25, '냄비', 1, true),
  ('단호박갈치조림', 'weekend', 25, '냄비', 1, true),
  ('닭가슴살 채소조림', 'weekend', 30, '팬', 1, true),
  ('수삼돈육조림', 'weekend', 25, '팬', 1, true),
  ('블루베리 돈육조림', 'weekend', 25, '팬', 1, true),
  ('육장(장조림)', 'weekend', 25, null, null, true),
  ('오리고기찜', 'weekend', 25, '찜기', 1, true),
  ('미나리삼겹살찜', 'weekend', 30, '찜기', 1, true),
  ('돈육된장찌개', 'weekend', 60, '냄비', 1, true),
  ('쑥완자탕', 'weekend', 30, '냄비', 1, true),
  ('돼지고기 야채조림', 'weekend', 30, '팬', 1, true),
  ('닭 버섯 조림', 'weekend', 40, '냄비', 2, true),
  ('양파닭고기조림', 'weekend', 60, '팬', 1, true),
  ('고사리들깨탕', 'weekend', 40, '냄비', 1, true)
) as v(name, kind, minutes, cookware, cookware_count, freezable)
where r.name = v.name and r.source like '농식품 올바로%';

select kind as 종류, count(*) as 개수 from public.recipes where is_published group by kind order by kind;
