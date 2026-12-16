// 로그인한 사람 id·이메일 (S1). getUser는 매번 Supabase에 물어봐서 느림 → getClaims로 로그인 토큰을 서버에서 바로 확인
// (비대칭 키를 쓰는 프로젝트는 네트워크 없이, 아니면 알아서 getUser처럼 확인함)
import type { SupabaseClient } from "@supabase/supabase-js";

// isAnon : "비회원으로 시작하기"로 만든 이 기기 전용 익명 계정 (2026-12-16, utils/startGuest.ts)
export type CurrentUser = { id: string; email: string | null; isAnon: boolean };

export async function currentUser(supabase: SupabaseClient): Promise<CurrentUser | null> {
  const { data } = await supabase.auth.getClaims();
  const c = data?.claims;
  if (!c?.sub) return null;
  return { id: c.sub, email: typeof c.email === "string" && c.email ? c.email : null, isAnon: c.is_anonymous === true };
}
