"use client";
// 가운데 큰 카드 + 좌우에 작게 이전·다음 카드. 좌우로 밀거나 옆 카드를 누르면 넘어감 (따로 버튼 없음, PRD)
// 한 바퀴 = 받은 목록 전체. 끝까지 보면 다시 섞어 이어 붙임 → 한 바퀴 안에서는 같은 메뉴가 두 번 안 나옴
// 이어 붙일 때 바로 앞 카드와 같은 메뉴가 첫 장이 되지 않게 함
// 순위 태그(스크랩·공유 N위)는 사용자가 늘어 5번 이상 쌓인 뒤(C1). 지금은 레시피 정보 태그만
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { RandomCard } from "@/utils/recommend";
import { recipeTags } from "@/utils/recipeTags";
import AskSheet from "@/components/AskSheet";
import ScrapButton from "@/components/ScrapButton";
import LoginSheet from "@/components/LoginSheet";
import { Btn, Tags, Thumb, Toast } from "@/components/ui";

function reshuffle(list: RandomCard[], lastId: number) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a[0].id === lastId) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

// 정보 태그 0~2개 : 15분 컷 · 팬 하나 · 넉넉히 N번
function infoTags(r: RandomCard) {
  return [
    r.minutes !== null && r.minutes <= 15 ? "15분 컷" : null,
    r.cookware_count === 1 && r.cookware ? `${r.cookware} 하나` : null,
    r.kind === "weekend" && (r.servings ?? 0) >= 4 ? `넉넉히 ${r.servings}번` : null,
  ]
    .filter((t): t is string => t !== null)
    .slice(0, 2);
}

export default function RandomDeck({ first, guest, scrapedIds }: { first: RandomCard[]; guest: boolean; scrapedIds: number[] }) {
  const router = useRouter();
  const [deck, setDeck] = useState(first);
  const [idx, setIdx] = useState(0);
  // 끌기 시작 위치. 끌어서 넘긴 직후 따라오는 클릭은 무시함 (안 그러면 방금 옆으로 간 카드의 "옆 카드 누르기"가 실행돼 되돌아감)
  const dragX = useRef<number | null>(null);
  const swiped = useRef(false);
  const [ask, setAsk] = useState<RandomCard | null>(null);
  // 카드가 넘어가며 새로 그려져도 ☆ 상태가 맞게 여기서 기억
  const [scraped, setScraped] = useState(() => new Set(scrapedIds));
  const [loginReason, setLoginReason] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function flash(text: string) {
    setToast(text);
    setTimeout(() => setToast((t) => (t === text ? null : t)), 2500);
  }

  function move(step: number) {
    const next = idx + step;
    if (next < 0) return;
    // 끝에서 두 장 남으면 새 바퀴를 미리 이어 붙여서 오른쪽 카드가 늘 보이게
    if (next >= deck.length - 1) setDeck([...deck, ...reshuffle(first, deck[deck.length - 1].id)]);
    setIdx(next);
  }

  return (
    <>
      <p className="px-4 pt-3 text-center text-xs text-neutral-500">아무 생각 없이 넘겨 보세요 · 괜찮은 게 나올 때까지</p>
      <div
        className="relative min-h-0 flex-1 touch-pan-y select-none overflow-hidden"
        onPointerDown={(e) => {
          dragX.current = e.clientX;
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          if (dragX.current === null) return;
          const dx = e.clientX - dragX.current;
          dragX.current = null;
          if (Math.abs(dx) > 40) {
            swiped.current = true;
            move(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => (dragX.current = null)}
        onClickCapture={(e) => {
          if (swiped.current) {
            e.stopPropagation();
            e.preventDefault();
            swiped.current = false;
          }
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {[-1, 0, 1].map((off) => {
          const r = deck[idx + off];
          if (!r) return null;
          const center = off === 0;
          const tags = infoTags(r);
          return (
            <div
              key={`${idx + off}-${r.id}`}
              onClick={() => !center && move(off)}
              className="absolute left-1/2 top-1/2 w-[72%] rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition-all duration-300"
              style={{
                transform: `translate(calc(-50% + ${off * 84}%), -50%) scale(${center ? 1 : 0.86})`,
                opacity: center ? 1 : 0.5,
                zIndex: center ? 2 : 1,
              }}
            >
              <div className="mb-2 flex min-h-[22px] flex-wrap gap-1">
                {tags.map((t) => (
                  <span key={t} className="rounded-full border border-neutral-400 px-2 py-0.5 text-[10px] text-neutral-600">
                    {t}
                  </span>
                ))}
              </div>
              <Thumb src={r.image_url} name="완성 사진" size="aspect-[4/3] w-full" />
              <p className="mt-3 text-[11px] text-neutral-400">{r.kind === "weekend" ? "주말 밀프렙" : r.kind === "seasonal" ? "제철 레시피 (공공데이터 원문)" : "오늘 저녁 · 한 그릇"}</p>
              <p className="text-lg font-semibold">{r.name}</p>
              <Tags items={recipeTags(r)} />
              {/* 제철 원문 레시피는 정하기·물어보기로 이어지지 못해서 [자세히 보기]만 (PRD) */}
              <div className={"mt-4 grid gap-2 " + (r.kind === "seasonal" ? "grid-cols-[auto_1fr] " : "grid-cols-[auto_1fr_1fr] ") + (center ? "" : "pointer-events-none")}>
                <ScrapButton
                  recipeId={r.id}
                  on={scraped.has(r.id)}
                  guest={guest}
                  onToast={flash}
                  size="h-11 w-11"
                  onChange={(on) =>
                    setScraped((prev) => {
                      const next = new Set(prev);
                      if (on) next.add(r.id);
                      else next.delete(r.id);
                      return next;
                    })
                  }
                />
                {r.kind !== "seasonal" && (
                  <Btn ghost onClick={() => (guest ? setLoginReason("상대에게 물어보려면 로그인이 필요해요") : setAsk(r))}>
                    물어보기
                  </Btn>
                )}
                <Btn onClick={() => router.push(`/recipes/${r.id}`)}>자세히 보기</Btn>
              </div>
            </div>
          );
        })}
      </div>
      <p className="shrink-0 px-4 pb-4 text-center text-[11px] text-neutral-400">좌우로 넘겨 보세요 · 못 먹는 것·알레르기·별로예요 메뉴는 안 나와요</p>
      <AskSheet recipe={ask && ask.kind !== "seasonal" ? { id: ask.id, name: ask.name, tab: ask.kind } : null} onClose={() => setAsk(null)} onDone={flash} />
      <LoginSheet reason={loginReason} onClose={() => setLoginReason(null)} />
      <Toast message={toast} />
    </>
  );
}
