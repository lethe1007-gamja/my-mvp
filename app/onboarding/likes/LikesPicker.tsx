"use client";
// S4 : [나 | 상대] 전환, 메뉴 카드 여러 개 선택, [다음]에서 자리별 저장
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn } from "@/components/ui";
import { emptyGuest, readGuest, writeGuest } from "@/utils/guest";
import { josa } from "@/utils/profile";

type Kind = { id: number; name: string; image_url: string | null };
type Seat = { slot: number; liked: number[] };

export default function LikesPicker({
  guest,
  joined,
  fromProfile,
  partnerName: pn = "상대",
  kinds,
  me,
  partner,
}: {
  guest: boolean;
  joined?: boolean;
  fromProfile?: boolean;
  partnerName?: string;
  kinds: Kind[]; me: Seat; partner: Seat & { locked: boolean } }) {
  const router = useRouter();
  const [who, setWho] = useState<"me" | "you">("me");
  const [mine, setMine] = useState(new Set(me.liked));
  const [theirs, setTheirs] = useState(new Set(partner.liked));
  const [skipPartner, setSkipPartner] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const cur = who === "me" ? mine : theirs;
  const readOnly = who === "you" && partner.locked;

  function toggle(id: number) {
    if (readOnly) return;
    const next = new Set(cur);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    if (who === "me") setMine(next);
    else setTheirs(next);
  }

  async function save() {
    // 비회원(S3) : 쿠키에만 저장
    if (guest) {
      const g = readGuest() ?? emptyGuest();
      writeGuest({ ...g, me: { ...g.me, liked: [...mine] }, you: { ...g.you, liked: skipPartner ? [] : [...theirs] }, skipPartner });
      router.push("/onboarding/avoid");
      router.refresh();
      return;
    }
    setSaving(true);
    setError("");
    const supabase = createClient();
    const r1 = await supabase.rpc("save_liked_kinds", { p_slot: me.slot, p_ids: [...mine] });
    const r2 = skipPartner || partner.locked ? { error: null } : await supabase.rpc("save_liked_kinds", { p_slot: partner.slot, p_ids: [...theirs] });
    setSaving(false);
    if (r1.error || r2.error) {
      setError("저장하지 못했어요. 다시 시도해 주세요");
      return;
    }
    router.push("/onboarding/avoid" + (joined ? "?joined=1" : fromProfile ? "?from=profile" : ""));
    router.refresh();
  }

  return (
    <>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {joined && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">{josa(pn, "이", "가")} 적어 둔 내 칸이에요. 맞는지 확인하고 고쳐 주세요</p>}
        <p className="text-sm font-semibold">자주 먹고 좋아하는 메뉴를 5개 안팎으로 골라 주세요</p>
        <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1 text-xs">
          {(["me", "you"] as const).map((w) => (
            <button
              key={w}
              onClick={() => setWho(w)}
              className={"rounded-md py-1.5 " + (who === w ? "bg-white font-semibold text-neutral-900 shadow-sm" : "text-neutral-500")}
            >
              {w === "me" ? `나 (${mine.size})` : `${pn} (${theirs.size})`}
            </button>
          ))}
        </div>

        {readOnly && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">{josa(pn, "이", "가")} 직접 고른 칸이라 보기만 할 수 있어요</p>}

        {who === "you" && skipPartner ? (
          <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">상대 칸은 나중에 채워요. 상대가 들어와서 직접 골라도 돼요</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {kinds.map((k) => {
              const on = cur.has(k.id);
              return (
                <button key={k.id} onClick={() => toggle(k.id)} className="text-left" disabled={readOnly}>
                  <div className={"relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-neutral-100 " + (on ? "ring-2 ring-neutral-800" : "")}>
                    {k.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={k.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    ) : (
                      <span className="px-1 text-center text-xs text-neutral-500">{k.name}</span>
                    )}
                    {on && <div className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-800 text-[11px] text-white">✓</div>}
                  </div>
                  <p className={"mt-1 text-xs " + (on ? "font-semibold text-neutral-900" : "text-neutral-600")}>{k.name}</p>
                </button>
              );
            })}
          </div>
        )}

        {!partner.locked && (
          <label className="flex items-center gap-2 text-xs text-neutral-500">
            <input type="checkbox" checked={skipPartner} onChange={(e) => setSkipPartner(e.target.checked)} /> 상대 칸은 나중에 (상대가 들어와서 직접 적어도 돼요)
          </label>
        )}
        {error && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">{error}</p>}
      </div>
      <div className="p-4">
        <Btn onClick={save} disabled={saving || mine.size === 0}>
          {saving ? "저장 중…" : "다음"}
        </Btn>
      </div>
    </>
  );
}
