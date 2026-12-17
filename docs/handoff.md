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

## 4. 커밋에서 빼야 하는 로컬 전용 변경 (중요)
작성자 PC에서만 "아이폰 17 틀(402×874)"로 보려고 바꾼 부분이 있어요. **커밋할 때마다 이 부분은 빼고** 올려요.
- `components/ui.tsx` : `Screen`의 `m-auto … h-[min(100dvh,874px)] max-w-[402px] [transform:translateZ(0)]`와 그 위 주석 3줄, `Sheet`의 `max-w-[402px]`
  - 커밋본은 `mx-auto flex h-dvh w-full max-w-md …`, 주석 "화면 틀 : 휴대폰 폭 가운데, 위아래 꽉 채움, 바탕 gray-100 (실제 화면용)", Sheet `max-w-md`
- `app/globals.css` : `body`의 `background: #111111;`와 주석 (커밋본은 `background: var(--background);`)
- `docs/design.md` : `| 화면 크기 | **폭 402px` 로 시작하는 줄
- `app/privacy/page.tsx`, `scripts/test-sql/` : 커밋 안 함
- 방법 : 임시 사본에서 위 부분을 되돌린 뒤 `git hash-object -w 사본` → `git update-index --cacheinfo 100644,<해시>,<경로>`로 그 사본만 스테이징. 작업 폴더의 로컬 변경은 그대로 둠

## 5. 지금 상태 (12-17)
- 기능은 거의 다 들어감 (`docs/slices.md` 슬라이스 대부분 [x]). 남은 큰 일 : 둘이 실제로 써 보고 흐름 고치기, 디자인 다듬기
- 오늘 바꾼 것 (모두 푸시·배포됨)
  - 프라이머리 주황 `#EC5F3A`, 버튼 그라데이션 `#EB4336 → #ED6B3B`(`bg-cta`), 진행 막대·집 아이콘·제철 점 `#EB4136 → #F2A346`(`bg-warm`)
  - 모든 머리말은 고정 안 함 (스크롤하면 같이 올라감, `ui.tsx` Header), 1뎁스 화면 머리말 오른쪽에 알림 종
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
  - 썸네일 가져오기 : 채운 칸만 2배(600px)로 내보내기 → 작게 줄여(WebP) 저장 → 연결. 저장 위치는 PRD 10장 결정대로 콘텐츠(레시피·재료·메뉴)는 Supabase Storage, 프로필 그림은 `public/avatars/{id}.png`(`components/ui.tsx` Avatar만 고침). 레시피는 `recipes.image_url`, 메뉴는 `menu_kinds.image_url`에 넣고, 재료는 이미지 칸을 새로 추가해야 함 `[확인 필요]`
  - 3주차 제출물 준비 (12/20)

## 6. 자주 보는 파일
- 공통 부품 : `components/ui.tsx` (Screen·Header·BackHeader·BottomNav·Btn·Sheet·Progress 등)
- 색·글자 토큰 : `app/globals.css` (`--color-brand`, `bg-cta`, `bg-warm` …)
- 화면 : `app/home`, `app/random`, `app/season`, `app/records`, `app/profile`, `app/recipes/[id]`, `app/onboarding`
- 추천·거르기 : `utils/recommend.ts` (`randomPool`), `utils/homeData.ts`, `utils/score.ts`
- 결정 기록 : `docs/decisions.md`, 슬라이스 진행 : `docs/slices.md`
