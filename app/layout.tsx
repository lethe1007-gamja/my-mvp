import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // 탭 제목 : 첫 화면은 "밥해먹자", 다른 화면은 "화면 이름 · 밥해먹자"
  title: { default: "밥해먹자", template: "%s · 밥해먹자" },
  description: "오늘 저녁은 간단하게, 주말엔 넉넉하게",
  applicationName: "밥해먹자",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
