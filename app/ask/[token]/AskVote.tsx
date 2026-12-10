"use client";
// S14 : 후보마다 [좋아요], [답 보내기] / [다 별로예요]. 답은 한 번
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

export type AskRecipe = { id: number; name: string; minutes: number | null; servings: number | null; image_url: string | null };

export default function AskVote({ token, title, lead, recipes }: { token: string; title: string; lead: string; recipes: AskRecipe[] }) {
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
      setError(error.message.includes("내가 보낸") ? "내가 보낸 질문에는 답할 수 없어요" : "답을 보내지 못했어요. 링크가 닫혔거나 이미 답했을 수 있어요");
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
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        <h1 className="text-base font-semibold">{title}</h1>
        <p className="text-sm">{lead}</p>
        <p className="text-[11px] text-neutral-500">먹고 싶은 걸 골라 주세요 · 여러 개 골라도 돼요</p>
        {recipes.map((r) => {
          const on = liked.includes(r.id);
          return (
            <button
              key={r.id}
              onClick={() => setLiked(on ? liked.filter((x) => x !== r.id) : [...liked, r.id])}
              className={"flex w-full items-center gap-3 rounded-xl border p-3 text-left " + (on ? "border-neutral-900" : "border-neutral-200")}
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100 text-[10px] text-neutral-400">
                {r.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.image_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="px-1 text-center">{r.name}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{r.name}</p>
                <p className="text-xs text-neutral-500">{[r.minutes && `${r.minutes}분`, r.servings && `${r.servings}번 먹을 양`].filter(Boolean).join(" · ")}</p>
              </div>
              <span className={"shrink-0 rounded-full px-2.5 py-1 text-xs " + (on ? "bg-neutral-900 text-white" : "border border-neutral-300 text-neutral-500")}>
                {on ? "👍 좋아요" : "좋아요"}
              </span>
            </button>
          );
        })}
        <p className="text-[11px] text-neutral-400">로그인 없이 이 질문만 볼 수 있어요 · 답은 한 번만 보낼 수 있어요</p>
        {error && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">{error}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2 p-4">
        <button disabled={busy} onClick={() => send(true)} className="rounded-xl border border-neutral-300 py-3 text-sm font-semibold disabled:text-neutral-300">
          다 별로예요
        </button>
        <button disabled={busy || liked.length === 0} onClick={() => send(false)} className="rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white disabled:bg-neutral-300">
          답 보내기
        </button>
      </div>
    </>
  );
}
