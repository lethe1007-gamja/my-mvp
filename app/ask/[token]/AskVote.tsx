"use client";
// S14 : 후보마다 [좋아요], [답 보내기] / [다 별로예요]. 답은 한 번 (와이어프레임 askVote)
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { recipeTags } from "@/utils/recipeTags";
import { Btn, Card, Tags, Thumb } from "@/components/ui";
import { ThumbsUp } from "lucide-react";

export type AskRecipe = { id: number; name: string; minutes: number | null; servings: number | null; image_url: string | null };

export default function AskVote({ token, lead, until, recipes }: { token: string; lead: string; until: string; recipes: AskRecipe[] }) {
  const [liked, setLiked] = useState<number[]>([]);
  // busy : 누른 버튼을 기억 → 그 버튼만 빛줄기 로딩, 다른 버튼은 회색 없이 모양 그대로 두고 누르는 것만 막음 (12-18)
  const [busy, setBusy] = useState<false | "bad" | "send">(false);
  const [done, setDone] = useState<"" | "liked" | "bad">("");
  const [error, setError] = useState("");

  async function send(allBad: boolean) {
    setBusy(allBad ? "bad" : "send");
    setError("");
    const { error } = await createClient().rpc("answer_ask", { p_token: token, p_liked: allBad ? [] : liked, p_all_bad: allBad });
    setBusy(false);
    if (error) {
      // 닫힌 질문은 DB 문구를 그대로 (새 질문 있음 / 취소했거나 이미 정함, 12-19)
      setError(
        error.message.includes("내가 보낸")
          ? "내가 보낸 질문이에요 · 짝꿍이 답하면 홈 맨 위 카드에 보여요"
          : error.message.includes("닫힌 질문")
            ? error.message
            : "답을 보내지 못했어요. 링크가 닫혔거나 이미 답했을 수 있어요",
      );
      return;
    }
    setDone(allBad ? "bad" : "liked");
  }

  if (done)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="font-semibold">답을 보냈어요</p>
        <p className="text-xs text-gray-600">{done === "bad" ? "다른 메뉴를 찾아볼게요" : recipes.filter((r) => liked.includes(r.id)).map((r) => r.name).join(", ")}</p>
      </div>
    );

  return (
    <>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <p className="text-sm font-semibold">{lead}</p>
        <p className="text-xs text-gray-600">먹고 싶은 걸 골라 주세요 · 여러 개 골라도 돼요</p>
        {recipes.map((r) => {
          const on = liked.includes(r.id);
          return (
            <Card key={r.id} selected={on} onClick={() => setLiked(on ? liked.filter((x) => x !== r.id) : [...liked, r.id])}>
              <div className="flex items-center gap-3">
                <Thumb src={r.image_url} name={r.name} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{r.name}</p>
                  <Tags items={recipeTags({ ...r, cookware: null, cookware_count: null, freezable: false })} />
                </div>
                <span className={"shrink-0 rounded-full px-2.5 py-1 text-xs " + (on ? "bg-primary text-white" : "border border-gray-300 text-gray-600")}>{on ? <span className="flex items-center gap-1"><ThumbsUp size={14} aria-hidden />좋아요</span> : "좋아요"}</span>
              </div>
            </Card>
          );
        })}
        <p className="text-xs text-gray-500">로그인 없이 이 질문만 볼 수 있어요 · 답은 한 번, {until}</p>
        {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-gray-200 p-4">
        <Btn ghost loading={busy === "bad"} onClick={() => !busy && send(true)}>
          다 별로예요
        </Btn>
        <Btn disabled={liked.length === 0} loading={busy === "send"} onClick={() => !busy && send(false)}>
          답 보내기
        </Btn>
      </div>
    </>
  );
}
