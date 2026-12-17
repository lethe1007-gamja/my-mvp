"use client";
// 가운데 큰 카드 + 좌우에 작게 이전·다음 카드. 좌우로 밀거나 옆 카드를 누르면 넘어감 (따로 버튼 없음, PRD)
// [12-17 시안] 참고 이미지(식단 앱 Plan 화면) 스타일 : 위 안내 문구 → 큰 제목(메뉴 이름) → 사진만 꽉 찬 카드
// (12-17 작성자 결정 : 거르기 칩·아래 "못 먹는 것…" 안내 뺌. 머리말은 다시 넣음)
// (양옆 카드는 뒤에서 기울어 겹침) → 카드 오른쪽 위 흰 동그라미 스크랩 별 → 아래 캡슐 [레시피 보기]
// 물어보기는 없음 (12-17 작성자 결정 : 랜덤 메뉴에서는 물어보기 기능 뺌. 레시피 화면에서 물어봄)
// 한 바퀴 = 받은 목록 전체. 끝까지 보면 다시 섞어 이어 붙임 → 한 바퀴 안에서는 같은 메뉴가 두 번 안 나옴
// 이어 붙일 때 바로 앞 카드와 같은 메뉴가 첫 장이 되지 않게 함
// 순위 태그(스크랩·공유 N위)는 사용자가 늘어 5번 이상 쌓인 뒤(C1). 지금은 레시피 정보 태그만
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { RandomCard } from "@/utils/recommend";
import { recipeTags } from "@/utils/recipeTags";
import ScrapButton from "@/components/ScrapButton";
import { Btn, Toast } from "@/components/ui";

function reshuffle(list: RandomCard[], lastId: number) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a[0].id === lastId) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

const KIND_LABEL: Record<RandomCard["kind"], string> = { today: "오늘 저녁", weekend: "주말 밀프렙", seasonal: "지금이 제철이에요" };

export default function RandomDeck({ first, guest, scrapedIds }: { first: RandomCard[]; guest: boolean; scrapedIds: number[] }) {
  const router = useRouter();
  const [deck, setDeck] = useState(first);
  const [idx, setIdx] = useState(0);
  // 끌기 시작 위치. 끌어서 넘긴 직후 따라오는 클릭은 무시함 (안 그러면 방금 옆으로 간 카드의 "옆 카드 누르기"가 실행돼 되돌아감)
  const dragX = useRef<number | null>(null);
  const swiped = useRef(false);
  // 카드가 넘어가며 새로 그려져도 ☆ 상태가 맞게 여기서 기억
  const [scraped, setScraped] = useState(() => new Set(scrapedIds));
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

  const cur = deck[idx];
  const sub = cur ? [KIND_LABEL[cur.kind], ...recipeTags(cur).slice(0, 2)].filter(Boolean).join(" · ") : "";

  return (
    <div className="flex min-h-0 flex-1 flex-col pb-[calc(112px+env(safe-area-inset-bottom))]">
      {/* 위 안내 문구 : 이 화면이 뭔지 + 넘겨 보고 싶게 (12-17 Claude 제안 문구, 작성자 확인 전) */}
      <div className="shrink-0 px-6 pt-10 text-center">
        <p className="text-[17px] font-bold tracking-[-0.02em] text-gray-900">오늘 뭐 먹지? 넘기다 보면 보여요</p>
        <p className="mt-1 text-xs text-gray-600">두 사람 다 먹을 수 있는 메뉴만 골라 뒀어요</p>
      </div>

      {/* 메뉴 이름 · 카드 · 버튼을 한 묶음으로 세로 가운데 (12-17 작성자 : 제목·버튼을 카드에 더 가깝게) */}
      <div className="flex min-h-0 flex-1 flex-col justify-center">
      {/* 가운데 카드 이름 : 큰 제목 (두 줄까지, 높이 고정이라 넘길 때 카드가 안 흔들림) + 종류·시간·도구 한 줄 */}
      <div className="shrink-0 px-6 pb-2 pt-2 text-center">
        <div className="flex h-[60px] items-end justify-center">
          <h2 className="line-clamp-2 text-[24px] font-bold leading-[1.25] tracking-[-0.02em]">{cur?.name}</h2>
        </div>
        <p className="mt-1 text-xs text-gray-600">{sub}</p>
      </div>

      <div
        className="relative min-h-0 max-h-[346px] flex-1 touch-pan-y select-none overflow-hidden"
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
          return (
            // 카드 : 칸 높이에서 위아래 8px씩 뺀 만큼(기울인 옆 카드가 안 잘리게) · 정사각 최대 330px(12-17 작성자 : 4 : 5 → 정사각, 너비 275 → 330px로 1.2배), 모서리 20px. 양옆은 뒤로(작게·기울게) 겹쳐서 가장자리만 보임
            <div
              key={`${idx + off}-${r.id}`}
              onClick={() => !center && move(off)}
              className={"absolute left-1/2 top-1/2 aspect-square h-[calc(100%-16px)] overflow-hidden rounded-card shadow-float transition-all duration-300 " + (center ? "bg-gray-200" : "bg-gray-300")}
              style={{
                transform: `translate(calc(-50% + ${off * 42}%), -50%) rotate(${off * 6}deg) scale(${center ? 1 : 0.88})`,
                zIndex: center ? 2 : 1,
              }}
            >
              {r.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.image_url} alt="" className="h-full w-full object-cover" draggable={false} />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm font-semibold text-gray-500">{r.name}</div>
              )}
              {center && (
                <div className="absolute right-3 top-3">
                  <ScrapButton
                    recipeId={r.id}
                    on={scraped.has(r.id)}
                    guest={guest}
                    onToast={flash}
                    size="h-10 w-10"
                    float
                    onChange={(on) =>
                      setScraped((prev) => {
                        const next = new Set(prev);
                        if (on) next.add(r.id);
                        else next.delete(r.id);
                        return next;
                      })
                    }
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 아래 캡슐 버튼 [레시피 보기] : 크기 M 48px, 폭은 글자에 맞춤(fit, 좌우 28px)·가운데 (12-17 작성자 : 꽉 찬 버튼이 너무 커서) */}
      {cur && (
        <div className="flex shrink-0 justify-center gap-2 px-4 pt-4">
          <Btn secondary pill fit size="md" onClick={() => router.push(`/recipes/${cur.id}`)}>
            레시피 보기
          </Btn>
        </div>
      )}
      </div>
      <Toast message={toast} />
    </div>
  );
}
