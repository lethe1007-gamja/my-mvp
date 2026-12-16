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
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<"" | "liked" | "bad">("");
  const [error, setError] = useState("");

  async function send(allBad: boolean) {
    setBusy(true);
    setError("");
    const { error } = await createClient().rpc("answer_ask", { p_token: token, p_liked: allBad ? [] : liked, p_all_bad: allBad });
    setBusy(false);
    if (error) {
      setError(error.message.includes("내가 보낸") ? "내가 보낸 질문이에요 · 상대가 답하면 홈 맨 위 카드에 보여요" : "답을 보내지 못했어요. 링크가 닫혔거나 이미 답했을 수 있어요");
      return;
    }
    setDone(allBad ? "bad" : "liked");
  }

  if (done)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="font-semibold">답을 보냈어요</p>
        <p className="text-xs text-neutral-500">{done === "bad" ? "다른 메뉴를 찾아볼게요" : recipes.filter((r) => liked.includes(r.id)).map((r) => r.name).join(", ")}</p>
      </div>
    );

  return (
    <>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <p className="text-sm font-semibold">{lead}</p>
        <p className="text-[11px] text-neutral-500">먹고 싶은 걸 골라 주세요 · 여러 개 골라도 돼요</p>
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
                <span className={"shrink-0 rounded-full px-2.5 py-1 text-xs " + (on ? "bg-neutral-800 text-white" : "border border-neutral-300 text-neutral-500")}>{on ? <span className="flex items-center gap-1"><ThumbsUp size={14} aria-hidden />좋아요</span> : "좋아요"}</span>
              </div>
            </Card>
          );
        })}
        <p className="text-[11px] text-neutral-400">로그인 없이 이 질문만 볼 수 있어요 · 답은 한 번, {until}</p>
        {error && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">{error}</p>}
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-neutral-200 p-4">
        <Btn ghost disabled={busy} onClick={() => send(true)}>
          다 별로예요
        </Btn>
        <Btn disabled={busy || liked.length === 0} onClick={() => send(false)}>
          답 보내기
        </Btn>
      </div>
    </>
  );
}
