# 인수인계 (다른 AI 도구로 이어서 작업할 때)

2026-12-17 기준. Claude Code에서 하던 작업을 GPT(Codex·ChatGPT 등)로 넘기려고 정리한 문서예요.
새 도구는 **이 문서 → `CLAUDE.md` → `docs/design.md` → `docs/04_prd.md`** 순서로 읽고 시작해요.
(`CLAUDE.md`는 이름만 Claude용이고 내용은 이 프로젝트의 공통 규칙이에요.)

## 1. 서비스 한 줄
- **밥해먹자 / Babmade** : 맞벌이 2인 가구가 퇴근길에 둘이 저녁 메뉴를 합의하는 앱. 홈 두 탭(오늘 저녁 · 주말 밀프렙) + 랜덤 메뉴 · 제철 식재료 · 기록 · 프로필
- 허들링 클럽 6회차 "나만의 MVP 만들고 홍보하기" 과제. **3주차 제출 2026-12-20**

## 2. 기술·실행
- Next.js 16.4.6 (App Router, TypeScript) + Tailwind CSS v4 + Supabase(로그인·DB) + Vercel 배포
  - **Next.js 16은 예전 버전과 다름** : 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 안내를 읽어요 (`AGENTS.md`)
- GitHub : `lethe1007-gamja/my-mvp`, 브랜치 `main`. 푸시하면 Vercel이 자동 배포
  - 배포 확인 : `gh api repos/lethe1007-gamja/my-mvp/commits/<커밋>/statuses --jq '.[0].state'`
- 원본 폴더는 Google Drive(Obsidian 볼트) 안. Drive 폴더에서 바로 `next dev`를 켜면 느리고 꼬여서 **복사본에서 실행**해요
  - `bash scripts/dev-local.sh` : 원본 → `~/Desktop/my-mvp-run.nosync`로 1초마다 맞추고 그 복사본에서 개발 서버(3000번)를 켬. **고치는 건 항상 원본**
  - `globals.css`를 고쳤는데 화면에 안 바뀌면 개발 서버를 껐다 켜요 (Turbopack이 다시 안 읽는 경우가 있음)
  - 타입 검사 : 복사본에서 `npx tsc --noEmit -p .`
- Node : nvm의 v24.21 (`~/.nvm/versions/node/v24.21.0/bin`)
- 비밀 값은 `.env.local`에만 (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `KMA_SERVICE_KEY`). **절대 커밋하지 않음**
  - 공개 키라서 DB는 **읽기만** 됨. DB를 바꾸는 SQL은 Supabase 대시보드 → SQL Editor에서 실행 (작성자가 직접 하거나, 작성자가 브라우저에 열어 주면 그 창에서)
  - 정식 DB 변경은 `supabase/migrations/`, 데이터는 `supabase/seed/`, 시험용 SQL은 `scripts/test-sql/`(GitHub에 안 올림)

## 3. 작성자와 일하는 규칙 (꼭 지킬 것)
- 답은 **한글**, 코딩을 처음 하는 사람도 이해할 쉬운 말로. 파일을 바꾸거나 명령을 실행하기 전에 무엇을 할지 먼저 말함
- 근거 없는 내용은 **`[가정]`** 표시. 모르면 먼저 질문
- 라벨 뒤 콜론은 앞뒤 한 칸 (`사용 : 버튼`). 시간·비율·URL·코드는 예외
- 화면을 만들거나 고치기 전에 `docs/design.md`를 읽음. 결정이 바뀌면 design.md·PRD에 날짜(12-17 같은 꼴)와 함께 적음
- **커밋·푸시하면 같은 턴에 작업 로그도 남김** : `Obsidian Vault/90_Claude/Logs/YYYY-MM-DD 주제.md` (한 일 / 결정 / 남은 일 / 관련 파일). 같은 날 같은 주제는 이어서 씀
- 와이어프레임(`app/wireframe*`)은 건드리지 않음

## 4. 커밋에서 빼야 하는 로컬 전용 변경
- `scripts/test-sql/` : 커밋 안 함
- 예전에 작성자 PC에만 있던 "아이폰 17 틀(402×874)"은 12-17에 지움. 이제 커밋에서 따로 뺄 화면 코드는 없음

## 5. 지금 상태 (12-17 밤)
- 기능은 거의 다 들어감 (`docs/slices.md` 슬라이스 대부분 [x]). 남은 큰 일 : 둘이 실제로 써 보고 흐름 고치기, 디자인 다듬기
- 오늘 바꾼 것 (모두 푸시·배포됨)
  - 프라이머리 주황 `#EC5F3A`, 버튼 그라데이션 `#EB4336 → #ED6B3B`(`bg-cta`), 진행 막대·집 아이콘·제철 점 `#EB4136 → #F2A346`(`bg-warm`)
  - 모든 머리말은 고정 안 함 (스크롤하면 같이 올라감, `ui.tsx` Header)
  - 하단 탭 화면 중 랜덤·제철·기록·프로필은 머리말 없음. **알림 종은 홈에만** (홈 헤더 오른쪽 끝, 흰 원 없음)
  - 홈 헤더 : 흰 알약 [두 사람 동그라미 38px 겹침 + "우리 집"] + "초대하기 ›". 내 동그라미가 위·테두리 없이 꽉 참·오른쪽 옅은 그림자
  - 홈 오늘 저녁 카드 : 사진 120px, 여백 위아래 12px·좌우 20px, 이름 16px, 멘트 12px 한 줄(넘치면 …), 태그 12px Regular(`Tags small`, 이 카드만). 고르기 동그라미는 안 골랐을 때도 회색 테두리 + 연한 체크 (주말 밀프렙도 같음)
  - 레시피 화면 : 정사각 사진, 흰 카드 묶음, 아래 떠 있는 버튼 줄, 회색 태그. 랜덤 메뉴 카드 정사각 330px
  - 프로필 : 그림 안 고르면 기본 그림 `public/avatars/default.webp`, 맨 위 그림 연한 테두리, 카드 줄 사이 구분선
  - 로딩은 제철 식재료 방식(회색 박스 깜빡임)으로 통일 (`components/Loading.tsx`)
  - 프로필 정리 (섹션·줄 목록, 초대 링크 바로 복사), 기록 화면 (날짜별 카드 목록, 개발 중 `?demo=1`로 예시 보기)
  - 제철 식재료 위쪽 (월 탭 → 큰 숫자), **재료마다 대표 레시피 1개만** (`seasonal.recipe_id`, 나머지 제철 원문 500개 숨김, 되돌리기 `supabase/seed/seasonal_keep_one_restore.sql`)
- 확인 필요 `[확인 필요]`
  - 새 주황 위 흰 글자 대비 약 3.4 : 1 (권장 4.5), 집 아이콘이 다시 진해짐
  - 로그인 상태의 초대 복사 줄·두 사람 묶인 상태·실데이터 기록 화면은 브라우저로 확인 못 함 (확인할 때는 비회원으로만 봄)
  - 랜덤 메뉴 위 안내 문구는 Claude 제안
- 썸네일 그리기 판 (Figma, 12-17 만듦) : 작성자가 직접 그려 채우는 중
  - 위치 : Figma 파일 `pRcjfPT49rpH0HvyQv6WpG` 페이지 "my mvp - 썸네일" (node `2846:2`)
  - 섹션 5개, 228칸 : 오늘 저녁·주말 밀프렙 레시피 40, 제철 대표 레시피 78, 제철 재료 92, 온보딩 좋아하는 메뉴 18, 프로필 그림 10
  - 카드마다 왼쪽은 참고 사진, 오른쪽은 300×300 빈 칸. **오른쪽 칸 이름이 DB와 잇는 열쇠** : `recipe-{recipes.id}`, `ing-{ingredients.id}`, `kind-{menu_kinds.id}`, `avatar-m1`~`m5`·`avatar-f1`~`f5` (`utils/profile.ts` AVATARS id)
  - 참고 사진 200장은 농식품 올바로 「이달의 식재료」에서 받음. 국립식량과학원 워터마크가 있어서 참고용으로만 씀 (앱에 쓰지 않음). 수산물 10개(김·멍게·전복·새우·장어류·갈치·멸치·삼치·가리비류·굴)와 온보딩 메뉴·프로필은 참고 사진 없음
- 다음 할 일 후보
  - 썸네일 (12-17 넣음, DB 연결 끝남) : 제품 228장 600px WebP `public/thumbs/{칸 이름}.webp`(회색 바탕·Multiply 뺀 흰 바탕 그림), 프로필 `public/avatars/{id}.webp`. 재료는 `utils/thumbs.ts`, 레시피·메뉴는 `supabase/seed/thumbs_image_url.sql`로 DB에 넣음(대시보드 실행 완료). 그림을 고치면 Figma에서 다시 내보내 같은 이름으로 덮어씀 (방법 : 칸을 임시 10열 판에 복제 → png 2배 내보내기 → 600px로 잘라 WebP 품질 72)
  - Vercel 배포 확인 (12-17 오후 커밋들은 배포 확인 안 함)
  - 그림을 안 고른 실제 계정으로 기본 프로필 그림 확인
  - 3주차 제출물 준비 (12/20)

## 6. 자주 보는 파일
- 공통 부품 : `components/ui.tsx` (Screen·Header·BackHeader·BottomNav·Btn·Sheet·Progress 등)
- 색·글자 토큰 : `app/globals.css` (`--color-brand`, `bg-cta`, `bg-warm` …)
- 화면 : `app/home`, `app/random`, `app/season`, `app/records`, `app/profile`, `app/recipes/[id]`, `app/onboarding`
- 추천·거르기 : `utils/recommend.ts` (`randomPool`), `utils/homeData.ts`, `utils/score.ts`
- 결정 기록 : `docs/decisions.md`, 슬라이스 진행 : `docs/slices.md`
