"use client";
// S5 : 한 사람의 못 먹는 것 칩(묶음별)·알레르기 칩 → [다음]에서 그 사람 자리에 저장하고 다음 단계로
// 2026-12-16 [나 | 상대] 탭을 없애고 4단계 순서로 바꿈 (app/onboarding/steps.ts)
// ② 나 다음 → ③ 상대 좋아하는 메뉴 (상대가 세 칸 모두 직접 고쳤으면 건너뛰고 마무리) / ④ 상대 다음 → 마무리
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn, Chip, Progress } from "@/components/ui";
import { emptyGuest, readGuest, writeGuest } from "@/utils/guest";
import { josa } from "@/utils/profile";
import { STEP_TOTAL, finishUrl, stepNo, stepUrl, type Flow, type Who } from "../steps";

type Item = { id: number; grp: string; name: string };

// 칩에 덧붙이는 설명 (알레르기 표 이름은 짧게 두고 화면에서만)
const ALLERGEN_HINT: Record<string, string> = { 조개류: "조개류 (굴·전복·홍합)" };

export default function AvoidPicker({
  guest,
  who,
  flow,
  partnerName: pn = "상대",
  items,
  allergens,
  seat,
  avoidLocked,
  allergenLocked,
  partnerJoined,
  partnerAllLocked,
}: {
  guest: boolean;
  who: Who;
  flow: Flow;
  partnerName?: string;
  items: Item[];
  allergens: string[];
  seat: { slot: number; avoid: number[]; allergens: string[] };
  avoidLocked: boolean;
  allergenLocked: boolean;
  partnerJoined: boolean;
  partnerAllLocked: boolean;
}) {
  const router = useRouter();
  const [avoid, setAvoid] = useState(new Set(seat.avoid));
  const [allg, setAllg] = useState(new Set(seat.allergens));
  const [saving, setSaving] = useState(false);
  // 다음 화면이 다 뜰 때까지 버튼 로딩 유지 (저장은 금방 끝나고 화면 넘어가는 데 시간이 걸림, 12-17)
  const [moving, startMove] = useTransition();
  const [error, setError] = useState("");
  const onMe = who === "me";
  const groups = [...new Set(items.map((i) => i.grp))];
  const done = finishUrl(flow, { partnerJoined, guest });

  function toggleAvoid(id: number) {
    if (avoidLocked) return;
    const next = new Set(avoid);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setAvoid(next);
  }
  function toggleAllg(name: string) {
    if (allergenLocked) return;
    const next = new Set(allg);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setAllg(next);
  }

  // 지금 사람 칸 저장. 성공하면 true
  async function save() {
    if (avoidLocked && allergenLocked) return true;
    // 비회원(예전 쿠키 방식, S3) : 쿠키에만 저장
    if (guest) {
      const g = readGuest() ?? emptyGuest();
      const v = { avoid: [...avoid], allergens: [...allg] };
      writeGuest(onMe ? { ...g, me: { ...g.me, ...v } } : { ...g, you: { ...g.you, ...v } });
      return true;
    }
    setSaving(true);
    setError("");
    const { error: e } = await createClient().rpc("save_avoid", { p_slot: seat.slot, p_avoid_ids: [...avoid], p_allergens: [...allg] });
    setSaving(false);
    if (e) setError("저장하지 못했어요. 다시 시도해 주세요");
    return !e;
  }

  async function next() {
    if (!(await save())) return;
    startMove(() => {
      router.push(onMe && !partnerAllLocked ? stepUrl("likes", "you", flow) : done);
      router.refresh();
    });
  }

  // ② 내 칸만 저장하고 상대 칸은 건너뛰기
  async function skipPartner() {
    if (!(await save())) return;
    if (guest) {
      const g = readGuest() ?? emptyGuest();
      writeGuest({ ...g, you: { liked: [], avoid: [], allergens: [] }, skipPartner: true });
    }
    startMove(() => {
      router.push(done);
      router.refresh();
    });
  }

  const chip = (label: string, on: boolean, onClick: () => void, ro: boolean) => <Chip key={label} label={label} on={on} onClick={onClick} disabled={ro} />;
  const last = !onMe || partnerAllLocked;

  return (
    <>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <Progress step={stepNo("avoid", who)} total={STEP_TOTAL} />
        <div className="pt-1">
          <p className="text-xs text-gray-600">{onMe ? "나의 입맛" : `${pn}의 입맛`}</p>
          <h2 className="mt-1 text-lg font-semibold leading-snug">{onMe ? "나는 무엇을 못 먹나요?" : `${josa(pn, "은", "는")} 무엇을 못 먹나요?`}</h2>
          <p className="mt-1.5 text-sm text-gray-600">싫어하거나 못 먹는 것, 알레르기를 골라 주세요 · 없으면 그냥 넘어가요</p>
        </div>

        {avoidLocked && <p className="rounded-lg bg-gray-200 p-2 text-xs text-gray-600">못 먹는 것은 {josa(pn, "이", "가")} 직접 고른 칸이라 보기만 할 수 있어요</p>}
        {groups.map((g) => (
          <div key={g} className="space-y-1.5">
            <p className="text-xs text-gray-500">{g}</p>
            <div className="flex flex-wrap gap-1.5">{items.filter((i) => i.grp === g).map((i) => chip(i.name, avoid.has(i.id), () => toggleAvoid(i.id), avoidLocked))}</div>
          </div>
        ))}
        <div className="space-y-1.5 border-t border-gray-200 pt-3">
          <p className="text-xs font-semibold">알레르기 (재료)</p>
          <p className="text-xs text-gray-500">식약처 알레르기 표시 대상 기준. 고르면 그 재료가 든 메뉴는 절대 추천하지 않아요</p>
          {allergenLocked && <p className="rounded-lg bg-gray-200 p-2 text-xs text-gray-600">알레르기는 {josa(pn, "이", "가")} 직접 고른 칸이라 보기만 할 수 있어요</p>}
          <div className="flex flex-wrap gap-1.5">{allergens.map((a) => chip(ALLERGEN_HINT[a] ?? a, allg.has(a), () => toggleAllg(a), allergenLocked))}</div>
        </div>

        {/* ② 내 차례 끝 : 상대 칸 건너뛰기 */}
        {onMe && !partnerAllLocked && (
          <button type="button" onClick={skipPartner} disabled={saving || moving} className="text-xs text-gray-600 underline disabled:opacity-40">
            {pn} 칸은 나중에 채울게요 ({josa(pn, "이", "가")} 들어와서 직접 적어도 돼요)
          </button>
        )}
        <p className="text-xs text-gray-500">확인용 안내이며 최종 확인은 직접 해 주세요</p>
        {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      </div>
      <div className="p-4">
        <Btn onClick={next} loading={saving || moving}>
          {last ? (done === "/onboarding/done" ? "다음" : "시작하기") : `다음 : ${pn} 차례`}
        </Btn>
      </div>
    </>
  );
}
