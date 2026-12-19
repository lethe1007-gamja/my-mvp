// S14 : 물어보기 링크로 받은 사람이 답하는 화면 (와이어프레임 askVote). 로그인 없이 열쇠로 그 1건만 봄 (A4)
import LoadingList from "@/components/Loading";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { Empty, Header, LinkBtn, Screen } from "@/components/ui";
import { Unlink } from "lucide-react";
import { callName, josa } from "@/utils/profile";
import AskVote, { type AskRecipe } from "./AskVote";

export default function Page({ params }: PageProps<"/ask/[token]">) {
  return (
    <Screen>
      <Suspense fallback={<><Header title="" /><LoadingList className="p-6" /></>}>{params.then(({ token }) => <Ask token={token} />)}</Suspense>
    </Screen>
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
  const who = callName(a.asker);
  const whoGa = josa(who, "이", "가");
  const what = a.tab === "today" ? "오늘 저녁" : "이번 주말";
  const title = a.status === "none" ? "물어보기" : `${what} 뭐 먹을까?`;
  const until = a.tab === "today" ? "다음 날 새벽 4시까지" : "그 주 일요일까지";

  if (a.status === "open")
    return (
      <>
        <Header title={title} />
        <AskVote token={token} lead={`${whoGa} ${what} 후보 ${a.recipes?.length ?? 0}개를 보냈어요`} until={until} recipes={a.recipes ?? []} />
      </>
    );

  // 없는 링크 : 다른 빈 화면과 같은 공통 카드 (12-19 작성자 : 아이콘 + [홈으로 가기])
  if (a.status === "none")
    return (
      <>
        <Header title={title} />
        <div className="p-4">
          <Empty
            icon={<Unlink size={40} strokeWidth={1.75} />}
            title="질문을 찾을 수 없어요"
            desc="링크가 잘못됐거나 지워진 질문이에요"
            action={<LinkBtn href="/home" size="md" fit>홈으로 가기</LinkBtn>}
          />
        </div>
      </>
    );

  return (
    <>
      <Header title={title} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        {a.status === "answered" && (
          <>
            <p className="font-semibold">이미 답한 질문이에요</p>
            <p className="text-xs text-gray-600">답은 한 번만 보낼 수 있어요</p>
          </>
        )}
        {a.status === "closed" && (
          <>
            {/* 새 질문이 열려 있으면 "다시 물어봄", 없으면 취소했거나 메뉴를 이미 정해서 닫힘 (12-19 물어보기 취소) */}
            <p className="font-semibold">{a.latest_token ? "새 질문이 있어요" : "닫힌 질문이에요"}</p>
            <p className="text-xs text-gray-600">{a.latest_token ? `${whoGa} 다시 물어봐서 이 질문은 닫혔어요` : `${whoGa} 질문을 취소했거나 메뉴를 이미 정했어요`}</p>
            {a.latest_token && (
              <div className="w-full pt-2">
                <LinkBtn href={`/ask/${a.latest_token}`}>새 질문 보기</LinkBtn>
              </div>
            )}
          </>
        )}
        {a.status === "expired" && (
          <>
            <p className="font-semibold">기간이 지난 링크예요</p>
            <p className="text-xs text-gray-600">
              {a.tab === "today" ? "오늘 저녁" : "주말"} 질문은 {until} 답할 수 있어요 · {who}에게 다시 물어봐 달라고 해 주세요
            </p>
          </>
        )}
      </div>
    </>
  );
}
