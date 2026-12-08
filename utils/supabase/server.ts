// 서버(페이지를 만들 때)에서 Supabase를 쓸 때 부르는 연결 도구
// 로그인 정보는 쿠키로 주고받음. 로그인 유지(proxy.ts)는 로그인 기능을 만들 때 붙임
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // 서버 컴포넌트에서는 쿠키를 못 씀. 로그인 유지는 proxy.ts가 맡음
          }
        },
      },
    },
  );
}
