"use client";
// S4 : 한 사람씩 차례로 (나 → 상대) 메뉴 카드 여러 개 선택, 마지막 [다음]에서 자리별 저장
// 2026-12-16 탭([나 | 상대])을 없애고 두 단계로 바꿈 (A안 비교 후 C 선택)
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn, Progress } from "@/components/ui";
import { emptyGuest, readGuest, writeGuest } from "@/utils/guest";
import { josa } from "@/utils/profile";
import { Check } from "lucide-react";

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
  const top = useRef<HTMLDivElement>(null);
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

  function go(next: "me" | "you") {
    setWho(next);
    top.current?.scrollTo({ top: 0 });
  }

  // skipPartner : "상대 칸은 나중에"를 눌러 바로 저장할 때 true
  async function save(skipPartner: boolean) {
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

  const onMe = who === "me";
  const pnTopic = josa(pn, "은", "는");

  return (
    <>
      <div ref={top} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <Progress step={onMe ? 1 : 2} total={2} />
        {joined && onMe && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">{josa(pn, "이", "가")} 적어 둔 내 칸이에요. 맞는지 확인하고 고쳐 주세요</p>}
        <div className="pt-1">
          <p className="text-xs text-gray-600">{onMe ? "나의 입맛" : `${pn}의 입맛`}</p>
          <h2 className="mt-1 text-lg font-semibold leading-snug">{onMe ? "나는 어떤 메뉴를 자주 먹나요?" : `${pnTopic} 어떤 메뉴를 자주 먹나요?`}</h2>
          <p className="mt-1.5 text-sm text-gray-600">
            5개 안팎으로 골라 주세요 · {cur.size}개 골랐어요
          </p>
        </div>

        {readOnly && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">{josa(pn, "이", "가")} 직접 고른 칸이라 보기만 할 수 있어요</p>}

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
                  {on && <div className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-800 text-white"><Check size={14} aria-hidden /></div>}
                </div>
                <p className={"mt-1 text-xs " + (on ? "font-semibold text-neutral-900" : "text-neutral-600")}>{k.name}</p>
              </button>
            );
          })}
        </div>

        {!partner.locked && (
          <button type="button" onClick={() => save(true)} disabled={saving || mine.size === 0} className="text-xs text-gray-600 underline disabled:opacity-40">
            {pn} 칸은 나중에 채울게요 ({josa(pn, "이", "가")} 들어와서 직접 적어도 돼요)
          </button>
        )}
        {error && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600">{error}</p>}
      </div>
      <div className="space-y-3 p-4">
        {onMe ? (
          <Btn onClick={() => go("you")} disabled={mine.size === 0}>
            다음 : {pn} 차례
          </Btn>
        ) : (
          <>
            <Btn onClick={() => save(false)} disabled={saving || mine.size === 0}>
              {saving ? "저장 중…" : "다음"}
            </Btn>
            <Btn ghost onClick={() => go("me")} disabled={saving}>
              이전 : 내 입맛 다시 보기
            </Btn>
          </>
        )}
      </div>
    </>
  );
}
