// S7 : 초대 링크로 들어온 화면 (와이어프레임 login(joiner) · joinConfirm)
// 로그인 전 → [Google로 시작하기] 후 이 화면으로 돌아옴 / 로그인 상태 → "OO님의 우리 집에 들어갈까요?"
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Box, Header, LinkBtn, Screen } from "@/components/ui";
import LoginButton from "@/app/login/LoginButton";
import JoinActions from "./JoinActions";

export default function Page({ params }: PageProps<"/join/[code]">) {
  return (
    <Screen>
      <Header title="우리 집 초대" />
      <Suspense fallback={<p className="p-6 text-sm text-neutral-500">불러오는 중…</p>}>{params.then(({ code }) => <Join code={decodeURIComponent(code).toUpperCase()} />)}</Suspense>
    </Screen>
  );
}

const PROBLEM: Record<string, string> = {
  wrong: "코드를 다시 확인해 주세요",
  expired: "기간이 지난 코드예요 · 상대에게 새 코드를 받아 주세요",
  full: "이 우리 집은 이미 2명이에요",
  has_home: "이미 내 우리 집이 있어요 · 다른 우리 집으로 옮기는 건 곧 지원할게요",
};

async function Join({ code }: { code: string }) {
  await connection();
  const supabase = await createClient();
  const [{ data: peek }, { data: { user } }] = await Promise.all([supabase.rpc("peek_invite", { p_code: code }), supabase.auth.getUser()]);
  const { status, inviter } = (peek?.[0] ?? { status: "wrong", inviter: null }) as { status: string; inviter: string | null };
  const who = inviter ? `${inviter}님` : "상대";

  // 로그인했으면 내 자리부터 확인 : 이미 이 집이면 홈, 다른 집이 있으면 막음 (S8은 나중)
  let mine: string | null = null;
  if (user) {
    const { data: seat } = await supabase.from("seats").select("household_id").eq("user_id", user.id).maybeSingle();
    mine = seat?.household_id ?? null;
    if (mine) {
      const { data: hh } = await supabase.from("households").select("invite_code").maybeSingle();
      if (hh?.invite_code === code) redirect("/home");
    }
  }
  const problem = status !== "ok" ? status : mine ? "has_home" : null;

  if (problem)
    return (
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{PROBLEM[problem] ?? PROBLEM.wrong}</p>
        {problem !== "has_home" && <LinkBtn href="/join">코드 다시 넣기</LinkBtn>}
        <LinkBtn href={user ? "/home" : "/login"} ghost>
          {user ? "홈으로" : "처음 화면으로"}
        </LinkBtn>
      </div>
    );

  return (
    <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
      <Box label="상대 프로필 이미지" h="h-20" />
      <p className="font-semibold">{who}의 우리 집에 들어갈까요?</p>
      {user ? (
        <JoinActions code={code} />
      ) : (
        <>
          <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">초대 링크로 들어왔어요. 로그인하면 바로 우리 집에 들어가요</p>
          <Suspense>
            <LoginButton joinCode={code} />
          </Suspense>
        </>
      )}
    </div>
  );
}
