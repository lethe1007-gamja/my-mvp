import type { Metadata } from "next";
import { preconnect } from "react-dom";
import "./globals.css";

export const metadata: Metadata = {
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
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <link rel="stylesheet" href={PRETENDARD} precedence="default" />
        {children}
      </body>
    </html>
  );
}
