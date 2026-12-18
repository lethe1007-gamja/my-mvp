"use client";
// S4 : 한 사람의 좋아하는 메뉴 카드 여러 개 선택 → [다음]에서 그 사람 자리에 저장하고 다음 단계로
// 2026-12-16 순서를 "나 좋아요 → 나 못 먹어요 → 상대 좋아요 → 상대 못 먹어요"로 바꿈 (app/onboarding/steps.ts)
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn, Progress } from "@/components/ui";
import { emptyGuest, readGuest, writeGuest } from "@/utils/guest";
import { josa } from "@/utils/profile";
import { smallImg } from "@/utils/thumbs";
import { Check } from "lucide-react";
import { STEP_TOTAL, finishUrl, stepNo, stepUrl, type Flow, type Who } from "../steps";

type Kind = { id: number; name: string; image_url: string | null };

export default function LikesPicker({
  guest,
  who,
  flow,
  partnerName: pn = "상대",
  kinds,
  seat,
  locked,
  partnerJoined,
}: {
  guest: boolean;
  who: Who;
  flow: Flow;
  partnerName?: string;
  kinds: Kind[];
  seat: { slot: number; liked: number[] };
  locked: boolean;
  partnerJoined: boolean;
}) {
  const router = useRouter();
  const [picked, setPicked] = useState(new Set(seat.liked));
  const [saving, setSaving] = useState(false);
  // 다음 화면이 다 뜰 때까지 버튼 로딩 유지 (저장은 금방 끝나고 화면 넘어가는 데 시간이 걸림, 12-17)
  const [moving, startMove] = useTransition();
  const [error, setError] = useState("");
  const onMe = who === "me";

  function toggle(id: number) {
    if (locked) return;
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPicked(next);
  }

  async function next() {
    const to = stepUrl("avoid", who, flow);
    if (!locked) {
      // 비회원(예전 쿠키 방식, S3) : 쿠키에만 저장
      if (guest) {
        const g = readGuest() ?? emptyGuest();
        writeGuest(onMe ? { ...g, me: { ...g.me, liked: [...picked] } } : { ...g, you: { ...g.you, liked: [...picked] }, skipPartner: false });
      } else {
        setSaving(true);
        setError("");
        const { error: e } = await createClient().rpc("save_liked_kinds", { p_slot: seat.slot, p_ids: [...picked] });
        setSaving(false);
        if (e) return setError("저장하지 못했어요. 다시 시도해 주세요");
      }
    }
    startMove(() => {
      router.push(to);
      router.refresh();
    });
  }

  // 상대 칸 건너뛰기 : 저장하지 않고 마무리로
  function skip() {
    if (guest) {
      const g = readGuest() ?? emptyGuest();
      writeGuest({ ...g, you: { liked: [], avoid: [], allergens: [] }, skipPartner: true });
    }
    startMove(() => {
      router.push(finishUrl(flow, { partnerJoined, guest }));
      router.refresh();
    });
  }

  // 제목 20px → 바탕 위 바로 3열 사진 칸(흰 칸, 카드·카드 제목 없음), 고른 개수는 설명 줄 끝. 건너뛰기는 하단 버튼 아래 (12-17)
  const note = (t: string) => <p className="rounded-xl bg-white px-3 py-2 text-xs text-gray-600">{t}</p>;
  return (
    <>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-1">
        <Progress step={stepNo("likes", who)} total={STEP_TOTAL} />
        <div className="px-2 pt-3">
          <h2 className="text-[20px] font-bold leading-[1.35] tracking-[-0.02em]">{onMe ? "나는 어떤 메뉴를 자주 먹나요?" : `${josa(pn, "은", "는")} 어떤 메뉴를 자주 먹나요?`}</h2>
          <p className="mt-1 text-xs text-gray-600">5개 안팎으로 골라 주세요{picked.size > 0 && ` · ${picked.size}개 골랐어요`}</p>
        </div>
        {flow.joined && onMe && note(`${josa(pn, "이", "가")} 적어 둔 내 칸이에요. 맞는지 확인하고 고쳐 주세요`)}
        {locked && note(`${josa(pn, "이", "가")} 직접 고른 칸이라 보기만 할 수 있어요`)}

        <div className="grid grid-cols-3 gap-x-2 gap-y-4 px-2 pt-1">
          {kinds.map((k) => {
            const on = picked.has(k.id);
            return (
              <button key={k.id} type="button" onClick={() => toggle(k.id)} className="press text-left" disabled={locked}>
                <div className={"relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-white " + (on ? "ring-2 ring-gray-900" : "")}>
                  {k.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={smallImg(k.image_url) ?? undefined} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <span className="px-1 text-center text-xs text-gray-600">{k.name}</span>
                  )}
                  {on && <div className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white"><Check size={14} aria-hidden /></div>}
                </div>
                <p className={"mt-1.5 text-xs " + (on ? "font-semibold text-gray-900" : "text-gray-600")}>{k.name}</p>
              </button>
            );
          })}
        </div>
      </div>
      <div className="space-y-3 p-4 pt-2">
        {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
        <Btn onClick={next} loading={saving || moving} disabled={onMe && picked.size === 0}>
          다음 : 못 먹는 것
        </Btn>
        {/* ③ 상대 차례 : 건너뛰고 바로 마무리 (상대가 들어와서 직접 적어도 됨) */}
        {!onMe && !locked && (
          <button type="button" onClick={skip} disabled={saving || moving} className="w-full text-center text-xs text-gray-600 underline disabled:opacity-40">
            {pn} 칸은 나중에 채울게요
          </button>
        )}
      </div>
    </>
  );
}
