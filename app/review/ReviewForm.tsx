"use client";
// S26 : [나 좋아요/별로예요] [상대 좋아요/별로예요], 꺼내 먹은 번 수 −/+, [평가 보내기] / [건너뛰기]
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type Item = { id: string; name: string; stored: number; eaten: number };
type Val = "like" | "dislike" | undefined;

export default function ReviewForm({ roundId, meSeat, partnerSeat, items }: { roundId: string; meSeat: string; partnerSeat: string; items: Item[] }) {
  const router = useRouter();
  const [vals, setVals] = useState<Record<string, Val>>({});
  const [counts, setCounts] = useState<Record<string, number>>(Object.fromEntries(items.map((i) => [i.id, i.eaten])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const key = (item: string, seat: string) => `${item}:${seat}`;
  const set = (item: string, seat: string, v: Val) => setVals({ ...vals, [key(item, seat)]: vals[key(item, seat)] === v ? undefined : v });

  async function submit() {
    setBusy(true);
    setError("");
    const ratings = Object.entries(vals)
      .filter(([, v]) => v)
      .map(([k, v]) => ({ item: k.split(":")[0], seat: k.split(":")[1], value: v }));
    const eaten = items.map((i) => ({ item: i.id, count: counts[i.id] }));
    const { error } = await createClient().rpc("submit_review", { p_round: roundId, p_ratings: ratings, p_eaten: eaten });
    setBusy(false);
    if (error) return setError("저장하지 못했어요. 다시 시도해 주세요");
    router.replace("/home");
    router.refresh();
  }

  async function skip() {
    setBusy(true);
    await createClient().rpc("skip_review", { p_round: roundId });
    router.replace("/home");
    router.refresh();
  }

  const pair = (item: string, seat: string, label: string) => (
    <div className="flex items-center gap-2">
      <span className="w-8 text-xs text-neutral-500">{label}</span>
      {(["like", "dislike"] as const).map((v) => {
        const on = vals[key(item, seat)] === v;
        return (
          <button
            key={v}
            onClick={() => set(item, seat, v)}
            className={"flex-1 rounded-full border py-1.5 text-xs " + (on ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 text-neutral-600")}
          >
            {v === "like" ? "좋아요" : "별로예요"}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-base font-semibold">지난 주말 메뉴 어땠어요?</h1>
      <p className="text-xs text-neutral-500">상대가 아직 안 눌렀으면 메신저 답을 보고 대신 눌러도 돼요</p>
      {items.map((i) => (
        <div key={i.id} className="space-y-2 rounded-xl border border-neutral-200 p-3">
          <p className="text-sm font-semibold">{i.name}</p>
          {pair(i.id, meSeat, "나")}
          {pair(i.id, partnerSeat, "상대")}
          <div className="flex items-center gap-2 pt-1 text-xs">
            <span className="flex-1 text-neutral-600">
              {i.stored}번 담아 둔 것 중 {counts[i.id]}번 꺼내 먹었어요. 맞아요?
            </span>
            <button onClick={() => setCounts({ ...counts, [i.id]: Math.max(0, counts[i.id] - 1) })} className="h-7 w-7 rounded-full border border-neutral-300">
              −
            </button>
            <button onClick={() => setCounts({ ...counts, [i.id]: Math.min(i.stored, counts[i.id] + 1) })} className="h-7 w-7 rounded-full border border-neutral-300">
              +
            </button>
          </div>
        </div>
      ))}
      {error && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button disabled={busy} onClick={skip} className="rounded-xl border border-neutral-300 py-3 text-sm font-semibold disabled:text-neutral-300">
          건너뛰기
        </button>
        <button disabled={busy} onClick={submit} className="rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white disabled:bg-neutral-300">
          평가 보내기
        </button>
      </div>
    </div>
  );
}
