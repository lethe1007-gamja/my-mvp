"use client";
// S13·S15·S20·S21 : 후보 목록 (주말 / 오늘 저녁 같이 씀). 오른쪽 동그라미로 최대 3개 고르기 → [바로 정하기] / [N개 물어보기]
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import type { Candidate } from "@/utils/recommend";
import LoginSheet from "@/components/LoginSheet";

const MAX = 3;
export type Asked = { token: string; names: string[]; likedIds: number[]; answer: { allBad: boolean; liked: string[] } | null };
export type Decided = { itemId: string; id: number; name: string; servings: number | null; stored: number | null; done: boolean };
const TEXT = {
  weekend: { top: "이번 주말 추천", decided: "이번 주말 결정 메뉴", asked: "물어본 주말 메뉴", empty: "두 사람에게 맞는 주말 메뉴가 아직 없어요", ask: "이번 주말 뭐 만들까?", done: "이번 주말 메뉴를 정했어요", max: "주말 메뉴는 3개까지 정할 수 있어요" },
  today: { top: "오늘의 추천", decided: "오늘 저녁 결정 메뉴", asked: "물어본 오늘 저녁", empty: "두 사람에게 맞는 오늘 저녁 메뉴가 아직 없어요", ask: "오늘 저녁 뭐 먹을까?", done: "오늘 저녁 메뉴를 정했어요", max: "오늘 저녁 메뉴는 3개까지 정할 수 있어요" },
} as const;
const askUrl = (token: string) => `${window.location.origin}/ask/${token}`;

export default function CandidateList({ tab, list, asked, decided, guest = false }: { tab: "weekend" | "today"; list: Candidate[]; asked: Asked | null; decided: Decided[]; guest?: boolean }) {
  const T = TEXT[tab];
  const router = useRouter();
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [loginReason, setLoginReason] = useState<string | null>(null); // 비회원(S3) : 로그인 필요 시트

  function flash(text: string) {
    setMsg(text);
    setTimeout(() => setMsg(""), 2500);
  }

  const room = MAX - decided.length; // 더 정할 수 있는 수

  function toggle(id: number) {
    if (picked.includes(id)) setPicked(picked.filter((p) => p !== id));
    else if (decided.length > 0 && picked.length >= room) flash(T.max);
    else if (picked.length >= MAX) flash("후보는 3개까지 고를 수 있어요");
    else setPicked([...picked, id]);
  }

  // 물어보기 만들고 보내기 (how : 휴대폰 공유 창 또는 링크 복사)
  async function send(how: "share" | "copy") {
    setBusy(true);
    const { data: token, error } = await createClient().rpc("create_ask", { p_tab: tab, p_recipe_ids: picked });
    if (error || !token) {
      setBusy(false);
      flash("보내지 못했어요. 다시 시도해 주세요");
      return;
    }
    const url = askUrl(token as string);
    const names = list.filter((r) => picked.includes(r.id)).map((r) => r.name);
    const text = `${T.ask} ${names.join(", ")} 중에 골라 줘`;
    try {
      if (how === "share" && navigator.share) await navigator.share({ text, url });
      else await navigator.clipboard.writeText(url);
    } catch {
      // 공유 창을 닫은 경우 : 물어보기는 이미 만들어짐
    }
    setBusy(false);
    setSheet(false);
    setPicked([]);
    flash(how === "copy" || !navigator.share ? "링크를 복사했어요 · 답이 오면 알려 드려요" : "물어봤어요 · 답이 오면 알려 드려요");
    router.refresh();
  }

  // 정하기 (바로 정하기 / 답 카드의 이걸로 정하기)
  async function decide(ids: number[]) {
    if (guest) return setLoginReason("메뉴를 정하려면 로그인이 필요해요");
    setBusy(true);
    const { error } = await createClient().rpc(tab === "weekend" ? "decide_weekend" : "decide_tonight", { p_recipe_ids: ids });
    setBusy(false);
    if (error) {
      flash(error.message.includes("3개") ? T.max : "정하지 못했어요. 다시 시도해 주세요");
      return;
    }
    setPicked([]);
    flash(T.done);
    router.refresh();
  }

  async function copyAgain(token: string) {
    await navigator.clipboard.writeText(askUrl(token));
    flash("링크를 복사했어요");
  }

  return (
    <div className="space-y-3 pb-24">
      {decided.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-neutral-500">{T.decided} {decided.length}개</p>
            <Link href={`/shopping?tab=${tab}`} className="rounded-full border border-neutral-300 px-3 py-1 text-xs">
              장보기
            </Link>
          </div>
          {decided.map((d) =>
            tab === "weekend" ? (
              <DecidedCard key={d.itemId} d={d} onSaved={(t) => { flash(t); router.refresh(); }} />
            ) : (
              <Link key={d.itemId} href={`/recipes/${d.id}`} className="block rounded-xl bg-neutral-900 p-3 text-sm font-semibold text-white">
                {d.name}
              </Link>
            ),
          )}
          {room > 0 && <p className="text-[11px] text-neutral-400">아래에서 {room}개 더 정할 수 있어요</p>}
        </div>
      )}

      {asked && (
        <div className="space-y-2 rounded-xl border border-neutral-900 p-3">
          <p className="text-xs text-neutral-500">{T.asked}</p>
          {asked.answer ? (
            <>
              <p className="text-sm font-semibold">
                {asked.answer.allBad ? "상대가 다 별로래요" : `상대가 ${asked.answer.liked.join(", ")}를 골랐어요`}
              </p>
              <p className="text-xs text-neutral-600">보낸 후보 : {asked.names.join(" · ")}</p>
              {!asked.answer.allBad && asked.likedIds.length > 0 && (
                <button
                  disabled={busy}
                  onClick={() => decide(asked.likedIds)}
                  className="w-full rounded-xl bg-neutral-900 py-2.5 text-sm font-semibold text-white disabled:bg-neutral-300"
                >
                  이걸로 정하기
                </button>
              )}
            </>
          ) : (
            <>
              <p className="text-sm font-semibold">상대가 고르는 중…</p>
              <p className="text-xs text-neutral-600">{asked.names.join(" · ")}</p>
              <button onClick={() => copyAgain(asked.token)} className="text-xs text-neutral-500 underline">
                링크 다시 복사
              </button>
            </>
          )}
        </div>
      )}

      {list.length === 0 ? (
        <p className="rounded-lg bg-neutral-100 p-4 text-sm text-neutral-500">{T.empty}</p>
      ) : (
        <ul className="space-y-2">
          {list.map((r) => {
            const on = picked.includes(r.id);
            return (
              <li key={r.id} className={"flex items-center gap-3 rounded-xl border p-3 " + (on ? "border-neutral-900" : "border-neutral-200")}>
                <Link href={`/recipes/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100 text-[10px] text-neutral-400">
                    {r.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.image_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="px-1 text-center">{r.name}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {r.recommended && <span className="mb-1 inline-block rounded bg-neutral-900 px-1.5 py-0.5 text-[10px] text-white">{T.top}</span>}
                    <p className="truncate text-sm font-semibold">{r.name}</p>
                    <p className="text-xs text-neutral-500">{[r.minutes && `${r.minutes}분`, r.servings && `${r.servings}번 먹을 양`].filter(Boolean).join(" · ")}</p>
                  </div>
                </Link>
                <button
                  onClick={() => toggle(r.id)}
                  aria-label={on ? "후보에서 빼기" : "후보로 고르기"}
                  className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs " + (on ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 text-transparent")}
                >
                  ✓
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {picked.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 mx-auto grid max-w-sm grid-cols-2 gap-2 bg-white p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
          <button disabled={busy} onClick={() => decide(picked)} className="rounded-xl border border-neutral-300 py-3 text-sm font-semibold disabled:text-neutral-300">
            바로 정하기
          </button>
          <button disabled={busy} onClick={() => (guest ? setLoginReason("상대에게 물어보려면 로그인이 필요해요") : setSheet(true))} className="rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white disabled:bg-neutral-300">
            {picked.length}개 물어보기
          </button>
        </div>
      )}

      {sheet && (
        <div className="fixed inset-0 z-10 flex items-end bg-black/30" onClick={() => !busy && setSheet(false)}>
          <div className="mx-auto w-full max-w-sm space-y-2 rounded-t-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <p className="pb-1 text-sm font-semibold">어떻게 보낼까요?</p>
            <button disabled={busy} onClick={() => send("share")} className="w-full rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white disabled:bg-neutral-300">
              카카오톡·메신저로 보내기
            </button>
            <button disabled={busy} onClick={() => send("copy")} className="w-full rounded-xl border border-neutral-300 py-3 text-sm font-semibold disabled:text-neutral-300">
              링크 복사
            </button>
            <button disabled={busy} onClick={() => setSheet(false)} className="w-full py-2 text-xs text-neutral-500">
              취소
            </button>
          </div>
        </div>
      )}

      <LoginSheet reason={loginReason} onClose={() => setLoginReason(null)} />

      {msg && <div className="fixed inset-x-0 bottom-24 mx-auto w-fit rounded-full bg-neutral-900 px-4 py-2 text-xs text-white">{msg}</div>}
    </div>
  );
}

// S18 : 결정 메뉴 카드. 아직 안 만들었으면 "몇 번 먹을 만큼 담아 뒀어요?" −/+ [완료], 완료했으면 담아 둔 번 수와 [고치기]
function DecidedCard({ d, onSaved }: { d: Decided; onSaved: (msg: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [count, setCount] = useState(d.stored ?? d.servings ?? 3);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    const { error } = await createClient().rpc("finish_prep_item", { p_item_id: d.itemId, p_count: count });
    setBusy(false);
    if (error) return onSaved("저장하지 못했어요. 다시 시도해 주세요");
    setEditing(false);
    onSaved(d.done ? "담아 둔 번 수를 고쳤어요" : `${d.name} ${count}번 담아 뒀어요`);
  }

  const open = !d.done || editing;
  return (
    <div className="space-y-2 rounded-xl bg-neutral-900 p-3 text-white">
      <div className="flex items-center justify-between">
        <Link href={`/recipes/${d.id}`} className="text-sm font-semibold underline-offset-2 hover:underline">
          {d.name}
        </Link>
        {d.done && !editing && (
          <button onClick={() => setEditing(true)} className="text-xs text-neutral-300 underline">
            고치기
          </button>
        )}
      </div>
      {open ? (
        <>
          <p className="text-xs text-neutral-300">{d.done ? "담아 둔 번 수 고치기" : "다 만들었으면 몇 번 먹을 만큼 담아 뒀어요?"}</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setCount(Math.max(0, count - 1))} className="h-8 w-8 rounded-full bg-white/15 text-sm">
              −
            </button>
            <span className="w-12 text-center text-sm font-semibold">{count}번</span>
            <button onClick={() => setCount(Math.min(20, count + 1))} className="h-8 w-8 rounded-full bg-white/15 text-sm">
              +
            </button>
            <button disabled={busy} onClick={save} className="ml-auto rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 disabled:opacity-50">
              {d.done ? "저장" : "완료"}
            </button>
          </div>
        </>
      ) : (
        <p className="text-xs text-neutral-300">담아 둔 {d.stored ?? 0}번</p>
      )}
    </div>
  );
}