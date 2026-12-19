// 랜딩 페이지 (/landing) : 처음 보는 사람에게 서비스를 소개하는 한 장 (12-19 작성자 요청)
// - 서비스 주소(/)와 나눔 (12-19 작성자) : 로그인해도 언제든 다시 볼 수 있게, 로그인 확인 없이 늘 이 화면
// - 로그인 없이 보이고, 이메일 같은 개인정보를 받는 칸은 없음. [시작하기]는 로그인 화면(구글·카카오·비회원으로 시작하기)으로
// - 화면 내용은 app/_landing/ (Landing·Mockups·Phone·landing.css)
import type { Metadata } from "next";
import Landing from "../_landing/Landing";
import "../_landing/landing.css";

const TITLE = "밥해먹자 · 내 입맛에 맞춘 저녁 메뉴 추천";
const DESC = "퇴근길 \"오늘 뭐 먹지?\" 복잡한 고민은 밥해먹자가 대신해요. 입맛, 못 먹는 재료, 걸리는 시간까지 따져서 저녁 메뉴를 골라 드려요.";

// 링크를 공유할 때 보이는 제목·설명. 미리보기 그림은 app/opengraph-image.tsx
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  openGraph: { type: "website", siteName: "밥해먹자", locale: "ko_KR", url: "/landing", title: TITLE, description: DESC },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
};

export default function Page() {
  return <Landing />;
}
