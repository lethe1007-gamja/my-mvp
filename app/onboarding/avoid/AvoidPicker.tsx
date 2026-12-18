"use client";
// S5 : 한 사람의 못 먹는 것 칩(묶음별, 카드 없이 바탕 위)·알레르기 칩(맨 아래) → [다음]에서 그 사람 자리에 저장하고 다음 단계로
// 2026-12-18 나 2단계 → 갈림길(/onboarding/done) → (대신 고르기) 짝꿍 2단계 → 홈 (app/onboarding/steps.ts)
// [다음]은 늘 그 사람의 마지막 단계 → finishUrl
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn, Chip, Progress } from "@/components/ui";
import { emptyGuest, readGuest, writeGuest } from "@/utils/guest";
import { josa } from "@/utils/profile";
import { STEP_TOTAL, finishUrl, stepNo, type Flow, type Who } from "../steps";

type Item = { id: number; grp: string; name: string };

// 칩에 덧붙이는 설명 (알레르기 표 이름은 짧게 두고 화면에서만)
const ALLERGEN_HINT: Record<string, string> = { 조개류: "조개류 (굴·전복·홍합)" };

export default function AvoidPicker({
  guest,
  who,
  flow,
  partnerName: pn = "짝꿍",
  items,
  allergens,
  seat,
  avoidLocked,
  allergenLocked,
  partnerJoined,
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
  const done = finishUrl(flow, { partnerJoined, guest, who });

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
      router.push(done);
      router.refresh();
    });
  }

  const chip = (label: string, on: boolean, onClick: () => void, ro: boolean) => <Chip key={label} label={label} on={on} onClick={onClick} disabled={ro} onBg />;
  const cta = done === "/onboarding/done" ? "다음" : "시작하기";
  const lockNote = (what: string) => <p className="rounded-xl bg-white px-3 py-2 text-xs text-gray-600">{josa(what, "은", "는")} {josa(pn, "이", "가")} 직접 고른 칸이라 보기만 할 수 있어요</p>;
  const head = (
    <div className="px-2 pt-3">
      <h2 className="text-[20px] font-bold leading-[1.35] tracking-[-0.02em]">{onMe ? "나는 무엇을 못 먹나요?" : `${josa(pn, "은", "는")} 무엇을 못 먹나요?`}</h2>
      <p className="mt-1 text-xs text-gray-600">없으면 고르지 않고 넘어가도 돼요</p>
    </div>
  );
  const foot = (
    <div className="space-y-3 p-4 pt-2">
      {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      <Btn onClick={next} loading={saving || moving}>{cta}</Btn>
    </div>
  );

  // 카드 없이 바탕 위에 묶음 이름 + 흰 칩, 묶음 사이 gray-200 1px 구분선(작성자 요청), 묶음 이름 오른쪽에 고른 개수. 알레르기는 맨 아래, 제목 아래 안내 한 줄 (12-17 시안 A → 작성자 : 박스 영역 삭제)
  return (
    <>
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-4 pt-1">
        <div className="space-y-4">
          <Progress step={stepNo("avoid")} total={STEP_TOTAL} />
          {head}
        </div>
        {avoidLocked && lockNote("못 먹는 것")}
        {groups.map((g, gi) => {
          const list = items.filter((i) => i.grp === g);
          const n = list.filter((i) => avoid.has(i.id)).length;
          return (
            <section key={g} className={"px-2" + (gi > 0 ? " border-t border-gray-200 pt-6" : "")}>
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="text-[15px] font-semibold">{g}</h3>
                {n > 0 && <span className="text-xs font-semibold text-gray-900">{n}개</span>}
              </div>
              <div className="flex flex-wrap gap-2">{list.map((i) => chip(i.name, avoid.has(i.id), () => toggleAvoid(i.id), avoidLocked))}</div>
            </section>
          );
        })}
        <section className="border-t border-gray-200 px-2 pt-6">
          <div className="flex items-baseline justify-between">
            <h3 className="text-[15px] font-semibold">알레르기</h3>
            {allg.size > 0 && <span className="text-xs font-semibold text-gray-900">{allg.size}개</span>}
          </div>
          <p className="mt-1 text-xs text-gray-600">고르면 그 재료가 든 메뉴는 절대 추천하지 않아요 · 식약처 표시 대상 기준</p>
          {allergenLocked && <div className="mt-2">{lockNote("알레르기")}</div>}
          <div className="mt-3 flex flex-wrap gap-2">{allergens.map((a) => chip(ALLERGEN_HINT[a] ?? a, allg.has(a), () => toggleAllg(a), allergenLocked))}</div>
        </section>
        <p className="px-2 text-xs text-gray-500">확인용 안내이며 최종 확인은 직접 해 주세요</p>
      </div>
      {foot}
    </>
  );
}
