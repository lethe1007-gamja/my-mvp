-- 시험용 "(테스트)" 레시피 10개를 화면에서 뺌 (2026-12-11, 작성자 결정)
-- 지우지 않고 비공개로만 바꿈 : 스크랩·기록이 걸려 있어도 안전하고, 필요하면 true로 되돌릴 수 있음
update public.recipes set is_published = false where source = '직접 만듦 (테스트용)' or name like '%(테스트)';

select kind as 종류, count(*) as 공개된_개수 from public.recipes where is_published group by kind order by kind;
