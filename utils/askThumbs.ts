// 짝꿍이 고르는 중 카드 사진 묶음 크기 (12-19). 홈 카드(app/home/CandidateList.tsx AskThumbs)와 시안 페이지가 같이 씀
// 서버·브라우저 어디서나 부를 수 있게 "use client" 파일 밖에 둠
export const ASK_THUMB = 64; // 사진 한 칸 (둥근 정사각형)
export const askStep = (n: number) => (n >= 3 ? 20 : 25); // 뒤 사진이 오른쪽으로 밀리는 거리 (2개 25px · 3개 20px)

// 사진 묶음 폭 : 글자가 사진과 겹치지 않게 카드 오른쪽을 이만큼 비움
export function askThumbsWidth(n: number) {
  const k = Math.min(Math.max(n, 1), 3);
  return ASK_THUMB + askStep(k) * (k - 1);
}
