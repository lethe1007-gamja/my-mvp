-- 재료 양·단위 정리 (2026-12-19 작성자 "데이터 코드 정리해 줘")
-- 1) 단위가 메모 칸에 들어가 있던 44줄 : 원문을 옮길 때 "팥 1(1/2컵)"처럼 갈린 것 → 양·단위·메모를 제자리로
--    예 : 팥 1 + 메모 '1/2컵' → 1.5컵 · 대파 20 + 메모 'cm' → 20cm · 밥 2 + '공기' → 2공기 · 다시마 5 + '×6cm 1개' → 1장(5×6cm)
--    ★ 가정 : 미니 새송이버섯 '2 (0.5컵)'은 2½컵으로 읽음, 두부볼 자두조림 소금 0.2 · 후춧가루 0.1은 g, 물 1.2 Kg은 1.2L
-- 2) 2배로 늘린 주말 레시피의 메모 11줄 : weekend_double_15.sql 처음 실행 때 같은 행을 한 문장에서 두 번 고쳐 메모가 안 바뀜 → 여기서 2배로
-- 줄 id와 레시피·재료 이름이 다 맞을 때만 바뀜. 값을 바로 넣어서 여러 번 실행해도 같음

update public.recipe_ingredients ri
set amount = v.amount, unit = v.unit, note = v.note
from (values
  (168,23,'팥',1.5::numeric,'컵',null::text),
  (386,43,'고형카레',3::numeric,'블럭',null::text),
  (613,67,'국간장',1.5::numeric,'큰술',null::text),
  (628,69,'소시지',6::numeric,'개','견과류맛, 7cm'::text),
  (835,90,'베이컨',3::numeric,'줄',null::text),
  (838,90,'빵가루',1.333::numeric,'컵',null::text),
  (1012,104,'대파',20::numeric,'cm',null::text),
  (1072,150,'가래떡',48::numeric,'cm',null::text),
  (1246,180,'대파',10::numeric,'cm',null::text),
  (1301,180,'미지근한 밥',2::numeric,'공기',null::text),
  (1358,124,'발사믹식초',1.5::numeric,'큰술',null::text),
  (1509,165,'다시마',1::numeric,'장','5×6cm'::text),
  (1511,112,'다시마',2::numeric,'장','3×5cm'::text),
  (1722,143,'베이컨',4::numeric,'줄',null::text),
  (2408,200,'다시마',1::numeric,'장','10×10cm'::text),
  (2909,236,'귀리밥',1::numeric,'공기',null::text),
  (3034,229,'현미밥',2::numeric,'공기',null::text),
  (3307,314,'강낭콩',1.5::numeric,'컵','=300ml'::text),
  (3395,333,'소금',0.2::numeric,'g',null::text),
  (3882,333,'후춧가루',0.1::numeric,'g',null::text),
  (4163,415,'대파',10::numeric,'cm',null::text),
  (4164,393,'대파',20::numeric,'cm',null::text),
  (4174,430,'대파',10::numeric,'cm',null::text),
  (4203,410,'밥',2::numeric,'공기',null::text),
  (4322,495,'물',1.2::numeric,'L',null::text),
  (4408,410,'설탕',1.5::numeric,'큰술','1큰술은 참나물생채 양념'::text),
  (4655,433,'우엉',20::numeric,'cm','30g'::text),
  (4948,500,'마늘',1::numeric,'작은술','다진'::text),
  (5334,451,'현미밥',1::numeric,'공기',null::text),
  (5448,528,'국간장',1.5::numeric,'큰술',null::text),
  (5585,534,'미니 새송이버섯',2.5::numeric,'컵',null::text),
  (5634,535,'대파',10::numeric,'cm','1큰술 다진 양념장'::text),
  (5637,528,'대파',5::numeric,'cm',null::text),
  (5665,538,'밥',2::numeric,'공기',null::text),
  (5900,534,'다시마',1::numeric,'장','5×5cm'::text),
  (5902,528,'다시마',1::numeric,'장','5×5cm'::text),
  (5906,625,'다시마',1::numeric,'장','5×5cm'::text),
  (6571,558,'현미밥',1::numeric,'공기',null::text),
  (6638,554,'볶음용 잔멸치',1.5::numeric,'컵',null::text),
  (142,20,'대파',24::numeric,'cm','2작은술 다진'::text),
  (1257,144,'대파',20::numeric,'cm',null::text),
  (3073,338,'다시마',2::numeric,'장','5cm'::text),
  (4023,400,'간장',3::numeric,'큰술','블루베리소스에 ⅔컵 더'::text),
  (5642,592,'대파',20::numeric,'cm',null::text)
) as v(id, recipe_id, ing, amount, unit, note), public.ingredients ig
where ri.id = v.id and ri.recipe_id = v.recipe_id and ig.id = ri.ingredient_id and ig.name = v.ing;

update public.recipe_ingredients ri set note = v.note
from (values
  (143,20,'시금치','=140g'),
  (1297,144,'멸치육수','=1400ml'),
  (2215,204,'대파','다진표고 4장'),
  (2627,204,'생강즙','10g'),
  (3190,317,'물','=200ml'),
  (3769,317,'청주','4큰술 양념장'),
  (3997,378,'고사리','=140g'),
  (4550,378,'단호박','=400g'),
  (5308,378,'손질된 갈치','=500g'),
  (5040,443,'파프리카','1개'),
  (6716,635,'닭고기','다리살 50g · 안심 60g')
) as v(id, recipe_id, ing, note), public.ingredients ig
where ri.id = v.id and ri.recipe_id = v.recipe_id and ig.id = ri.ingredient_id and ig.name = v.ing;

-- 확인 : 양은 있는데 단위가 빈 줄 (0이면 끝)
select count(*) as amount_without_unit from public.recipe_ingredients where amount is not null and (unit is null or unit = '');
