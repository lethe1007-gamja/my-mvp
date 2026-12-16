#!/bin/bash
# 옵시디언 원본(my-mvp) → 내 컴퓨터 실행용 복사본으로 맞추고 개발 서버를 켜요.
# 사용법 : bash scripts/dev-local.sh   (끄기 : Ctrl+C)
# - 원본은 옵시디언(Google Drive) 폴더. 고치는 건 항상 원본에서 해요.
# - 복사본(기본 ~/Desktop/my-mvp-run.nosync)은 실행용이에요. .nosync라서 iCloud에 안 올라가요.
# - 켜 둔 동안 1초마다 원본 변경을 복사본으로 맞춰서 화면에 바로 반영돼요.
set -e
SRC="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${MVP_RUN_DIR:-$HOME/Desktop/my-mvp-run.nosync}"
PORT="${PORT:-3000}"
EXCL=(--exclude node_modules --exclude .next --exclude .git --exclude .DS_Store --exclude '*.tsbuildinfo')

mkdir -p "$DEST"
echo "원본 : $SRC"
echo "복사본 : $DEST"
rsync -a --delete "${EXCL[@]}" "$SRC/" "$DEST/"

# package-lock.json이 바뀌었을 때만 설치해요.
cd "$DEST"
HASH="$(shasum package-lock.json | cut -d' ' -f1)"
if [ ! -d node_modules ] || [ "$(cat .lock-hash 2>/dev/null)" != "$HASH" ]; then
  echo "부품 설치 중 (처음 한 번, 15초쯤)..."
  npm ci --no-audit --no-fund
  echo "$HASH" > .lock-hash
fi

# 원본 → 복사본 자동 맞추기 (서버를 끄면 같이 꺼져요)
( while true; do sleep 1; rsync -a --delete "${EXCL[@]}" --exclude .lock-hash "$SRC/" "$DEST/" 2>/dev/null || true; done ) &
SYNC_PID=$!
trap 'kill $SYNC_PID 2>/dev/null' EXIT

# 회사 PC처럼 보안 프로그램이 인증서를 끼워 넣는 곳에서도 서버가 Supabase에 접속되게, 맥에 등록된 인증서를 같이 믿게 함 (집 PC에서도 문제없음)
export NODE_OPTIONS="--use-system-ca ${NODE_OPTIONS:-}"
echo "브라우저에서 http://localhost:$PORT 를 열어 주세요."
npx next dev -p "$PORT" -H 0.0.0.0
