#!/bin/bash
# 클립보드에 복사한 식품안전나라 API 키를 .env.local에 FOODSAFETY_API_KEY로 넣음 (2026-12-19)
# 쓰는 법 : 키를 복사한 뒤 my-mvp 폴더에서  bash scripts/set-foodsafety-key.sh
# 키는 화면에 보여 주지 않음. 이미 있으면 새 키로 바꿈. 클립보드가 키처럼 보이지 않으면 넣지 않음
cd "$(dirname "$0")/.." || exit 1

key="$(pbpaste | tr -d '[:space:]')"
raw="$(pbpaste)"

if [ -z "$key" ]; then
  echo "클립보드가 비어 있어요. 키를 다시 복사해 주세요"; exit 1
fi
# 키는 영문·숫자만, 공백 없음, 100자 이하로 봄. 명령 글자를 복사한 경우를 막음
if [ "$raw" != "$key" ] && echo "$raw" | grep -q ' '; then
  echo "클립보드에 키가 아닌 글(띄어쓰기 있음)이 들어 있어요. 키만 다시 복사해 주세요"; exit 1
fi
if ! [[ "$key" =~ ^[A-Za-z0-9]+$ ]] || [ ${#key} -gt 100 ]; then
  echo "클립보드 내용이 키처럼 보이지 않아요 (영문·숫자만, 100자 이하). 키만 다시 복사해 주세요"; exit 1
fi

touch .env.local
grep -v '^FOODSAFETY_API_KEY=' .env.local > .env.local.tmp && mv .env.local.tmp .env.local
printf 'FOODSAFETY_API_KEY=%s\n' "$key" >> .env.local
echo "넣었어요 (키 ${#key}자). 이제 Claude에게 알려 주세요"
