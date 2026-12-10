// S1 : 구글 로그인 후 돌아오는 주소. 로그인 처리 → 처음이면 우리 집을 만들고 온보딩, 아니면 홈
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // 돌아갈 주소 : 브라우저가 연 주소(host) 기준 (내 PC 서버는 request.url이 0.0.0.0으로 잡혀서)
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  const origin = host ? `${proto}://${host}` : new URL(request.url).origin;
  const code = searchParams.get("code");
  if (!code) return NextResponse.redirect(origin + "/login?error=1");

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(origin + "/login?error=1");

  // 처음 로그인이면 true (우리 집 + 자리 2개 생성)
  const { data: created, error: hhError } = await supabase.rpc("ensure_household");
  if (hhError) return NextResponse.redirect(origin + "/login?error=1");

  return NextResponse.redirect(origin + (created ? "/onboarding/likes" : "/home"));
}
