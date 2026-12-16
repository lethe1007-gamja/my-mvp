// 로그인 상태 유지 : 요청마다 Supabase 로그인 쿠키를 새로 고침 (S1)
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  // 로그인 토큰이 만료됐으면 여기서 새로 받음 (getClaims : getUser보다 빠름)
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // 이미지·정적 파일·와이어프레임·앱 아이콘(icon, apple-icon)은 건너뜀
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|wireframe|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
