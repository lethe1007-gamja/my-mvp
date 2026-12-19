// 링크 미리보기 그림 (12-19, 랜딩) : 카톡·메신저에 주소를 붙이면 뜨는 1200 × 630 그림
// 바탕 gray-100 + 로고 심볼(그라데이션 둥근 네모 + 흰 냄비 ㅂ) + 글자 로고(도형이라 한글 폰트가 필요 없음) + BABMADE
// 같은 그림이 components/Logo.tsx(LogoMark·Wordmark)·app/apple-icon.tsx에도 있음. 고치면 같이 고치기
import { ImageResponse } from "next/og";
import { WORD_PATH, WORD_VB_H, WORD_VB_W } from "@/components/Logo";

export const alt = "밥해먹자 · 내 입맛에 맞춘 저녁 메뉴 추천";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const wordH = 120;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 56, background: "#F1F3F4" }}>
        <div style={{ width: 220, height: 220, borderRadius: 55, display: "flex", background: "linear-gradient(90deg, #EB4336, #ED6B3B)" }}>
          <svg width="220" height="220" viewBox="0 0 120 120">
            <g fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round">
              <path d="M38 40 V78 Q38 90 50 90 H70 Q82 90 82 78 V40" strokeWidth="12" />
              <path d="M24 62 H96" strokeWidth="12" />
              <path d="M54 22 q-4 5 0 10 M66 22 q-4 5 0 10" strokeWidth="5" />
            </g>
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <svg width={(wordH * WORD_VB_W) / WORD_VB_H} height={wordH} viewBox={`0 0 ${WORD_VB_W} ${WORD_VB_H}`}>
            <path d={WORD_PATH} fill="#161616" />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: "0.24em", color: "#8A8D91" }}>BABMADE</div>
        </div>
      </div>
    ),
    size,
  );
}
