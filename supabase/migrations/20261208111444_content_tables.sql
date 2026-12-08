-- 콘텐츠 표 (PRD 10장 "데이터 관리") : 모든 집에 똑같이 보이는 데이터. 운영자가 Supabase 표 편집 화면에서 고침
-- 표 이름 ↔ PRD 이름
--   allergens            = 알레르기 목록 (식약처 표시 대상 18개, 아래에서 채움)
--   ingredients          = 재료 사전 (표준 이름 + 다른 이름)
--   ingredient_allergens = 재료마다 들어 있는 알레르기
--   recipes              = 레시피
--   recipe_ingredients   = 레시피 재료 ([재료] [양] [단위] [메모])
--   seasonal             = 제철 (달마다 제철 재료)
-- 여러 번 실행해도 괜찮게 썼음 (있으면 건너뜀)
-- 잠금(RLS) : 앱(공개 키)은 읽기만 가능. 쓰기 규칙이 없어서 앱에서는 못 고치고, 대시보드에서만 고침

-- 1. 알레르기 목록 : 식약처 「식품등의 표시기준」 알레르기 유발물질 표시 대상 (아황산류는 첨가물이라 뺌, 와이어프레임과 같음)
create table if not exists public.allergens (
  name text primary key,
  sort smallint not null default 0
);
insert into public.allergens (name, sort) values
  ('달걀',1),('우유',2),('메밀',3),('땅콩',4),('대두',5),('밀',6),('고등어',7),('게',8),('새우',9),
  ('돼지고기',10),('복숭아',11),('토마토',12),('호두',13),('닭고기',14),('쇠고기',15),('오징어',16),('조개류',17),('잣',18)
on conflict (name) do nothing;

-- 2. 재료 사전
create table if not exists public.ingredients (
  id bigint generated always as identity primary key,
  name text not null unique,                       -- 표준 이름 (예 : 소고기)
  aliases text[] not null default '{}',            -- 다른 이름 (예 : {쇠고기})
  category text,                                   -- 채소 / 고기 / 수산물 / 과일 / 양념 등
  allergens_checked boolean not null default false,-- 알레르기를 사람이 확인했는지. false면 "알레르기 없음"으로 보면 안 됨
  created_at timestamptz not null default now()
);

-- 3. 재료마다 들어 있는 알레르기 (굴소스 → 조개류처럼 양념 속 재료도 여기에)
create table if not exists public.ingredient_allergens (
  ingredient_id bigint not null references public.ingredients(id) on delete cascade,
  allergen text not null references public.allergens(name),
  primary key (ingredient_id, allergen)
);

-- 4. 레시피
create table if not exists public.recipes (
  id bigint generated always as identity primary key,
  name text not null unique,
  kind text not null check (kind in ('today', 'weekend')),    -- today = 오늘 저녁, weekend = 주말 밀프렙
  minutes smallint,                                           -- 조리 시간 (분)
  cookware text,                                              -- 냄비 / 팬
  cookware_count smallint check (cookware_count between 1 and 2), -- 6장 : 냄비·팬 2개 이하
  servings smallint,                                          -- 몇 번 먹을 양 (1번 = 두 사람이 함께 한 번)
  freezable boolean not null default false,
  steps jsonb not null default '[]',                          -- 만드는 법 (순서대로)
  image_url text,
  source text not null,                                       -- 출처 (예 : 식약처 레시피 DB, 직접 만듦)
  source_url text,
  is_published boolean not null default false,               -- true인 것만 앱에 보임
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. 레시피 재료
create table if not exists public.recipe_ingredients (
  id bigint generated always as identity primary key,
  recipe_id bigint not null references public.recipes(id) on delete cascade,
  ingredient_id bigint not null references public.ingredients(id) on delete restrict, -- 쓰는 레시피가 있으면 재료를 못 지움
  amount numeric,          -- 양 (예 : 400)
  unit text,               -- 단위 (예 : g, 개, 대)
  note text,               -- 메모 (예 : 한 줌, 국거리)
  sort smallint not null default 0,
  unique (recipe_id, ingredient_id)
);

-- 6. 제철
create table if not exists public.seasonal (
  id bigint generated always as identity primary key,
  month smallint not null check (month between 1 and 12),
  ingredient_id bigint not null references public.ingredients(id) on delete cascade,
  display_name text not null,                 -- 공식 목록에 적힌 이름 그대로 (예 : 대게류)
  category text not null check (category in ('채소·고기', '수산물', '과일')),
  featured boolean not null default false,    -- 제철 식재료 탭에 보여 줄 재료
  official_recipes text[] not null default '{}', -- 공식 페이지의 "이달의 레시피" 이름 (원문 그대로)
  source text not null,                       -- 출처 (농식품 올바로 / 해양수산부 이달의 수산물)
  unique (month, ingredient_id)
);

-- 잠금 켜기 (대시보드 자동 설정과 별개로 확실히)
alter table public.allergens            enable row level security;
alter table public.ingredients          enable row level security;
alter table public.ingredient_allergens enable row level security;
alter table public.recipes              enable row level security;
alter table public.recipe_ingredients   enable row level security;
alter table public.seasonal             enable row level security;

-- 앱에서 읽을 수 있게 (쓰기 권한은 주지 않음)
grant select on public.allergens, public.ingredients, public.ingredient_allergens,
  public.recipes, public.recipe_ingredients, public.seasonal to anon, authenticated;

-- 읽기 규칙
drop policy if exists "누구나 읽기" on public.allergens;
create policy "누구나 읽기" on public.allergens for select to anon, authenticated using (true);
drop policy if exists "누구나 읽기" on public.ingredients;
create policy "누구나 읽기" on public.ingredients for select to anon, authenticated using (true);
drop policy if exists "누구나 읽기" on public.ingredient_allergens;
create policy "누구나 읽기" on public.ingredient_allergens for select to anon, authenticated using (true);
drop policy if exists "누구나 읽기" on public.seasonal;
create policy "누구나 읽기" on public.seasonal for select to anon, authenticated using (true);
drop policy if exists "공개한 레시피만 읽기" on public.recipes;
create policy "공개한 레시피만 읽기" on public.recipes for select to anon, authenticated using (is_published);
drop policy if exists "공개한 레시피의 재료만 읽기" on public.recipe_ingredients;
create policy "공개한 레시피의 재료만 읽기" on public.recipe_ingredients for select to anon, authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.is_published));
