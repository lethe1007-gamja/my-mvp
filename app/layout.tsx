import type { Metadata } from "next";
import { Suspense } from "react";
import { preconnect } from "react-dom";
import "./globals.css";
import "./themes.css"; // 다크모드 (html data-theme 있을 때만, 12-20. 고른 시안 A 뉴트럴 블랙)
import Analytics from "@/components/Analytics";
import AppFrame from "@/components/AppFrame";
import Script from "next/script";
import { THEME_SCRIPT } from "@/utils/theme";

export const metadata: Metadata = {
  // 링크 미리보기 그림 주소를 전체 주소로 만들 때 쓰는 사이트 주소 (12-19 랜딩). Vercel 배포 주소, 없으면 내 컴퓨터
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  // 탭 제목 : 첫 화면은 "밥해먹자", 다른 화면은 "화면 이름 · 밥해먹자"
  title: { default: "밥해먹자", template: "%s · 밥해먹자" },
  description: "오늘 저녁은 간단하게, 주말엔 넉넉하게",
  applicationName: "밥해먹자",
};

// 글꼴 : Pretendard 한 가지 (docs/design.md 5장 4번). 쓰는 글자만 나눠 받는 CDN 판
const PRETENDARD = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  // 글꼴 CDN에 미리 연결 (12-18 속도) : 글꼴 파일을 받기 전 연결 준비 시간을 줄임. 글꼴은 CORS로 받아서 crossOrigin
  preconnect("https://cdn.jsdelivr.net", { crossOrigin: "anonymous" });
  return (
    // suppressHydrationWarning : 아래 테마 스크립트가 그려지기 전에 html에 data-theme을 붙여서 (12-20 다크모드)
    <html lang="ko" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* 화면 테마 (시스템 기본·라이트·다크) : 그리기 전에 붙여서 깜빡임 없음 (utils/theme.ts). 맨 처음(beforeInteractive) 한 번만 실행 */}
        <Script id="theme" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <link rel="stylesheet" href={PRETENDARD} precedence="default" />
        {/* PC에서는 서비스 화면을 폰 틀 안에 (랜딩은 제외, components/AppFrame.tsx) */}
        <AppFrame>{children}</AppFrame>
        {/* 방문 측정 (GA4) : 실제 사이트에서만 보냄. 주소를 읽는 부품이라 Suspense로 감쌈 */}
        <Suspense>
          <Analytics live={process.env.VERCEL_ENV === "production"} />
        </Suspense>
      </body>
    </html>
  );
}
