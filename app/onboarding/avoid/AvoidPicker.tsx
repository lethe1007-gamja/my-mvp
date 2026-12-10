"use client";
// S5 : [나 | 상대] 전환, 못 먹는 것 칩(묶음별)·알레르기 칩, [완료] 저장 → 초대 묻기
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Box, Btn, Chip } from "@/components/ui";
import { emptyGuest, readGuest, writeGuest } from "@/utils/guest";
import { josa } from "@/utils/profile";

type Item = { id: number; grp: string; name: string };
type Seat = { slot: number; avoid: number[]; allergens: string[] };
type Partner = Seat & { avoidLocked: boolean; allergenLocked: boolean; joined: boolean };

// 칩에 덧붙이는 설명 (알레르기 표 이름은 짧게 두고 화면에서만)
const ALLERGEN_HINT: Record<string, string> = { 조개류: "조개류 (굴·전복·홍합)" };

export default function AvoidPicker({
  guest,
  fromProfile,
  partnerName: pn = "상대",
  items,
  allergens,
  me,
  partner,
}: {
  guest: boolean;
  fromProfile?: boolean;
  partnerName?: string;
  items: Item[];
  allergens: string[];
  me: Seat;
  partner: Partner;
}) {
  const router = useRouter();
  const [who, setWho] = useState<"me" | "you">("me");
  const [avoid, setAvoid] = useState({ me: new Set(me.avoid), you: new Set(partner.avoid) });
  const [allg, setAllg] = useState({ me: new Set(me.allergens), you: new Set(partner.allergens) });
  const [skipPartner, setSkipPartner] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const groups = [...new Set(items.map((i) => i.grp))];
  const avoidRO = who === "you" && partner.avoidLocked;
  const allgRO = who === "you" && partner.allergenLocked;
  const partnerAllLocked = partner.avoidLocked && partner.allergenLocked;

  function toggleAvoid(id: number) {
    if (avoidRO) return;
    const next = new Set(avoid[who]);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setAvoid({ ...avoid, [who]: next });
  }
  function toggleAllg(name: string) {
    if (allgRO) return;
    const next = new Set(allg[who]);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setAllg({ ...allg, [who]: next });
  }

  async function save() {
    // 비회원(S3) : 쿠키에만 저장하고 바로 홈 (초대는 로그인해야 함)
    if (guest) {
      const g = readGuest() ?? emptyGuest();
      const you = skipPartner ? { ...g.you, avoid: [], allergens: [] } : { ...g.you, avoid: [...avoid.you], allergens: [...allg.you] };
      writeGuest({ ...g, me: { ...g.me, avoid: [...avoid.me], allergens: [...allg.me] }, you, skipPartner: g.skipPartner || skipPartner });
      router.push("/home");
      router.refresh();
      return;
    }
    setSaving(true);
    setError("");
    const supabase = createClient();
    const r1 = await supabase.rpc("save_avoid", { p_slot: me.slot, p_avoid_ids: [...avoid.me], p_allergens: [...allg.me] });
    const r2 =
      skipPartner || partnerAllLocked
        ? { error: null }
        : await supabase.rpc("save_avoid", { p_slot: partner.slot, p_avoid_ids: [...avoid.you], p_allergens: [...allg.you] });
    setSaving(false);
    if (r1.error || r2.error) {
      setError("저장하지 못했어요. 다시 시도해 주세요");
      return;
    }
    // 프로필에서 왔으면 프로필로, 상대가 이미 들어와 있으면 초대 묻기 없이 홈으로
    if (fromProfile || partner.joined) {
      router.push(fromProfile ? "/profile" : "/home");
      router.refresh();
    } else setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
        <Box label="두 사람 일러스트" h="h-28" />
        <p className="font-semibold">상대도 초대할까요?</p>
        <p className="text-xs text-neutral-500">
          같이 쓰면 두 사람 입맛을 함께 거르고, 같은 기록을 봐요.
          <br />
          혼자서도 다 쓸 수 있어요
        </p>
        <Btn
          onClick={() => {
            router.push("/invite");
            router.refresh();
          }}
        >
          초대하기
        </Btn>
        <Btn
          ghost
          onClick={() => {
            router.push("/home");
            router.refresh();
          }}
        >
          나중에
        </Btn>
      </div>
    );
  }

  const chip = (label: string, on: boolean, onClick: () => void, ro: boolean) => <Chip key={label} label={label} on={on} onClick={onClick} disabled={ro} />;

  return (
    <>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <p className="text-sm font-semibold">싫어하거나 못 먹는 것, 알레르기를 골라 주세요</p>
        <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1 text-xs">
          {(["me", "you"] as const).map((w) => (
            <button
              key={w}
              onClick={() => setWho(w)}
              className={"rounded-md py-1.5 " + (who === w ? "bg-white font-semibold text-neutral-900 shadow-sm" : "text-neutral-500")}
            >
              {w === "me" ? "나" : pn} ({avoid[w].size + allg[w].size})
            </button>
          ))}
        </div>

        {who === "you" && skipPartner ? (
          <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">상대 칸은 나중에 채워요. 상대가 들어와서 직접 골라도 돼요</p>
        ) : (
          <>
            {avoidRO && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">못 먹는 것은 {josa(pn, "이", "가")} 직접 고른 칸이라 보기만 할 수 있어요</p>}
            {groups.map((g) => (
              <div key={g} className="space-y-1.5">
                <p className="text-[11px] text-neutral-400">{g}</p>
                <div className="flex flex-wrap gap-1.5">
                  {items.filter((i) => i.grp === g).map((i) => chip(i.name, avoid[who].has(i.id), () => toggleAvoid(i.id), avoidRO))}
                </div>
              </div>
            ))}
            <div className="space-y-1.5 border-t border-neutral-200 pt-3">
              <p className="text-xs font-semibold">알레르기 (재료)</p>
              <p className="text-[11px] text-neutral-400">식약처 알레르기 표시 대상 기준. 고르면 그 재료가 든 메뉴는 절대 추천하지 않아요</p>
              {allgRO && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">알레르기는 {josa(pn, "이", "가")} 직접 고른 칸이라 보기만 할 수 있어요</p>}
              <div className="flex flex-wrap gap-1.5">
                {allergens.map((a) => chip(ALLERGEN_HINT[a] ?? a, allg[who].has(a), () => toggleAllg(a), allgRO))}
              </div>
            </div>
          </>
        )}

        {!partnerAllLocked && (
          <label className="flex items-center gap-2 text-xs text-neutral-500">
            <input type="checkbox" checked={skipPartner} onChange={(e) => setSkipPartner(e.target.checked)} /> 상대 칸은 나중에 (상대가 들어와서 직접 적어도 돼요)
          </label>
        )}
        <p className="text-[11px] text-neutral-400">확인용 안내이며 최종 확인은 직접 해 주세요</p>
        {error && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">{error}</p>}
      </div>
      <div className="p-4">
        <Btn onClick={save} disabled={saving}>
          {saving ? "저장 중…" : partner.joined || guest ? "시작하기" : "다음"}
        </Btn>
      </div>
    </>
  );
}
