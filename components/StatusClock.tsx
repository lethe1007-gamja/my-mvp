"use client";
// PC 폰 틀 상태 표시줄의 시계 : 지금 시각 (12-19 작성자 요청)
// - 서버는 보는 사람의 시간대를 몰라서 브라우저에서만 채움 (처음 그릴 때는 빈칸 → 바로 시각)
// - 1분마다 한 번만 바뀜. 아이폰처럼 12시간제, 오전·오후 글자 없이 (예 : 9:41)
import { useSyncExternalStore } from "react";

function nowText() {
  const d = new Date();
  const h = d.getHours() % 12 || 12;
  return `${h}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// 다음 분이 바뀌는 순간에 맞춰 알려 줌
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    onChange();
    timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
  };
  timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
  return () => clearTimeout(timer);
}

export default function StatusClock() {
  const text = useSyncExternalStore(subscribe, nowText, () => "");
  return <span className="app-frame-time">{text}</span>;
}
