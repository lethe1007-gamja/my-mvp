// 화면을 넘어가서 띄우는 토스트 (예 : 평가를 마치고 홈으로 가면 "평가를 남겼어요")
// 보내는 쪽이 setFlash로 적어 두면, 홈의 FlashToast가 한 번 읽고 지움 (decisions B8)
const KEY = "flash-toast";

export function setFlash(text: string) {
  try {
    sessionStorage.setItem(KEY, text);
  } catch {}
}

export function takeFlash(): string | null {
  try {
    const t = sessionStorage.getItem(KEY);
    if (t) sessionStorage.removeItem(KEY);
    return t;
  } catch {
    return null;
  }
}
