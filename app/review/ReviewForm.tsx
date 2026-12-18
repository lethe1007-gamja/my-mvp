"use client";
// S26 : 지난 주말 메뉴 평가 (와이어프레임 review). 메뉴마다 [나]·[상대] 좋아요 / 별로예요 / 못 먹어요, 꺼내 먹은 번 수 −/+, [건너뛰기] / [완료]
// "못 먹어요"는 그 사람의 못 먹는 메뉴 목록으로 옮김 → 다음부터 추천에서 빠짐 (PRD 큐레이션 규칙 거부권)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn, Card, Chip, Stepper } from "@/components/ui";
import { josa } from "@/utils/profile";
import { setFlash } from "@/utils/flash";

type Item = { id: string; name: string; stored: number; eaten: number };
type Val = "like" | "dislike" | "cant" | undefined;
const LABEL = { like: "좋아요", dislike: "별로예요", cant: "못 먹어요" } as const;

export default function ReviewForm({ roundId, meSeat, partnerSeat, partnerName = "상대", items }: { roundId: string; meSeat: string; partnerSeat: string; partnerName?: string; items: Item[] }) {
  const router = useRouter();
  const [vals, setVals] = useState<Record<string, Val>>({});
  const [counts, setCounts] = useState<Record<string, number>>(Object.fromEntries(items.map((i) => [i.id, i.eaten])));
  // busy : 누른 버튼을 기억 → 그 버튼만 빛줄기 로딩, 다른 버튼은 회색 없이 모양 그대로 두고 누르는 것만 막음 (12-18)
  const [busy, setBusy] = useState<false | "submit" | "skip">(false);
  const [error, setError] = useState("");

  const key = (item: string, seat: string) => `${item}:${seat}`;
  const set = (item: string, seat: string, v: Val) => setVals({ ...vals, [key(item, seat)]: vals[key(item, seat)] === v ? undefined : v });

  async function submit() {
    setBusy("submit");
    setError("");
    const ratings = Object.entries(vals)
      .filter(([, v]) => v)
      .map(([k, v]) => ({ item: k.split(":")[0], seat: k.split(":")[1], value: v }));
    const eaten = items.map((i) => ({ item: i.id, count: counts[i.id] }));
    const { error } = await createClient().rpc("submit_review", { p_round: roundId, p_ratings: ratings, p_eaten: eaten });
    setBusy(false);
    if (error) return setError("저장하지 못했어요. 다시 시도해 주세요");
    setFlash("평가를 남겼어요");
    router.replace("/home");
    router.refresh();
  }

  async function skip() {
    setBusy("skip");
    await createClient().rpc("skip_review", { p_round: roundId });
    setFlash("이번 평가는 건너뛰었어요 · 다시 묻지 않아요");
    router.replace("/home");
    router.refresh();
  }

  const row = (item: string, seat: string, label: string) => (
    <div className="space-y-1.5">
      <p className="text-xs text-gray-600">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {(["like", "dislike", "cant"] as const).map((v) => (
          <Chip key={v} label={LABEL[v]} on={vals[key(item, seat)] === v} onClick={() => set(item, seat, v)} />
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <div>
          <p className="font-semibold">{items.map((i) => i.name).join(" · ")} 어땠어요?</p>
          <p className="mt-0.5 text-xs text-gray-600">{josa(partnerName, "이", "가")} 아직 안 눌렀으면 메신저 답을 보고 대신 눌러도 돼요</p>
        </div>
        {items.map((i) => (
          <Card key={i.id}>
            <p className="mb-3 text-sm font-semibold">{i.name}</p>
            <div className="space-y-3">
              {row(i.id, meSeat, "나")}
              {row(i.id, partnerSeat, partnerName)}
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-gray-200 pt-3 text-sm">
              <p className="flex-1">
                담아 둔 {i.stored}번 중 <b>{counts[i.id]}번</b> 꺼내 먹었어요. 맞아요? <span className="text-xs text-gray-600">틀리면 고쳐 주세요</span>
              </p>
              <Stepper value={counts[i.id]} min={0} max={i.stored} onChange={(v) => setCounts({ ...counts, [i.id]: v })} />
            </div>
          </Card>
        ))}
        <p className="text-xs text-gray-500">&ldquo;못 먹어요&rdquo;는 못 먹는 목록으로 옮겨서 다음부터 추천하지 않아요</p>
        {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-gray-200 p-4">
        <Btn ghost loading={busy === "skip"} onClick={() => !busy && skip()}>
          건너뛰기
        </Btn>
        <Btn loading={busy === "submit"} onClick={() => !busy && submit()}>
          완료
        </Btn>
      </div>
    </>
  );
}
