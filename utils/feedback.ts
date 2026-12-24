// 사용 후기 (2026-12-25) : 프로필 사용 후기 카드 [후기 쓰기] → 시트에서 쓰기 → /api/feedback → 메일
export const FEEDBACK_MAX = 1000;

const TO = "bobmadeplus@gmail.com";
// 우리 도메인이 없어서 Resend 시험용 주소로 보냄. 이 주소는 Resend에 가입한 이메일로만 보낼 수 있음 → Resend는 꼭 TO 계정으로 가입
const FROM = "밥해먹자 <onboarding@resend.dev>";

// 앞뒤 빈칸을 뺀 후기. 비었거나 너무 길면 null
export function cleanFeedback(v: unknown) {
  const text = typeof v === "string" ? v.trim() : "";
  return text && text.length <= FEEDBACK_MAX ? text : null;
}

// 서버에서만 부름. 쓴 내용만 보내고 이름·이메일은 넣지 않음. 보냈으면 true
export async function mailFeedback(text: string, key: string | undefined) {
  if (!key) {
    console.error("후기 메일 : RESEND_API_KEY 없음");
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], subject: "[밥해먹자] 사용 후기가 왔어요", text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("후기 메일 : 보내지 못함", res.status); // 후기 내용은 기록에 남기지 않음
    return res.ok;
  } catch {
    console.error("후기 메일 : 연결하지 못함");
    return false;
  }
}
