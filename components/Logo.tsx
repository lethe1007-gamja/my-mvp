// 밥해먹자 로고 : 심볼(검정 둥근 네모 + 흰 그림) + 글자 로고
// 2026-12-16 심볼 바탕을 빨강에서 블랙으로 바꿈 (주색 블랙과 맞춤, docs/mood.md 7장)
// 시안 비교 : /drafts/logo

export type LogoVariant = "bowl" | "pot" | "talk";

const MARK = "#161616"; // 심볼 바탕 기본 (이전 빨강 #F3382B)
export const MARK_ORANGE = "#D9480F"; // 로그인 화면 심볼 바탕 : 번트 오렌지 (2026-12-16 작성자 결정, 다른 화면·아이콘은 블랙 그대로)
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
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="밥해먹자 로고">
      <rect width="120" height="120" rx="30" fill={mark} />
      <Art variant={variant} steam={size >= 32} mark={mark} />
    </svg>
  );
}

// 글자 로고 : 밥해먹자 + BABMADE. center는 세로형(로그인)에서 가운데 맞춤
export function Wordmark({ size = 32, sub = true, center = false }: { size?: number; sub?: boolean; center?: boolean }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: center ? "center" : "flex-start", lineHeight: 1 }}>
      <span style={{ fontSize: size, fontWeight: 800, letterSpacing: "-0.03em", color: INK }}>밥해먹자</span>
      {sub && (
        <span style={{ marginTop: size * 0.22, fontSize: Math.max(10, size * 0.3), fontWeight: 700, letterSpacing: "0.24em", color: "#8A8D91" }}>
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
