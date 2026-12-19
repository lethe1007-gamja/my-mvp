// 첫 화면 (/) : 처음 들어오는 사람을 위한 랜딩 (12-19 작성자 요청)
// 이미 로그인했거나 "비회원으로 시작하기"로 쓰던 사람은 예전처럼 바로 홈으로 보냄
// 로그인 없이 보이고, 이메일 같은 개인정보를 받는 칸은 없음. [시작하기]는 로그인 화면(구글·카카오·비회원으로 시작하기)으로
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { currentUser } from "@/utils/supabase/user";
import Landing from "./_landing/Landing";
import "./_landing/landing.css";

const TITLE = "밥해먹자 · 내 입맛에 맞춘 저녁 메뉴 추천";
const DESC = "퇴근길 \"오늘 뭐 먹지?\" 복잡한 고민은 밥해먹자가 대신해요. 입맛, 못 먹는 재료, 걸리는 시간까지 따져서 저녁 메뉴를 골라 드려요.";

// 링크를 공유할 때 보이는 제목·설명. 미리보기 그림은 app/opengraph-image.tsx
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  openGraph: { type: "website", siteName: "밥해먹자", locale: "ko_KR", url: "/", title: TITLE, description: DESC },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
};

// 화면 틀은 미리 만들어 둔 랜딩(검색·링크 미리보기에도 바로 보임). 로그인 확인은 요청 때 따로 해서, 로그인한 사람은 홈으로 보냄
// ?landing=1 : 로그인한 사람도 랜딩을 볼 수 있게 (확인·공유용)
export default function Page({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<Landing />}>
      <Gate searchParams={searchParams} />
    </Suspense>
  );
}

async function Gate({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  await connection(); // 로그인 확인은 요청 때만 (다른 화면과 같은 방식)
  const { landing } = await searchParams;
  const supabase = await createClient();
  if (!landing && (await currentUser(supabase))) redirect("/home");
  return <Landing />;
}
