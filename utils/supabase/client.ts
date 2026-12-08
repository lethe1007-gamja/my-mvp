// 브라우저(화면)에서 Supabase를 쓸 때 부르는 연결 도구
// 값은 .env.local(내 컴퓨터)·Vercel 환경 변수(배포)에서 읽음. 공개해도 되는 publishable 키만 씀
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
