// S14 : 물어보기 링크로 받은 사람이 답하는 화면. 로그인 없이 열쇠로 그 1건만 봄 (A4)
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import AskVote, { type AskRecipe } from "./AskVote";

export default function Page({ params }: PageProps<"/ask/[token]">) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col">
      <Suspense fallback={<p className="p-6 text-sm">불러오는 중…</p>}>{params.then(({ token }) => <Ask token={token} />)}</Suspense>
    </main>
  );
}

type AskData = {
  status: "none" | "open" | "answered" | "closed" | "expired";
  tab?: "today" | "weekend";
  latest_token?: string | null;
  asker?: string | null;
  recipes?: AskRecipe[];
};

async function Ask({ token }: { token: string }) {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_ask", { p_token: token });
  const a = (data ?? { status: "none" }) as AskData;
  const who = a.asker ? `${a.asker}님` : "상대";
  const what = a.tab === "today" ? "오늘 저녁" : "이번 주말";

  if (a.status === "open") return <AskVote token={token} title={`${what} 뭐 먹을까?`} lead={`${who}이 ${what} 후보 ${a.recipes?.length ?? 0}개를 보냈어요`} recipes={a.recipes ?? []} />;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      {a.status === "answered" && (
        <>
          <p className="font-semibold">이미 답한 질문이에요</p>
          <p className="text-xs text-neutral-500">답은 한 번만 보낼 수 있어요</p>
        </>
      )}
      {a.status === "closed" && (
        <>
          <p className="font-semibold">새 질문이 있어요</p>
          <p className="text-xs text-neutral-500">{who}이 다시 물어봐서 이 질문은 닫혔어요</p>
          {a.latest_token && (
            <Link href={`/ask/${a.latest_token}`} className="mt-2 w-full rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white">
              새 질문 보기
            </Link>
          )}
        </>
      )}
      {a.status === "expired" && (
        <>
          <p className="font-semibold">기간이 지난 링크예요</p>
          <p className="text-xs text-neutral-500">
            {a.tab === "today" ? "오늘 저녁 질문은 다음 날 새벽 4시까지" : "주말 질문은 그 주 일요일까지"} 답할 수 있어요 · {who}에게 다시 물어봐 달라고 해 주세요
          </p>
        </>
      )}
      {a.status === "none" && <p className="font-semibold">질문을 찾을 수 없어요</p>}
    </div>
  );
}
