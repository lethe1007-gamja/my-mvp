-- 제철 재료마다 대표 레시피 1개 (2026-12-17 작성자 결정 : 재료마다 레시피 1개만 남기고 썸네일을 만듦)
-- 값은 supabase/seed/seasonal_keep_one.sql에서 채움. 레시피가 지워지면 빈칸이 됨
alter table public.seasonal add column if not exists recipe_id bigint references public.recipes(id) on delete set null;
