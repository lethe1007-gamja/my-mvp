"use client";
// S7 : [들어가기] → 빈자리에 내 계정 연결 → 상대가 적어 둔 내 칸 확인(온보딩)
// [취소] → 혼자 쓰는 우리 집을 새로 만들고 온보딩
// 비회원으로 고른 "나" 입맛이 있으면 내 자리에 넣고 쿠키는 지움 (A3, 본인 입력 우선 A2)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Btn } from "@/components/ui";
import { GUEST_COOKIE, readGuest } from "@/utils/guest";

const FAIL: Record<string, string> = {
  wrong: "코드를 다시 확인해 주세요",
  expired: "기간이 지난 코드예요 · 짝꿍에게 새 코드를 받아 주세요",
  full: "이 우리 집은 이미 2명이에요",
  has_home: "이미 내 우리 집이 있어요",
  has_partner: "지금 우리 집에 짝꿍이 있어서 옮길 수 없어요",
};

export default function JoinActions({ code, move = false }: { code: string; move?: boolean }) {
  const router = useRouter();
  // busy : 누른 버튼을 기억 → 그 버튼만 빛줄기 로딩, 다른 버튼은 회색 없이 모양 그대로 두고 누르는 것만 막음 (12-18)
  const [busy, setBusy] = useState<false | "join" | "cancel">(false);
  const [error, setError] = useState("");

  async function join() {
    setBusy("join");
    setError("");
    const supabase = createClient();
    const { data, error: e } = await supabase.rpc("join_household", { p_code: code, p_move: move });
    if (e || (data !== "ok" && data !== "already")) {
      setBusy(false);
      setError(FAIL[data as string] ?? "들어가지 못했어요. 다시 시도해 주세요");
      return;
    }
    const g = readGuest();
    if (g && g.me.liked.length > 0) {
      const { data: seat } = await supabase.from("seats").select("slot").eq("user_id", (await supabase.auth.getUser()).data.user?.id ?? "").maybeSingle();
      if (seat) {
        await supabase.rpc("save_liked_kinds", { p_slot: seat.slot, p_ids: g.me.liked });
        await supabase.rpc("save_avoid", { p_slot: seat.slot, p_avoid_ids: g.me.avoid, p_allergens: g.me.allergens });
      }
    }
    document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0`;
    router.push("/onboarding/likes?joined=1");
    router.refresh();
  }

  async function cancel() {
    setBusy("cancel");
    if (move) {
      router.push("/home");
      router.refresh();
      return;
    }
    await createClient().rpc("ensure_household");
    router.push("/onboarding/likes");
    router.refresh();
  }

  return (
    <div className="space-y-2">
      {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      <Btn onClick={() => !busy && join()} loading={busy === "join"}>
        들어가기
      </Btn>
      <Btn ghost onClick={() => !busy && cancel()} loading={busy === "cancel"}>
        {move ? "취소" : "취소하고 혼자 시작하기"}
      </Btn>
    </div>
  );
}
