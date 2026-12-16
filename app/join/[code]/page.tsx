// S7 : 초대 링크로 들어온 화면 (와이어프레임 login(joiner) · joinConfirm)
// 로그인 전 → [비회원으로 들어가기](2026-12-16) 또는 [Google로 시작하기] 후 이 화면으로 돌아옴 / 로그인 상태 → "OO님의 우리 집에 들어갈까요?"
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Box, Header, LinkBtn, Screen } from "@/components/ui";
import LoginButton from "@/app/login/LoginButton";
import JoinActions from "./JoinActions";
import JoinAsGuest from "./JoinAsGuest";
import LoadingList from "@/components/Loading";

export default function Page({ params }: PageProps<"/join/[code]">) {
  return (
    <Screen>
      <Header title="우리 집 초대" />
      <Suspense fallback={<LoadingList className="p-6" />}>{params.then(({ code }) => <Join code={decodeURIComponent(code).toUpperCase()} />)}</Suspense>
    </Screen>
  );
}

const PROBLEM: Record<string, string> = {
  wrong: "코드를 다시 확인해 주세요",
  expired: "기간이 지난 코드예요 · 상대에게 새 코드를 받아 주세요",
  full: "이 우리 집은 이미 2명이에요",
  has_partner: "지금 우리 집에 상대가 있어서 옮길 수 없어요 · 상대와 먼저 정리해 주세요",
};

async function Join({ code }: { code: string }) {
  await connection();
  const supabase = await createClient();
  const [{ data: peek }, { data: { user } }] = await Promise.all([supabase.rpc("peek_invite", { p_code: code }), supabase.auth.getUser()]);
  const { status, inviter } = (peek?.[0] ?? { status: "wrong", inviter: null }) as { status: string; inviter: string | null };
  const who = inviter ? `${inviter}님` : "상대";

  // 로그인했으면 내 자리부터 확인 : 이미 이 집이면 홈, 다른 집이 있으면 옮길지 묻고(S8), 그 집에 상대가 있으면 막음
  let mine: string | null = null;
  let hasPartner = false;
  if (user) {
    const { data: seat } = await supabase.from("seats").select("household_id").eq("user_id", user.id).maybeSingle();
    mine = seat?.household_id ?? null;
    if (mine) {
      const { count } = await supabase.from("seats").select("id", { count: "exact", head: true }).eq("household_id", mine).not("user_id", "is", null);
      hasPartner = (count ?? 0) > 1;
      const { data: hh } = await supabase.from("households").select("invite_code").maybeSingle();
      if (hh?.invite_code === code) redirect("/home");
    }
  }
  const problem = status !== "ok" ? status : mine && hasPartner ? "has_partner" : null;

  if (problem)
    return (
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
        <p className="rounded-lg bg-error-soft p-3 text-sm text-error">{PROBLEM[problem] ?? PROBLEM.wrong}</p>
        {problem !== "has_partner" && <LinkBtn href="/join">코드 다시 넣기</LinkBtn>}
        <LinkBtn href={user ? "/home" : "/login"} ghost>
          {user ? "홈으로" : "처음 화면으로"}
        </LinkBtn>
      </div>
    );

  return (
    <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
      <Box label="상대 프로필 이미지" h="h-20" />
      <p className="font-semibold">{who}의 우리 집에 들어갈까요?</p>
      {mine && <p className="rounded-lg bg-gray-200 p-2 text-xs text-gray-600">지금 기록은 지워지고 입맛·스크랩만 옮겨져요</p>}
      {user ? (
        <JoinActions code={code} move={!!mine} />
      ) : (
        <>
          <p className="rounded-lg bg-gray-200 p-2 text-xs text-gray-600">초대 링크로 들어왔어요. 가입 없이 이 기기에서 바로 쓸 수 있어요</p>
          <JoinAsGuest />
          <p className="pt-2 text-xs text-gray-600">이미 계정이 있으면</p>
          <Suspense>
            <LoginButton joinCode={code} />
          </Suspense>
        </>
      )}
    </div>
  );
}
