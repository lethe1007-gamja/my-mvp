// 한국 시간 기준 날짜 (하루 = 새벽 4시 시작, B1). DB 함수 kst_today·kst_week_start와 같은 값을 서버에서 바로 계산
// DB에 물어보면 왕복이 한 번 늘어서 화면이 느려져서 여기서 계산함 (2026-12-14)

// "2026-12-14" 형식. 한국 시간(UTC+9)에서 4시간을 빼면 UTC+5
export function kstToday(): string {
  return new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// 그 날짜가 속한 주의 월요일
export function mondayOf(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function kstWeekStart(): string {
  return mondayOf(kstToday());
}
