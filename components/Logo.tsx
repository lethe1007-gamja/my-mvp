// 밥해먹자 로고 : 심볼(주황 그라데이션 둥근 네모 + 흰 그림, 12-19) + 글자 로고
import { useId } from "react";
// 2026-12-16 심볼 바탕을 빨강에서 블랙으로 바꿈 (주색 블랙과 맞춤, docs/mood.md 7장)
// 시안 비교 : /drafts/logo

export type LogoVariant = "bowl" | "pot" | "talk";

// 2026-12-19 작성자 : 심볼 바탕을 블랙에서 프라이머리 그라데이션(#EB4336 → #ED6B3B, 왼쪽 → 오른쪽)으로 바꿈 (Figma node 2878:2 시안)
const MARK = "gradient"; // 심볼 바탕 기본. "gradient"면 버튼과 같은 그라데이션, 색 코드를 주면 그 단색 (이전 블랙 #161616, 그전 빨강 #F3382B)
const GRAD_FROM = "#EB4336";
const GRAD_TO = "#ED6B3B";
const WHITE = "#FFFFFF";
const INK = "#161616";

// 심볼 그림 (120 x 120 기준). steam=false면 김 두 줄을 뺌 (32px 미만용, mood.md 7-4)
function Art({ variant, steam = true, mark = MARK }: { variant: LogoVariant; steam?: boolean; mark?: string }) {
  if (variant === "bowl") {
    // A. 밥그릇 : 소복한 밥 + 그릇 + 굽
    return (
      <g fill={WHITE}>
        <path d="M33 56 A27 22 0 0 1 87 56 Z" />
        <path d="M26 62 H94 A34 31 0 0 1 26 62 Z" />
        <rect x="47" y="90" width="26" height="8" rx="4" />
      </g>
    );
  }
  if (variant === "pot") {
    // B. 냄비 ㅂ : "밥"의 ㅂ이 냄비 모양. 가운데 줄이 밖으로 나와 손잡이가 됨
    return (
      <g fill="none" stroke={WHITE} strokeLinecap="round" strokeLinejoin="round">
        <path d="M38 40 V78 Q38 90 50 90 H70 Q82 90 82 78 V40" strokeWidth="12" />
        <path d="M24 62 H96" strokeWidth="12" />
        {steam && <path d="M54 22 q-4 5 0 10 M66 22 q-4 5 0 10" strokeWidth="5" />}
      </g>
    );
  }
  // C. 말풍선 : "해먹자" 하고 건네는 말 + 숟가락·젓가락
  return (
    <g>
      <path
        fill={WHITE}
        d="M44 24 H76 A22 22 0 0 1 98 46 V62 A22 22 0 0 1 76 84 H50 L32 98 L36 82 A22 22 0 0 1 22 62 V46 A22 22 0 0 1 44 24 Z"
      />
      <ellipse cx="50" cy="46" rx="8" ry="10" fill={mark} />
      <rect x="47.5" y="52" width="5" height="22" rx="2.5" fill={mark} />
      <path d="M66 36 V74 M75 36 V74" stroke={mark} strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

// 심볼만 (앱 아이콘·파비콘용). 32px보다 작으면 김이 뭉개져서 자동으로 김을 뺀 모양을 씀
// 같은 그림이 app/icon.svg(파비콘)·app/apple-icon.tsx(홈 화면 아이콘)에도 있음. 고치면 같이 고치기
export function LogoMark({ variant = "pot", size = 64, mark = MARK }: { variant?: LogoVariant; size?: number; mark?: string }) {
  const id = useId();
  const grad = mark === "gradient";
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="밥해먹자 로고">
      {grad && (
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={GRAD_FROM} />
            <stop offset="1" stopColor={GRAD_TO} />
          </linearGradient>
        </defs>
      )}
      <rect width="120" height="120" rx="30" fill={grad ? `url(#${id})` : mark} />
      <Art variant={variant} steam={size >= 32} mark={grad ? GRAD_FROM : mark} />
    </svg>
  );
}

// 2026-12-19 글자 로고 "밥해먹자"를 Figma에서 만든 글자 모양(SVG)으로 바꿈 (작성자 요청)
// 원본 : Figma "오선우 개인" 파일 node 2870:3. 글자를 도형으로 바꾼 거라 폰트 파일은 안 씀
export const WORD_VB_W = 401;
export const WORD_VB_H = 94;
const WORD_H = 0.85; // size(예전 글자 크기) 대비 높이
export const WORD_PATH =
  "M85.3999 17H88.4999C94.5999 17 96.3999 21.7 96.3999 25.7C96.3999 29.8 94.4999 34.4 88.4999 34.4H85.3999V51.4H65.3999V9.90004C65.3999 3.40004 70.0999 4.52995e-05 75.3999 4.52995e-05C80.6999 4.52995e-05 85.3999 3.40004 85.3999 9.90004V17ZM55.4999 10.7V49.6H12.9999C3.2999 49.6 -9.72748e-05 45.6 -9.72748e-05 37.1V10.7C-9.72748e-05 4.80004 3.5999 1.80005 9.3999 1.80005C15.0999 1.80005 18.3999 4.90005 18.3999 10.7V11.5H37.2999V10.7C37.2999 4.80004 40.6999 1.80005 46.3999 1.80005C52.1999 1.80005 55.4999 4.90005 55.4999 10.7ZM37.1999 35.6V25H18.3999V33C18.3999 35.3 18.8999 35.6 21.1999 35.6H37.1999ZM76.0999 54.3C81.8999 54.3 85.9999 57.2 85.9999 63.7001V93.9H17.8999C6.8999 93.9 3.8999 90 3.8999 79.9V63.7001C3.8999 57.1 8.1999 54.3 13.9999 54.3C19.3999 54.3 23.2999 56.8 23.7999 62.3H66.0999C66.5999 56.7001 70.6999 54.3 76.0999 54.3ZM26.3999 80.9H65.9999V74.7001H23.8999V78.6001C23.8999 80.6001 24.3999 80.9 26.3999 80.9ZM184.7 4.52995e-05C190 4.52995e-05 193.4 3.40004 193.4 8.60005V93.9H175.9V52.9H170.9V93.9H153.4V8.60005C153.4 3.40004 156.9 4.52995e-05 162.2 4.52995e-05C167.5 4.52995e-05 170.9 3.40004 170.9 8.60005V36.3H175.9V8.60005C175.9 3.40004 179.4 4.52995e-05 184.7 4.52995e-05ZM134.8 10.7H143.6C148.5 10.7 151.1 14.3 151.1 18.5C151.1 22 149.2 25.2 145.8 26.1C146.6 28.4 147 30.9 147 33.8V67.7001C147 84.4 139.2 92.5 125.4 92.5C111.7 92.5 103.8 84.4 103.8 67.7001V33.8C103.8 30.9 104.2 28.4 105.1 26.1C101.7 25.1 99.7999 22 99.7999 18.5C99.7999 14.3 102.3 10.7 107.2 10.7H116V9.40004C116 3.90004 119.1 0.200043 125.4 0.200043C131.7 0.200043 134.8 3.90004 134.8 9.40004V10.7ZM129.6 71V31.2001C129.6 27.2 128.2 25.2 125.4 25.2C122.6 25.2 121.2 27.2 121.2 31.2001V71C121.2 75 122.6 77.1001 125.4 77.1001C128.2 77.1001 129.6 75 129.6 71ZM258.2 35.4V51.6H217.3C207.5 51.6 204 49.1 204 39.8V14.8C204 5.50005 207.5 2.90004 217.3 2.90004H245.4C254.6 2.90004 258.2 5.50005 258.2 15.4V19.8H271.9V9.90004C271.9 3.40004 276.6 4.52995e-05 281.9 4.52995e-05C287.2 4.52995e-05 291.9 3.40004 291.9 9.90004V53.9H271.9V35.4H258.2ZM222.6 19.3V35C222.6 36.4 223.2 37.1 224.8 37.1H239.8V19.3C239.8 18 239.3 17.3 237.9 17.3H224.5C223.1 17.3 222.6 18.1 222.6 19.3ZM215.8 58H277.7C290.2 58 292.5 61.4 292.5 73.4V93.9H272.3V76.2001C272.3 74.7001 271.5 73.8 269.9 73.8H215.8C210.2 73.8 207.1 70.6001 207.1 65.9C207.1 61.2 210.2 58 215.8 58ZM388.9 35H392.5C398.6 35 400.4 39.7 400.4 43.7C400.4 47.8 398.5 52.4 392.5 52.4H388.9V93.9H368.9V9.90004C368.9 3.40004 373.6 4.52995e-05 378.9 4.52995e-05C384.2 4.52995e-05 388.9 3.40004 388.9 9.90004V35ZM353.5 20.9H340.5V34.6C340.5 38.1 340.3 41.4 339.9 44.6C353.6 49.4 362.8 60.5 361.6 88.2001H342.5C343.9 74.7001 341.4 66.6 335.6 62.5C328.8 80 316.4 89 308.4 89C302.5 89 299.2 85.5 299.2 81C299.2 77.7001 300.6 75.5 303.6 73.5C315.1 65.9 321.3 53.6 321.3 31.9V20.9H308.2C302.2 20.9 299.7 16.5 299.7 12.4C299.7 8.40004 302.1 3.90004 308.2 3.90004H353.5C359.6 3.90004 361.8 8.40004 361.8 12.4C361.8 16.5 359.5 20.9 353.5 20.9Z";

// 글자 로고 : 밥해먹자 + BABMADE. center는 세로형(로그인)에서 가운데 맞춤
// ink : 글자 색 (사진 위 등 어두운 바탕에서는 흰색, 12-19 랜딩)
export function Wordmark({ size = 32, sub = true, center = false, ink = INK }: { size?: number; sub?: boolean; center?: boolean; ink?: string }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: center ? "center" : "flex-start", lineHeight: 1 }}>
      <svg
        width={size * WORD_H * (WORD_VB_W / WORD_VB_H)}
        height={size * WORD_H}
        viewBox={`0 0 ${WORD_VB_W} ${WORD_VB_H}`}
        role="img"
        aria-label="밥해먹자"
        style={{ display: "block" }}
      >
        <path d={WORD_PATH} fill={ink} />
      </svg>
      {sub && (
        <span style={{ marginTop: size * 0.22, fontSize: Math.max(10, size * 0.3), fontWeight: 700, letterSpacing: "0.24em", color: ink === INK ? "#8A8D91" : ink, opacity: ink === INK ? 1 : 0.75 }}>
          BABMADE
        </span>
      )}
    </span>
  );
}

// 세로형 : 심볼 위 + 글자 아래 (로그인·첫 화면, mood.md 7-4)
export function LogoStack({ size = 32, mark }: { size?: number; mark?: string }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: size * 0.5 }}>
      <LogoMark size={size * 2.25} mark={mark} />
      <Wordmark size={size} center />
    </span>
  );
}

// 가로형 : 심볼 + 글자
export function LogoLockup({ variant = "pot", size = 32 }: { variant?: LogoVariant; size?: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.4 }}>
      <LogoMark variant={variant} size={size * 1.6} />
      <Wordmark size={size} />
    </span>
  );
}
