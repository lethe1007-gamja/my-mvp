// 아이폰 "홈 화면에 추가" 아이콘 (180px PNG). 김이 있는 냄비 ㅂ
// 모서리는 아이폰이 알아서 둥글게 깎으므로 바탕은 네모로 꽉 채움
// components/Logo.tsx의 LogoMark와 같은 그림. 고치면 같이 고치기
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(90deg, #EB4336, #ED6B3B)" /* 12-19 블랙 → 그라데이션 */ }}>
        <svg width="180" height="180" viewBox="0 0 120 120">
          <g fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round">
            <path d="M38 40 V78 Q38 90 50 90 H70 Q82 90 82 78 V40" strokeWidth="12" />
            <path d="M24 62 H96" strokeWidth="12" />
            <path d="M54 22 q-4 5 0 10 M66 22 q-4 5 0 10" strokeWidth="5" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
