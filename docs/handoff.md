# 인수인계 (다른 AI 도구로 이어서 작업할 때)

2026-12-21 기준. 다른 AI 도구(GPT 등)나 **다른 계정·다른 PC의 Claude**로 이어서 작업할 때 읽는 문서예요.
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
- Node : nvm의 v24.21 (`~/.nvm/versions/node/v24.21.0/bin`). 집 PC는 v26.14 (`~/.nvm/versions/node/v26.14.0/bin`)로도 잘 돌아감
- 비밀 값은 `.env.local`에만 (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `KMA_SERVICE_KEY`). **절대 커밋하지 않음**
  - 공개 키라서 DB는 **읽기만** 됨. DB를 바꾸는 SQL은 Supabase 대시보드 → SQL Editor에서 실행 (작성자가 직접 하거나, 작성자가 브라우저에 열어 주면 그 창에서)
  - 정식 DB 변경은 `supabase/migrations/`, 데이터는 `supabase/seed/`, 시험용 SQL은 `scripts/test-sql/`(GitHub에 안 올림)

## 2-1. 다른 계정·다른 PC에서 이어갈 때 (12-18)
같은 Drive 폴더를 열면 **코드·문서·`.env.local`·작업 로그는 그대로** 보여요. 아래는 계정(컴퓨터 사용자)마다 따로라서 새로 맞춰야 해요.
- **Claude 대화 기록·메모리** : 계정마다 `~/.claude`에 따로 있어서 안 따라옴. 대신 이 문서와 `Obsidian Vault/90_Claude/Logs/`의 최신 로그(지금은 `2026-12-21 HuddlingClub 다크 마무리.md`, 그 전 `2026-12-20 HuddlingClub 3주차 제출.md`)를 먼저 읽기
- **apple-design 스킬** : 12-18 회사 PC 계정에만 설치함. 새 계정에서도 쓰려면 아래를 한 번 실행 (MIT, 글로 된 디자인 안내서)
  `mkdir -p ~/.claude/skills/apple-design && gh api repos/emilkowalski/skills/contents/skills/apple-design/SKILL.md --jq '.content' | base64 -d > ~/.claude/skills/apple-design/SKILL.md`
- **오대리 스킬** : `50_오대리/.claude/skills/` 아래 네 폴더를 `~/.claude/skills/`에 다시 심링크 (볼트 `CLAUDE.md` 참고)
- **GitHub 로그인** : `gh auth status`로 확인, 안 돼 있으면 `gh auth login` (푸시·배포 확인에 필요). 커밋 작성자는 `lethe1007-gamja`
- **Node** : nvm v24.21이 없으면 설치 (`nvm install 24.21.0`). 실행 경로를 `~/.nvm/versions/node/v24.21.0/bin`으로 맞춤
- **실행용 복사본** : `~/Desktop/my-mvp-run.nosync`는 계정마다 새로 생김. `bash scripts/dev-local.sh`를 처음 켜면 자동으로 복사하고 부품을 설치함(처음 한 번 15초쯤)
- **브라우저 로그인** : 앱 테스트용 비회원 계정·Supabase 대시보드 로그인은 브라우저마다 따로. Supabase SQL은 작성자가 대시보드를 열어 줘야 실행 가능
- **주의** : 브라우저 창의 테스트용 비회원 계정으로 [바로 정하기]를 누르면 실제로 DB에 저장됨. 확인할 땐 저장되지 않는 버튼(시트 열기 등)으로 보거나, 저장했으면 바로 되돌리기
- **Drive 동기화** : 두 계정에서 같은 파일을 동시에 고치면 `파일 (1).md` 같은 충돌 사본이 생김. 시작 전에 `find . -name "* (1).*" -not -path "./node_modules/*"`로 확인하고, `git status`·`git log -1`이 마지막 커밋(아래 5장)과 같은지 봄

## 3. 작성자와 일하는 규칙 (꼭 지킬 것)
- 답은 **한글**, 코딩을 처음 하는 사람도 이해할 쉬운 말로. 파일을 바꾸거나 명령을 실행하기 전에 무엇을 할지 먼저 말함
- 근거 없는 내용은 **`[가정]`** 표시. 모르면 먼저 질문
- 라벨 뒤 콜론은 앞뒤 한 칸 (`사용 : 버튼`). 시간·비율·URL·코드는 예외
- 화면을 만들거나 고치기 전에 `docs/design.md`를 읽음. 결정이 바뀌면 design.md·PRD에 날짜(12-17 같은 꼴)와 함께 적음
- **커밋·푸시하면 같은 턴에 작업 로그도 남김** : `Obsidian Vault/90_Claude/Logs/YYYY-MM-DD 주제.md` (한 일 / 결정 / 남은 일 / 관련 파일). 같은 날 같은 주제는 이어서 씀
- 와이어프레임(`app/wireframe*`)은 건드리지 않음

## 4. 커밋에서 빼야 하는 로컬 전용 변경
- `scripts/test-sql/`, `docs/3주차-캡처/` : 커밋 안 함
- 예전에 작성자 PC에만 있던 "아이폰 17 틀(402×874)"은 12-17에 지움. 이제 커밋에서 따로 뺄 화면 코드는 없음

## 5. 지금 상태 (12-21 저녁, 집 PC에서 마감 → 회사 PC에서 이어감)
- **12-25 상태 (홍보 전 레시피 손보기)** : 시작할 때 **먼저 `git pull`**
  - 배포함 : "30분" 문구 뺌, 레시피 화면 새 틀(양념장 묶음 · 불 세기·시간 · 넘어갈 신호 · 알아 두면 좋아요), 새 그림 6장 파일
  - DB에 넣음 : 재료 6개의 빠진 알레르기 9건 (`supabase/seed/allergens_fix_12_25.sql`)
  - **DB에 넣음 (12-25)** : 새 레시피 25개 · 새 그림 연결 · 메뉴 구성. `supabase/seed/today_25_apply.sql`, 되돌리기 `today_25_restore.sql` (되돌리기는 실행해 본 적 없음). 두 파일 모두 기본이 연습 실행(`v_practice := true`)
  - 이제 레시피 글은 DB가 원본. `utils/recipeDrafts.ts`는 미리보기용 초안이고, `today_25_apply.sql`을 다시 실행하면 그 뒤에 DB에서 고친 내용이 덮어써짐
  - 남은 일 : 간·시간은 추정이라 만들어 보기 · 주말 밀프렙은 20개로 다시 짬(`docs/decisions.md` "주말 밀프렙 메뉴 20개"), 12-25 DB 반영 끝(`supabase/seed/weekend_20_apply.sql`, 되돌리기 `weekend_20_restore.sql`) · "안 먹는 재료" 거르기 12-25 DB 반영 끝(`supabase/seed/avoid_groups_apply.sql`) · 가공식품 알레르기 정보 12-25 DB 반영 끝(`supabase/seed/allergens_processed_apply.sql`) · 소고기·해산물 묶음 12-25 DB 반영 끝(`supabase/seed/avoid_groups_more_apply.sql`) · 제철로 옮긴 7개 새 틀 12-25 DB 반영 끝(`supabase/seed/seasonal_7_moved_apply.sql`) · 제철은 12-25 DB에 83개 반영 + 4개 숨김(`supabase/seed/seasonal_83_apply.sql`, 다시 실행하면 그 뒤에 고친 내용이 덮어써짐). 새 그림 16장과 기본 프로필 그림도 12-25 바꿈. 그림과 재료가 다른 6개는 그림에 맞춰 12-25 DB에 반영함(`supabase/seed/seasonal_6_picture_apply.sql`, 83개 SQL을 다시 돌렸으면 이것도 다시 실행) (`docs/decisions.md` "제철 레시피 87개")
- 이전 푸시 커밋 `76d0889` (12-21, Vercel 배포 성공)
- 12-20~21에 바꾼 것 (모두 푸시·배포됨, 자세한 건 작업 로그)
  - **다크모드** : 프로필 "화면 테마"(시스템 기본·라이트·다크, 기기마다 localStorage). 색은 `app/themes.css`(뉴트럴 블랙, `html[data-theme="dark-a"]`), 첫 칠 전에 `utils/theme.ts` 스크립트가 테마를 붙임. 랜딩은 늘 라이트. 다크 선택됨·세컨더리 면은 옅은 회색 `#d1d1d6`
  - 로그인 음식 그림은 라이트·다크 모두 배경 없는 그림 한 벌 (`public/login/dish-1~5.webp`)
  - 추천 태그(오늘 저녁·주말) 11px, 태그 글자 세로 가운데(`.tag-pill`, iOS 18.2+), 랜덤 카드 모서리 32px, 앱 화면 튕김 막기(바텀 메뉴 고정)
  - 랜딩 : 휴대폰 로고는 문장 위, 첫 화면 [시작하기]는 흰 라인, 맨 아래 흰 바탕 + 메뉴 사진 띠(`app/_landing/MenuMarquee.tsx`, 점선 칸에 한 칸씩)
- 남은 확인 : 아이폰에서 기록 화면 바텀 메뉴·태그 가운데·시트 끌기, 로그인 상태로 다크 기록 화면·짝꿍 사진, 주황 버튼 흰 글자 대비(약 3.4 : 1) 결정
- 아래는 12-18 기록

## 5-0. 12-18 상태 (회사 PC에서 마감 → 집 PC에서 이어감)
- 기능은 거의 다 들어감 (`docs/slices.md` 슬라이스 대부분 [x]). 남은 큰 일 : 둘이 실제로 써 보고 흐름 고치기, 디자인 다듬기
- 12-18 저녁에 바꾼 것 (모두 푸시됨, 자세한 값은 `docs/design.md`)
  - 홈 : 후보 카드 누르기 = 담기, 레시피는 책 아이콘 "레시피 보기" 링크. 오늘 저녁·주말 밀프렙 **정한 메뉴는 검은 카드**(안에서 레시피·빼기·바꾸기·보관한 번 수), 주말은 정한 뒤에도 후보 목록 늘 보임. 오늘 저녁 탭에는 주말 띠 대신 만들어 둔 뒤 "보관 중인 주말 메뉴" 카드만
  - 장보기는 바텀시트(`components/ShoppingSheet.tsx`). 모든 시트 머리 `SheetHeader`(제목·서브·X, 끌어서 닫기 없음)
  - 물어본 메뉴 카드·교체/바꾸기 시트 정리, 하단 버튼 [바로 정하기 | N개 짝꿍에게 물어보기] 폭은 글자 길이대로
  - 랜덤 메뉴 : ±2장 미리 그리기·사진 미리 받기·흰 바탕(회색→사진 깜빡임 없앰), 끄는 동안 손 따라옴 + 놓으면 살짝 튕김
  - 제철 식재료 : 분류 머리 17px + 재료마다 흰 카드, 재료 레시피 화면 정리. 레시피 화면·재료 화면 머리말 제목 글자 뺌
  - 레시피 화면 개발 서버 오류 `Date.now() while prerendering` → 로그인 분기 앞 `await connection()` (로그인 상태로 다시 확인 필요)
- 12-18에 바꾼 것 (모두 푸시·배포됨)
  - 로그인 화면 : 로고 심볼 대신 음식 그림 5장 반복(`components/LoginDishes.tsx`, `public/login/dish-1~5.webp`, 그림 원본 Figma "my mvp - design" node `2868:111`). 한 장 3초, 다음 그림이 1초 겹치며 아래에서 16px 올라옴. 글자 로고 "밥해먹자 / BABMADE" 34px가 맨 위 타이틀, 그림은 타이틀과 문구 사이 가운데(보이는 음식 기준 위아래 28px), 위쪽 묶음은 화면 위와 버튼 사이 세로 가운데(버튼과 최소 24px)
  - 버튼 로딩 : 여러 버튼 중 하나를 누르면 **누른 버튼만** 빛줄기 로딩, 나머지는 회색으로 바꾸지 않고 누르기만 막음 (초대·가입 카드·로그인·초대 받기·물어보기·공유·답하기·평가·홈 후보·레시피). 흰 버튼 빛줄기는 옅은 회색
  - apple-design 적용 (`components/ui.tsx`, `app/globals.css`) : 바텀시트가 아래에서 올라오고 같은 길로 내려감, 맨 위 손잡이, 끌어내려 닫기(빠르기로 멈출 자리 계산, 위로는 고무줄). 토스트는 아래에서 올라옴. 버튼 두 번 탭 확대 대기 없앰. 투명도 줄이기면 하단 탭 불투명, 동작 줄이기면 시트·토스트·로그인 그림이 흐려지기만
  - 확인 못 한 것 : 실제 휴대폰에서 시트 끌기 손맛, 동작·투명도 줄이기 설정 화면, 로그인 상태의 초대·물어보기 버튼 로딩
- 12-17에 바꾼 것 (모두 푸시·배포됨)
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
  - 썸네일 (12-17 넣음, DB 연결 끝남) : 제품 228장 600px WebP `public/thumbs/{칸 이름}.webp`(회색 바탕·Multiply 뺀 흰 바탕 그림), 프로필 `public/avatars/{id}.webp`. 재료는 `utils/thumbs.ts`, 레시피·메뉴는 `supabase/seed/thumbs_image_url.sql`로 DB에 넣음(대시보드 실행 완료). 그림을 고치면 Figma에서 다시 내보내 같은 이름으로 덮어씀 (방법 : 칸을 임시 10열 판에 복제 → png 2배 내보내기 → 600px로 잘라 WebP 품질 72). 다시 내보낸 뒤엔 `node scripts/thumbs-small.mjs public/thumbs public/thumbs/sm`으로 작은 썸네일(320px)도 같이 만듦 — 120px 이하 칸(Thumb·홈 주말 칸·온보딩 메뉴)은 `utils/thumbs.ts` smallImg로 sm을 씀 (12-18 속도)
  - 그림을 안 고른 실제 계정으로 기본 프로필 그림 확인
  - 휴대폰에서 바텀시트 끌기 느낌 확인 (너무 쉽게 닫히거나 무거우면 `components/ui.tsx` Sheet의 `project` 감속값 0.99·닫는 기준 "창 높이 절반" 조절)
  - 낮은 화면에서 로그인 화면 다시 보기
  - 3주차 제출물 준비 (12/20)

## 6. 자주 보는 파일
- 공통 부품 : `components/ui.tsx` (Screen·Header·BackHeader·BottomNav·Btn·Sheet·Progress 등)
- 색·글자 토큰 : `app/globals.css` (`--color-brand`, `bg-cta`, `bg-warm` …)
- 화면 : `app/home`, `app/random`, `app/season`, `app/records`, `app/profile`, `app/recipes/[id]`, `app/onboarding`
- 추천·거르기 : `utils/recommend.ts` (`randomPool`), `utils/homeData.ts`, `utils/score.ts`
- 결정 기록 : `docs/decisions.md`, 슬라이스 진행 : `docs/slices.md`
