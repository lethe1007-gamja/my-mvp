"use client";
// S13·S15·S18·S20·S21 : 홈 탭 본문 (와이어프레임 home). 주말 / 오늘 저녁 같이 씀
// 후보 오른쪽 동그라미로 최대 3개 고르기 → [바로 정하기] / [N개 물어보기]
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import type { Candidate } from "@/utils/recommend";
import { askedToast, hadLastRoundChecks } from "@/utils/toasts";
import { josa } from "@/utils/profile";
import { recipeTags, type RecipeInfo } from "@/utils/recipeTags";
import LoginSheet from "@/components/LoginSheet";
import ShareSheet, { type ShareTarget } from "@/components/ShareSheet";
import ShoppingSheet from "@/components/ShoppingSheet";
import { Arrow, Btn, Card, Sheet, Stepper, Tags, Thumb, Tick, Toast, SheetHeader } from "@/components/ui";
import { Check, ThumbsUp, X, BookOpen, ChevronRight, Share, ShoppingBasket, Copy } from "lucide-react";
import { smallImg } from "@/utils/thumbs";
import { ASK_THUMB, askStep, askThumbsWidth } from "@/utils/askThumbs";

const MAX = 3;
type Tab = "weekend" | "today";
export type Asked = { token: string; items: { id: number; name: string; image_url?: string | null }[]; likedIds: number[]; answer: { allBad: boolean } | null };
export type Decided = RecipeInfo & { itemId: string; id: number; name: string; image_url: string | null; stored: number | null; eaten: number; done: boolean };

const TEXT = {
  weekend: {
    label: "주말 밀프렙",
    top: "이번 주말 추천",
    asked: "짝꿍에게 물어본 주말 메뉴",
    ask: "이번 주말 뭐 만들까?",
    done: "이번 주말 메뉴를 정했어요",
    max: "주말 메뉴는 3개까지 정할 수 있어요",
    title: "이번 주말에 넉넉히 만들 메뉴",
    sub: "1시간 남짓이면 만들고, 소분해 얼려 두면 평일 저녁 해결", // 작성자 문구 (12-16). 12-19 : 2배로 늘린 레시피가 70~75분이라 "남짓" 더함. 고르는 법은 고르면 아래 [바로 정하기 / 물어보기]가 나와서 뺌
    empty: "입맛에 맞는 주말 메뉴가 아직 없어요 · 못 먹는 것을 줄이면 더 보여요",
  },
  today: {
    label: "오늘 저녁",
    top: "오늘의 추천",
    asked: "짝꿍에게 물어본 오늘 저녁",
    ask: "오늘 저녁 뭐 먹을까?",
    done: "오늘 저녁 메뉴를 정했어요",
    max: "오늘 저녁 메뉴는 3개까지 정할 수 있어요",
    title: "오늘은 간단하게",
    sub: "퇴근하고도 부담 없이, 간편하게 해 먹어요", // 12-24 작성자 : 시간 제한(30분) 약속을 빼고 간편함으로 (이전 "30분, 냄비나 팬 하나면 오늘 저녁 끝")
    empty: "입맛에 맞는 오늘 저녁 메뉴가 아직 없어요 · 못 먹는 것을 줄이면 더 보여요",
  },
} as const;
const askUrl = (token: string) => `${window.location.origin}/ask/${token}`;

export default function CandidateList({
  tab,
  list,
  asked,
  decided,
  guest = false,
  dateLabel = "",
  hasFrozen = false,
  partner = "짝꿍",
  debug = false,
}: {
  tab: Tab;
  list: Candidate[];
  asked: Asked | null;
  decided: Decided[];
  guest?: boolean;
  dateLabel?: string;
  hasFrozen?: boolean;
  partner?: string;
  debug?: boolean;
}) {
  const T = TEXT[tab];
  const router = useRouter();
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  // 장보기 시트 (12-18 : 따로 열리는 화면 대신)
  const [shop, setShop] = useState<"today" | "weekend" | null>(null);
  const [busy, setBusy] = useState(false);
  // 물어보기 창에서 누른 버튼("share"·"copy") : 그 버튼만 빛줄기 로딩, 다른 버튼은 모양 그대로 두고 누르는 것만 막음 (12-18)
  const [sending, setSending] = useState<"share" | "copy" | null>(null);
  // [바로 정하기]·[이걸로 정하기]를 누른 동안 : 그 버튼만 빛줄기 로딩, 옆 [물어보기]는 회색 없이 누르는 것만 막음 (12-18)
  const [deciding, setDeciding] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const [share, setShare] = useState<ShareTarget | null>(null); // S23 : 결정 메뉴 공유
  const [swap, setSwap] = useState<Decided | null>(null); // S16 : 다른 메뉴로 바꿀 주말 결정 메뉴
  const [full, setFull] = useState<number | null>(null); // S16 : 오늘 저녁 3개가 찼을 때 더 고른 메뉴 → 교체 팝업
  const [loginReason, setLoginReason] = useState<string | null>(null); // 비회원(S3) : 로그인 필요 시트

  // 토스트 (B8) : 보통 2.5초, 되돌리기가 있으면 5초
  function flash(text: string, undo?: () => void) {
    const t = { text, undo };
    setToast(t);
    setTimeout(() => setToast((cur) => (cur === t ? null : cur)), undo ? 5000 : 2500);
  }

  // S16 : [×] 빼기 → "OO을 뺐어요 · 되돌리기" (뺀 메뉴와 버린 장보기 체크를 다시 넣음)
  async function remove(d: Decided) {
    setBusy(true);
    const supabase = createClient();
    const { data: gone, error } = await supabase.rpc("remove_decided", { p_tab: tab, p_id: d.itemId });
    setBusy(false);
    if (error) return flash("빼지 못했어요. 다시 시도해 주세요");
    router.refresh();
    flash(`${josa(d.name, "을", "를")} 뺐어요`, async () => {
      setToast(null);
      const { error: e2 } = await supabase.rpc("restore_decided", { p_tab: tab, p_id: d.itemId, p_recipe_id: d.id, p_checks: gone ?? [] });
      router.refresh();
      flash(e2 ? "되돌리지 못했어요" : "되돌렸어요");
    });
  }

  // S16 : 주말 결정 메뉴를 다른 메뉴로 바꾸기 (겹치는 재료의 장보기 체크는 남김, B6)
  async function swapTo(d: Decided, r: Candidate) {
    setBusy(true);
    const { data: kept, error } = await createClient().rpc("swap_prep_item", { p_item_id: d.itemId, p_recipe_id: r.id });
    setBusy(false);
    setSwap(null);
    if (error) return flash("바꾸지 못했어요. 다시 시도해 주세요");
    router.refresh();
    flash(`${d.name} → ${josa(r.name, "으로", "로")} 바꿨어요` + ((kept as number) > 0 ? ` · 겹치는 재료 ${kept}개는 체크를 남겼어요` : ""));
  }

  // S16 : 오늘 저녁 3개가 찬 상태에서 더 고르면 [빼고 교체] / [지금대로 두기]
  async function replaceWith(out: Decided, inId: number) {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.rpc("remove_decided", { p_tab: "today", p_id: out.itemId });
    const { error: e2 } = error ? { error } : await supabase.rpc("decide_tonight", { p_recipe_ids: [inId] });
    setBusy(false);
    setFull(null);
    router.refresh();
    flash(e2 ? "바꾸지 못했어요. 다시 시도해 주세요" : `${josa(out.name, "을", "를")} 빼고 ${josa(list.find((r) => r.id === inId)?.name ?? "메뉴", "으로", "로")} 정했어요`);
  }

  const room = MAX - decided.length; // 더 정할 수 있는 수

  function toggle(id: number) {
    if (picked.includes(id)) setPicked(picked.filter((p) => p !== id));
    else if (tab === "today" && !guest && room <= 0) setFull(id); // 3개가 찼으면 교체 팝업 (PRD)
    else if (decided.length > 0 && picked.length >= room) flash(T.max);
    else if (picked.length >= MAX) flash("후보는 3개까지 고를 수 있어요");
    else setPicked([...picked, id]);
  }

  // 물어보기 만들고 보내기 (how : 휴대폰 공유 창 또는 링크 복사)
  async function send(how: "share" | "copy") {
    setBusy(true);
    setSending(how);
    const { data: token, error } = await createClient().rpc("create_ask", { p_tab: tab, p_recipe_ids: picked });
    if (error || !token) {
      setBusy(false);
      setSending(null);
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
    setSending(null);
    setSheet(false);
    setPicked([]);
    flash(askedToast(how === "copy" || !navigator.share, asked !== null)); // asked : 이 탭에 열려 있던 물어보기 (새로 물으면 닫힘, B3)
    router.refresh();
  }

  // 정하기 (바로 정하기 / 답 카드의 이걸로 정하기)
  async function decide(ids: number[]) {
    if (guest) return setLoginReason("메뉴를 정하려면 비회원으로 계속해 주세요");
    setBusy(true);
    setDeciding(true);
    const supabase = createClient();
    const { error } = await supabase.rpc(tab === "weekend" ? "decide_weekend" : "decide_tonight", { p_recipe_ids: ids });
    setBusy(false);
    setDeciding(false);
    if (error) {
      flash(error.message.includes("3개") ? T.max : "정하지 못했어요. 다시 시도해 주세요");
      return;
    }
    setPicked([]);
    // 이번 주 첫 결정이면 지난 회차 장보기 체크는 새 목록에서 안 보임 (B6·B8)
    const cleared = tab === "weekend" && decided.length === 0 && (await hadLastRoundChecks(supabase));
    // 와이어프레임 문구 : 이미 정한 메뉴가 있으면 "더했어요", 주말에 여러 개를 한꺼번에 정하면 "N개로 정했어요 · 각각 적은 양"
    const text =
      tab === "today" && decided.length > 0
        ? "결정 메뉴에 더했어요"
        : tab === "weekend" && decided.length > 0
          ? `${list.find((r) => r.id === ids[0])?.name ?? "메뉴"}도 만들어요 · 각각 적은 양`
          : tab === "weekend" && ids.length > 1
            ? `${ids.length}개로 정했어요 · 각각 적은 양`
            : T.done;
    flash(cleared ? `${text} · 지난 장보기 체크를 비웠어요` : text);
    router.refresh();
  }

  // 물어보기 취소 (12-19 작성자) : 짝꿍 링크도 닫힘. 한 번 더 확인받고 닫음
  const [cancelAsk, setCancelAsk] = useState(false);
  async function doCancelAsk() {
    setBusy(true);
    const { error } = await createClient().rpc("cancel_ask", { p_tab: tab });
    setBusy(false);
    setCancelAsk(false);
    if (error) return flash("취소하지 못했어요. 다시 시도해 주세요");
    flash("물어보기를 취소했어요");
    router.refresh();
  }

  async function copyAgain(token: string) {
    await navigator.clipboard.writeText(askUrl(token));
    flash("링크를 복사했어요");
  }

  const weekendDecided = tab === "weekend" && decided.length > 0;
  const allDone = weekendDecided && decided.every((d) => d.done);
  // 후보 목록은 두 탭 모두 늘 보임. 짝꿍이 고르는 중에도 (12-19 작성자, 예전엔 주말만 [답 받았어요 · 내가 고르기]를 눌러야 보였음)

  // ---------- 조각 ----------
  // 물어본 메뉴 카드 (12-18 정리 : 정한 메뉴 카드와 같은 머리 13px 회색 + 17px Bold, 줄은 구분선 목록, 짝꿍이 고른 메뉴는 브랜드 알약)
  const askedCard = asked && (
    // 짝꿍이 고르는 중(답 전)이면 옅은 점선 테두리 : 아직 안 정해진 기다리는 상태를 아래 후보 카드와 구분 (12-19 작성자)
    <div
      className={"relative mb-7 rounded-card bg-white px-5 pb-4 pt-4" + (asked.answer ? "" : " border-[1.5px] border-dashed border-gray-300")}
      style={asked.answer ? undefined : { paddingRight: 20 + askThumbsWidth(asked.items.length) + 16 }}
    >
      <p className="text-[13px] text-gray-500">{T.asked.replace("짝꿍", partner)}</p>
      {asked.answer ? (
        <>
          <h2 className="text-[17px] font-bold tracking-[-0.02em]">
            {asked.answer.allBad ? `${josa(partner, "은", "는")} 다 별로래요` : `${josa(partner, "이", "가")} ${asked.likedIds.length}개 골랐어요`}
          </h2>
          {asked.answer.allBad && <p className="mt-0.5 text-[13px] text-gray-500">아래에서 다른 걸 골라 볼까요?</p>}
          <ul className="mt-2 divide-y divide-gray-100">
            {asked.items.map((it) => {
              const ok = asked.likedIds.includes(it.id);
              return (
                <li key={it.id}>
                  <Link href={`/recipes/${it.id}`} className="press flex items-center gap-2 py-3">
                    <span className={"min-w-0 flex-1 truncate text-[15px] " + (ok ? "font-semibold text-gray-900" : "text-gray-400")}>{it.name}</span>
                    {ok && (
                      <span className="flex shrink-0 items-center gap-1 tag-pill rounded-full bg-brand-soft px-2 py-0.5 text-[12px] font-semibold text-brand-ink">
                        <ThumbsUp size={12} aria-hidden />
                        {partner}
                      </span>
                    )}
                    <span className="flex shrink-0 items-center text-[13px] text-gray-500">
                      레시피
                      <ChevronRight size={16} className="text-gray-400" aria-hidden />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {!asked.answer.allBad && asked.likedIds.length > 0 && (
            <div className="mt-2">
              <Btn loading={deciding} onClick={() => !busy && decide(asked.likedIds)}>
                {asked.likedIds.length > 1 ? `${asked.likedIds.length}개 다 이걸로 정하기` : "이걸로 정하기"}
              </Btn>
            </div>
          )}
        </>
      ) : (
        <>
          <h2 className="text-[17px] font-bold tracking-[-0.02em]">{tab === "weekend" ? `${josa(partner, "이", "가")} 고르는 중이에요` : `답 기다리는 중 · ${asked.items.length}개`}</h2>
          <p className="mt-0.5 break-keep text-[13px] text-gray-500">{asked.items.map((i) => i.name).join(" · ")}</p>
          <AskThumbs items={asked.items.map((it) => ({ ...it, image_url: it.image_url ?? list.find((r) => r.id === it.id)?.image_url ?? null }))} />
          {cancelAsk ? (
            // 취소 확인 : 짝꿍이 링크를 열면 닫힌 질문으로 보임
            <div className="mt-3">
              <p className="text-[13px] font-semibold text-gray-900">물어보기를 취소할까요?</p>
              <p className="mt-0.5 text-[12px] text-gray-500">{partner}에게 보낸 링크도 닫혀요</p>
              <div className="mt-2 flex items-center gap-2">
                <button disabled={busy} className="press flex h-9 items-center rounded-full bg-gray-900 px-3.5 text-[13px] font-semibold text-white disabled:opacity-50" onClick={doCancelAsk}>
                  취소하기
                </button>
                <button className="press flex h-9 items-center rounded-full bg-gray-100 px-3.5 text-[13px] font-semibold text-gray-900" onClick={() => setCancelAsk(false)}>
                  그대로 두기
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-2">
              <button className="press flex h-9 items-center gap-1.5 rounded-full bg-gray-100 px-3.5 text-[13px] font-semibold text-gray-900" onClick={() => copyAgain(asked.token)}>
                <Copy size={15} strokeWidth={2} aria-hidden />
                링크 다시 복사
              </button>
              <button className="press flex h-9 items-center px-1.5 text-[13px] font-semibold text-gray-500" onClick={() => setCancelAsk(true)}>
                취소
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  const listBlock = (
    <>
      <div>
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-semibold">{tab === "today" && hasFrozen ? "아니면 간단하게" : T.title}</p>
          <p className="text-xs text-gray-500">{list.length}개</p>
        </div>
        <p className="mt-0.5 text-xs text-gray-500">{T.sub}</p>
      </div>
      {list.length === 0 && <p className="rounded-card bg-white px-5 py-6 text-center text-[13px] text-gray-500">{T.empty}</p>}
      {tab === "weekend" && <WeekendGrid list={list} picked={picked} toggle={toggle} debug={debug} />}
      {tab === "today" && list.map((r) => {
        const on = picked.includes(r.id);
        // 오늘 저녁 후보 카드 (12-18 작성자 : 팥스프 시험안을 전체에) : 카드 누르기 = 담기(오른쪽 동그라미는 담긴 상태 표시), 레시피는 조리시간 알약 밑 "📖 레시피 보기" 글자 링크로만
        // "오늘의 추천" 태그는 카드 왼쪽 위(카드 가장자리에서 위·왼쪽 12px, 사진 위에 겹침). 5초 테스트 "레시피 보기·담기 영역이 헷갈림"에서 출발
        // 여백 위아래 12px · 좌우 20px, 사진 120px, 사진과 글자 사이 12px (12-17 작성자)
        return (
          <Card key={r.id} selected={on} pad="px-5 py-3" onClick={() => toggle(r.id)} className="relative">
            {r.recommended && !weekendDecided && <span className="absolute left-3 top-3 z-10 tag-pill rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">{T.top}</span>}
            <div className="flex items-center gap-3">
              <Thumb src={r.image_url} name={r.name} size="h-[120px] w-[120px]" />
              {/* 글자 영역은 사진 높이 가운데 정렬. 아래 여백이 위보다 넓어 보여서 위에 12px을 더해 글자 묶음을 6px 아래로 (아래 여백 6px 줄어듦, 12-18 작성자 : 4px → 2px 더) */}
              <div className="min-w-0 flex-1 pt-3">
                {/* 멘트는 한 줄, 넘치면 … (12-17 작성자) */}
                {r.ment && !weekendDecided && <p className="truncate text-[12px] text-gray-600">{r.ment}</p>}
                <p className="text-[16px] font-semibold">{r.name}</p>
                <Tags items={recipeTags(tab === "today" ? { ...r, servings: null } : r)} small /> {/* 12-19 작성자 : 오늘 저녁은 늘 1번이라 분량 태그 뺌 (새 레시피에만 붙어 들쭉날쭉) */}
                {/* 레시피 링크 : 앞에 책 아이콘 + "레시피 보기" (12-18 작성자 : 오른쪽 화살표 대신). 누르는 영역은 보이지 않는 after로 위아래·좌우 12px씩 넓힘(약 48px 높이) — 여백·모양은 그대로 (12-18 작성자). 알약과 사이 약 10px (12-18 작성자 : 여백 조금 더) */}
                <Link href={`/recipes/${r.id}`} onClick={(e) => e.stopPropagation()} className="relative -mb-1 mt-1.5 inline-flex items-center gap-1 py-1 text-[12px] font-semibold text-gray-600 after:absolute after:-inset-x-3 after:-inset-y-3 after:content-['']">
                  <BookOpen size={14} strokeWidth={2} aria-hidden />
                  레시피 보기
                </Link>
                {debug && <p className="mt-1 font-mono text-[11px] text-orange-600">{r.score}점 · {r.reasons.join(" · ") || "이유 없음"}</p>}
              </div>
              <span
                role="checkbox"
                aria-checked={on}
                aria-label={on ? "후보에서 빼기" : "후보로 고르기"}
                className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs " + (on ? "border-gray-900 bg-primary text-white" : "border-gray-300 bg-white text-gray-300")}
              >
                <Check size={16} aria-hidden />
              </span>
            </div>
          </Card>
        );
      })}
      {/* 목록 끝 : 마음에 드는 게 없을 때 제철식재료로 (12-16 작성자 요청) */}
      {list.length > 0 && (
        <Link href="/season" className="press flex flex-col items-center gap-1 py-6 text-center">
          <span className="text-[12px] text-gray-500">마음에 드는 메뉴가 없나요?</span>
          <span className="flex items-center text-[14px] font-semibold">지금 제철인 재료로 골라 보세요<Arrow /></span>
        </Link>
      )}
      {picked.length > 0 && (
        <div className="sticky -bottom-2 mx-auto grid w-full max-w-[320px] grid-cols-[auto_1fr] gap-2 pt-1">
          {/* 캡슐형 M 48px, 두 버튼 묶음 폭 320px 가운데 (12-16 작성자 결정). 탭바와 사이 약 12px (12-19 작성자 : 16px 내림, 예전 28px). 폭은 글자 긴 쪽이 더 길게 : [바로 정하기]는 글자에 맞춤, 나머지는 [N개 짝꿍에게 물어보기] (12-18 작성자) */}
          <Btn secondary pill fit size="md" loading={deciding} onClick={() => !busy && decide(picked)}>
            바로 정하기
          </Btn>
          <Btn pill size="md" onClick={() => !busy && (guest ? setLoginReason("짝꿍에게 물어보려면 비회원으로 계속해 주세요") : setSheet(true))}>
            {picked.length}개 짝꿍에게 물어보기
          </Btn>
        </div>
      )}
    </>
  );

  return (
    <div className="space-y-3">
      {/* 오늘 저녁 결정 메뉴 (그날만, B1) */}
      {/* 12-18 정리 (작성자 : 더 좋게) : 검정 테두리 없이 흰 카드, 위 "12/18(금) 오늘 저녁" 13px + "정한 메뉴 N개" 17px Bold, 오른쪽 공유(동그라미 아이콘)·장보기(검정 알약 + 바구니 아이콘)
          줄은 회색 칸 대신 구분선 목록(장보기 시트와 같은 결) : 사진 48px · 이름 15px · 태그 13px · › (줄 누르면 레시피), 오른쪽 × 빼기. 아래 안내는 한 줄로 줄임 */}
      {tab === "today" && decided.length > 0 && (
        // 검은 카드 확정 (12-18 작성자) : 검정 바탕 위 메뉴 줄은 흰 카드, 장보기는 흰 알약
        // 밑 "오늘은 간단하게"와 사이 28px (12-18 작성자 : 여백 더). 위아래 margin은 겹쳐서 큰 쪽만 남으니 mb-7 = 28px
        <div className="mb-7 rounded-card bg-primary px-5 pb-4 pt-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13px] text-white/60">{dateLabel ? `${dateLabel} 오늘 저녁` : "오늘 저녁"}</p>
              <h2 className="text-[17px] font-bold tracking-[-0.02em]">정한 메뉴 {decided.length}개</h2>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setShare({ kind: "today", names: decided.map((d) => d.name), weekly: false })}
                aria-label="정한 메뉴 공유"
                className="press flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white"
              >
                <Share size={17} strokeWidth={2} aria-hidden />
              </button>
              <button
                onClick={() => setShop("today")}
                className="press flex h-9 items-center gap-1.5 rounded-full bg-white pl-3 pr-3.5 text-[13px] font-semibold text-gray-900"
              >
                <ShoppingBasket size={16} strokeWidth={2} aria-hidden />
                장보기
              </button>
            </div>
          </div>
          <ul className="mt-3 space-y-2">
            {decided.map((d) => (
              <li key={d.itemId} className="flex items-center gap-2 rounded-xl bg-white pl-3 pr-2 text-gray-900">
                <Link href={`/recipes/${d.id}`} className="press flex min-w-0 flex-1 items-center gap-3 py-3">
                  <Thumb src={d.image_url} name={d.name} size="h-12 w-12" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{d.name}</span>
                    <span className="block text-[13px] text-gray-500">{recipeTags(d).slice(0, 2).filter(Boolean).join(" · ")}</span>
                  </span>
                  {/* "레시피 ›" (12-18 작성자 : 글자 다시 넣고, › 와 × 사이 4px 더) */}
                  <span className="flex shrink-0 items-center text-[13px] text-gray-500">
                    레시피
                    <ChevronRight size={16} className="text-gray-400" aria-hidden />
                  </span>
                </Link>
                <XBtn name={d.name} disabled={busy} onClick={() => remove(d)} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] text-white/60">오늘만 보여요{room > 0 ? ` · 아래에서 ${room}개 더 정할 수 있어요` : ""}</p>
        </div>
      )}

      {/* 주말 결정 메뉴 (12-18 작성자 : 오늘 저녁 정한 메뉴 카드와 같은 검은 카드) : 정한 메뉴는 흰 줄 카드, 그 안에서 레시피·빼기·바꾸기·담아 둔 번 수까지 처리
          아래 후보 목록은 다 만들기 전까지 계속 보임(예전 : 좌우로 넘기는 카드 + "+ 하나 더 만들기"를 눌러야 목록) */}
      {weekendDecided && (
        <div className="mb-7 rounded-card bg-primary px-5 pb-4 pt-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13px] text-white/60">
                이번 주말 밀프렙{allDone ? "" : ` · ${decided.filter((d) => d.done).length}/${decided.length} 완료`}
              </p>
              <h2 className="text-[17px] font-bold tracking-[-0.02em]">{allDone ? "이번 주 밀프렙 끝" : `만들 메뉴 ${decided.length}개`}</h2>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setShare({ kind: "weekend", names: decided.map((d) => d.name), weekly: true })}
                aria-label="주말 메뉴 공유"
                className="press flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white"
              >
                <Share size={17} strokeWidth={2} aria-hidden />
              </button>
              <button onClick={() => setShop("weekend")} className="press flex h-9 items-center gap-1.5 rounded-full bg-white pl-3 pr-3.5 text-[13px] font-semibold text-gray-900">
                <ShoppingBasket size={16} strokeWidth={2} aria-hidden />
                장보기
              </button>
            </div>
          </div>
          <ul className="mt-3 space-y-2">
            {decided.map((d) => (
              <li key={d.itemId} className="rounded-xl bg-white pl-3 pr-2 text-gray-900">
                <div className="flex items-center gap-2">
                  <Link href={`/recipes/${d.id}`} className="press flex min-w-0 flex-1 items-center gap-3 py-3">
                    <Thumb src={d.image_url} name={d.name} size="h-12 w-12" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{d.name}</span>
                      <span className="block text-[13px] text-gray-500">{recipeTags(d).slice(0, 2).filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className="flex shrink-0 items-center text-[13px] text-gray-500">
                      레시피
                      <ChevronRight size={16} className="text-gray-400" aria-hidden />
                    </span>
                  </Link>
                  {/* 이미 다 만든 메뉴엔 [×]·바꾸기 없음 (S16) */}
                  {!d.done && <XBtn name={d.name} disabled={busy} onClick={() => remove(d)} />}
                </div>
                <PrepRow
                  d={d}
                  lastOne={decided.every((x) => x.itemId === d.itemId || x.done)}
                  onSwap={() => setSwap(d)}
                  swapDisabled={busy}
                  onSaved={(t) => {
                    flash(t);
                    router.refresh();
                  }}
                />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] text-white/60">
            {/* 안내 한 줄 (12-18 작성자 : 문구 줄임). 다 만든 뒤에도 3개가 안 찼으면 아래에서 더 고를 수 있음(decide_weekend는 회차 합계 3개까지만 막음) */}
            {room > 0 ? `아래에서 ${room}개 더 정할 수 있어요` : allDone ? "다음 주 후보는 월요일에 열려요" : "만들고 나면 보관한 번 수를 적어 주세요"}
          </p>
        </div>
      )}

      {!weekendDecided && askedCard}
      {listBlock}

      {/* 물어보기 시트 (12-18 : 머리를 장보기 시트와 같게) */}
      {/* 12-19 작성자 : 메뉴가 잘 보이게 회색 한 줄 대신 고른 순서대로 사진 56(1.2배 확대, 연회색 테두리) · 이름 15 · 태그 13 목록 */}
      <Sheet
        open={sheet}
        onClose={() => !busy && setSheet(false)}
        noDrag
        header={<SheetHeader title={`${T.label} 후보 ${picked.length}개 물어보기`} onClose={() => !busy && setSheet(false)} />}
      >
        <ul className="-mt-1 mb-2 divide-y divide-gray-100">
          {picked
            .map((id) => list.find((r) => r.id === id))
            .filter((r): r is NonNullable<typeof r> => !!r)
            .map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-3">
                {/* 음식이 칸을 채우게 고르는 중 카드 사진(AskThumbs)처럼 1.2배 확대 + 연회색 테두리, 56px */}
                <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-mid border border-gray-200 bg-gray-200">
                  {r.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={smallImg(r.image_url) ?? undefined} alt="" loading="lazy" decoding="async" className="h-full w-full scale-[1.2] object-cover" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{r.name}</span>
                  <span className="block text-[13px] text-gray-500">{recipeTags(r).slice(0, 2).filter(Boolean).join(" · ")}</span>
                </span>
              </li>
            ))}
        </ul>
        <Btn loading={sending === "share"} onClick={() => !busy && send("share")}>
          카카오톡·메신저로 물어보기
        </Btn>
        <Btn ghost loading={sending === "copy"} onClick={() => !busy && send("copy")}>
          링크 복사
        </Btn>
        <p className="pt-1 text-center text-[12px] text-gray-500">링크를 받은 사람은 로그인 없이 마음에 드는 걸 고를 수 있어요</p>
      </Sheet>
      <LoginSheet reason={loginReason} onClose={() => setLoginReason(null)} />
      <ShareSheet target={share} onClose={() => setShare(null)} onDone={(m) => flash(m)} />
      <ShoppingSheet tab={shop} onClose={() => setShop(null)} />
      {/* S16 : 다른 메뉴로 바꾸기 목록 (12-18 : 머리 SheetHeader, 줄은 사진 48 · 이름 15 · 태그 13 구분선 목록) */}
      <Sheet
        open={swap !== null}
        onClose={() => !busy && setSwap(null)}
        noDrag
        header={<SheetHeader title={`${swap?.name ?? ""} 대신 만들 메뉴`} sub="겹치는 재료의 장보기 체크는 그대로 남아요" onClose={() => !busy && setSwap(null)} />}
      >
        {list.length === 0 && <p className="py-6 text-center text-[13px] text-gray-500">바꿀 수 있는 메뉴가 없어요</p>}
        <ul className="divide-y divide-gray-100">
          {list.map((r) => (
            <li key={r.id}>
              <button disabled={busy} onClick={() => swap && swapTo(swap, r)} className="press flex w-full items-center gap-3 py-3 text-left disabled:opacity-50">
                <Thumb src={r.image_url} name={r.name} size="h-12 w-12" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{r.name}</span>
                  <span className="block text-[13px] text-gray-500">{recipeTags(r).slice(0, 2).filter(Boolean).join(" · ")}</span>
                </span>
                <span className="flex h-8 shrink-0 items-center rounded-full bg-gray-100 px-3 text-[13px] font-semibold">바꾸기</span>
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
      {/* S16 : 오늘 저녁 3개가 찼을 때 교체 시트 (12-18 : 머리 SheetHeader, 줄은 정한 메뉴 줄과 같은 모양) */}
      <Sheet
        open={full !== null}
        onClose={() => !busy && setFull(null)}
        noDrag
        header={
          <SheetHeader
            title="오늘 저녁 메뉴는 3개까지예요"
            sub={`${josa(list.find((r) => r.id === full)?.name ?? "메뉴", "으로", "로")} 바꾸려면 하나를 빼 주세요`}
            onClose={() => !busy && setFull(null)}
          />
        }
      >
        <ul className="divide-y divide-gray-100">
          {decided.map((d) => (
            <li key={d.itemId}>
              <button disabled={busy} onClick={() => full !== null && replaceWith(d, full)} className="press flex w-full items-center gap-3 py-3 text-left disabled:opacity-50">
                <Thumb src={d.image_url} name={d.name} size="h-12 w-12" />
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{d.name}</span>
                <span className="flex h-8 shrink-0 items-center rounded-full bg-gray-100 px-3 text-[13px] font-semibold">빼고 바꾸기</span>
              </button>
            </li>
          ))}
        </ul>
        <Btn ghost onClick={() => !busy && setFull(null)}>
          지금대로 두기
        </Btn>
      </Sheet>
      <Toast message={toast?.text ?? null} onUndo={toast?.undo ?? null} aboveBar={picked.length > 0} />
    </div>
  );
}

// S18 : 결정 메뉴 흰 줄 카드 아래칸 (12-18 작성자 : 검은 카드 안에서 처리)
// 안 만들었으면 "다른 메뉴로 바꾸기" + 보관한 번 수 −/+ [완료], 다 만들었으면 "남은 N/M번"과 [편집] (12-18 작성자 : 단어를 보관 중인 주말 메뉴 카드와 맞춤)
function PrepRow({ d, lastOne, onSaved, onSwap, swapDisabled }: { d: Decided; lastOne: boolean; onSaved: (msg: string) => void; onSwap: () => void; swapDisabled: boolean }) {
  const [editing, setEditing] = useState(false);
  const [count, setCount] = useState(d.stored ?? d.servings ?? 3);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    const { error } = await createClient().rpc("finish_prep_item", { p_item_id: d.itemId, p_count: count });
    setBusy(false);
    if (error) return onSaved("저장하지 못했어요. 다시 시도해 주세요");
    setEditing(false);
    onSaved(d.done ? "보관한 번 수를 고쳤어요" : lastOne ? "다 만들었어요! 오늘 저녁 탭에서 꺼내 먹을 때 눌러요" : `${d.name} 완료 · ${count}번 먹을 만큼 보관했어요`);
  }

  if (d.done && !editing)
    return (
      <div className="flex items-center justify-between gap-2 border-t border-gray-100 py-2.5 pr-1 text-[13px]">
        <span className="min-w-0 text-gray-600">
          다 만들었어요 <Tick /> · 남은 {Math.max((d.stored ?? 0) - d.eaten, 0)}/{d.stored ?? 0}번
        </span>
        <button className="shrink-0 py-1 text-[13px] font-semibold text-gray-600" onClick={() => setEditing(true)}>
          편집
        </button>
      </div>
    );
  return (
    <div className="border-t border-gray-100 py-2.5">
      <p className="text-[12px] text-gray-500">다 만들었다면, 몇 번 먹을 만큼 보관했어요?</p>
      <div className="mt-1.5 flex items-center gap-2">
        {!d.done ? (
          <button disabled={swapDisabled} onClick={onSwap} className="flex-1 py-1 text-left text-[13px] text-gray-600 underline underline-offset-2">
            다른 메뉴로 바꾸기
          </button>
        ) : (
          <span className="flex-1" />
        )}
        <Stepper value={count} min={0} max={20} onChange={setCount} />
        <button
          disabled={count === 0 || busy}
          onClick={save}
          className="press h-8 shrink-0 rounded-full bg-primary px-3.5 text-[13px] font-semibold text-white disabled:bg-gray-200 disabled:text-gray-500"
        >
          {d.done ? "저장" : "완료"}
        </button>
      </div>
    </div>
  );
}

// S16 : 결정 메뉴 [×] 빼기 버튼
function XBtn({ name, disabled, onClick }: { name: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={`${name} 빼기`}
      // 연한 회색 원 (12-18 작성자). 누르는 영역은 보이지 않는 after로 44px까지
      className="press relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 after:absolute after:-inset-2 after:content-[''] disabled:opacity-50"
    >
      <X size={14} strokeWidth={2.25} aria-hidden />
    </button>
  );
}

// 주말 밀프렙 후보 : 2열 갤러리 (12-16 작성자 결정, 시안 3). 정사각 사진 + 이름 + 시간·냉동
// 오늘 저녁(가로 카드)과 모양을 달리해서 "주말에 넉넉히 만드는 요리"를 훑어보는 느낌. 추천 멘트는 넣지 않음
// 짝꿍이 고르는 중 카드 오른쪽 사진 (12-19 작성자 시안) : 64px 둥근 정사각형 10px(다른 메뉴 사진과 같음)
// 2·3개는 첫 사진을 맨 앞(왼쪽)에 두고 나머지를 오른쪽 뒤로 겹쳐 쌓음 (2개 25px · 3개 20px씩). 앞 사진이 뒤 사진 쪽으로 그림자
// (12-19 처음엔 동그라미 → 세로로 겹친 둥근 정사각형 → 작성자 시안으로 가로 뒤 겹침)
// 메뉴 사진은 흰 바탕 위 음식 그림이라 1.2배 확대해서 음식이 칸을 채움. 흰 카드와 구분되게 연회색 1px 테두리. 사진이 없으면 회색 칸
// 사진 주소는 home_data(20261219 migration)에서 오고, 없으면 아래 후보 목록에서 같은 메뉴를 찾아 씀
export function AskThumbs({ items }: { items: { id: number; name: string; image_url?: string | null }[] }) {
  const shown = items.slice(0, 3);
  const step = askStep(shown.length);
  return (
    <div aria-hidden className="absolute right-5 top-1/2 -translate-y-1/2" style={{ width: askThumbsWidth(shown.length), height: ASK_THUMB }}>
      {shown.map((it, i) => (
        <span
          key={it.id}
          className="absolute top-0 block overflow-hidden rounded-mid border border-gray-200 bg-gray-200"
          style={{
            width: ASK_THUMB,
            height: ASK_THUMB,
            left: i * step,
            zIndex: shown.length - i,
            boxShadow: i < shown.length - 1 ? "4px 0 10px rgba(22, 22, 22, 0.14)" : undefined,
          }}
        >
          {it.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={smallImg(it.image_url) ?? undefined} alt="" loading="lazy" decoding="async" className="h-full w-full scale-[1.2] object-cover" />
          )}
        </span>
      ))}
    </div>
  );
}

function WeekendGrid({ list, picked, toggle, debug }: { list: Candidate[]; picked: number[]; toggle: (id: number) => void; debug: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {list.map((r) => {
        const on = picked.includes(r.id);
        // 주말 밀프렙 후보 카드 (12-18 작성자 : 오늘 저녁 카드와 같은 방식, 시금치된장전골 시험안을 전체에) : 카드 누르기 = 담기, 레시피는 이름·시간 밑 "📖 레시피 보기" 글자 링크로만
        return (
            <div key={r.id} onClick={() => toggle(r.id)} className={"press cursor-pointer overflow-hidden rounded-card bg-white" + (on ? " ring-2 ring-primary" : "")}>
              <div className="relative">
                <div className="flex aspect-square w-full items-center justify-center overflow-hidden bg-gray-200 text-sm font-semibold text-gray-500">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.image_url ? <img src={smallImg(r.image_url) ?? undefined} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <span className="px-2 text-center">{r.name}</span>}
                </div>
                {r.recommended && <span className="absolute left-2 top-2 tag-pill rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">추천</span>}
                <span
                  role="checkbox"
                  aria-checked={on}
                  aria-label={on ? "후보에서 빼기" : "후보로 고르기"}
                  className={"absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border " + (on ? "border-gray-900 bg-primary text-white" : "border-gray-300 bg-white text-gray-300")}
                >
                  <Check size={16} aria-hidden />
                </span>
              </div>
              {/* 사진과 이름 사이 여백 없음 (12-19 작성자) */}
              <div className="px-3 pb-3">
                <p className="truncate text-sm font-semibold">{r.name}</p>
                <p className="mt-0.5 text-xs text-gray-500">{[r.minutes && `${r.minutes}분`, r.servings && `${r.servings}번 분량`].filter(Boolean).join(" · ") /* 12-19 작성자 : 분량을 카드에서 바로 (주말 22개 모두 2~3번), "냉동 가능"은 뺌 (밀프렙은 원래 얼려 두는 메뉴라) */}</p>
                {/* 레시피 링크 : 앞에 책 아이콘 + "레시피 보기" (12-18 작성자 : 오른쪽 화살표 대신). 누르는 영역은 보이지 않는 after로 위아래·좌우 12px씩 넓힘(약 48px 높이) — 여백·모양은 그대로 (12-18 작성자) */}
                <Link href={`/recipes/${r.id}`} onClick={(e) => e.stopPropagation()} className="relative -mb-1 mt-0.5 inline-flex items-center gap-1 py-1 text-[12px] font-semibold text-gray-600 after:absolute after:-inset-x-3 after:-inset-y-3 after:content-['']">
                  <BookOpen size={14} strokeWidth={2} aria-hidden />
                  레시피 보기
                </Link>
                {debug && <p className="mt-1 font-mono text-[11px] text-orange-600">{r.score}점</p>}
              </div>
            </div>
          );
      })}
    </div>
  );
}
