"use client";
// 가운데 큰 카드 + 좌우에 작게 이전·다음 카드. 좌우로 밀거나 옆 카드를 누르면 넘어감 (따로 버튼 없음, PRD)
// [12-17 시안] 참고 이미지(식단 앱 Plan 화면) 스타일 : 위 안내 문구 → 큰 제목(메뉴 이름) → 사진만 꽉 찬 카드
// (12-17 작성자 결정 : 거르기 칩·아래 "못 먹는 것…" 안내 뺌. 머리말은 다시 넣음)
// (양옆 카드는 뒤에서 기울어 겹침) → 카드 오른쪽 위 흰 동그라미 스크랩 별 → 아래 캡슐 [레시피 보기]
// 물어보기는 없음 (12-17 작성자 결정 : 랜덤 메뉴에서는 물어보기 기능 뺌. 레시피 화면에서 물어봄)
// 한 바퀴 = 받은 목록 전체. 끝까지 보면 다시 섞어 이어 붙임 → 한 바퀴 안에서는 같은 메뉴가 두 번 안 나옴
// 이어 붙일 때 바로 앞 카드와 같은 메뉴가 첫 장이 되지 않게 함
// 순위 태그(스크랩·공유 N위)는 사용자가 늘어 5번 이상 쌓인 뒤(C1). 지금은 레시피 정보 태그만
import { useEffect, useRef, useState } from "react";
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
  // 끄는 동안 손가락을 따라 움직인 거리(px). null = 안 끄는 중 (12-18 생동감 : 카드가 손을 따라오고 살짝 작아짐)
  const [drag, setDrag] = useState<number | null>(null);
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
    // 끝에서 세 장 남으면 새 바퀴를 미리 이어 붙임 : 오른쪽 카드와 그 뒤에 숨겨 둔 카드까지 늘 있게
    if (next >= deck.length - 3) setDeck([...deck, ...reshuffle(first, deck[deck.length - 1].id)]);
    setIdx(next);
  }

  // 앞으로 볼 카드 사진을 미리 받아 둠 (12-18 : 넘길 때 회색 → 사진으로 툭 바뀌던 것). 화면에 그려 둔 ±2장 다음 2장
  useEffect(() => {
    for (const r of deck.slice(idx + 3, idx + 5)) {
      if (!r.image_url) continue;
      const img = new Image();
      img.decoding = "async";
      img.src = r.image_url;
    }
  }, [deck, idx]);

  const cur = deck[idx];
  const sub = cur ? [KIND_LABEL[cur.kind], ...recipeTags(cur).slice(0, 2)].filter(Boolean).join(" · ") : "";

  return (
    <div className="flex min-h-0 flex-1 flex-col pb-[calc(112px+env(safe-area-inset-bottom))]">
      {/* 위 안내 문구 : 이 화면이 뭔지 + 넘겨 보고 싶게 (12-17 Claude 제안 문구, 작성자 확인 전) */}
      <div className="shrink-0 px-6 pt-10 text-center">
        <p className="text-[17px] font-bold tracking-[-0.02em] text-gray-900">오늘 뭐 먹지? 넘기다 보면 보여요</p>
        <p className="mt-1 text-xs text-gray-600">못 먹는 재료가 든 메뉴는 빼고 골라 뒀어요</p>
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
        onPointerMove={(e) => {
          if (dragX.current === null) return;
          const dx = e.clientX - dragX.current;
          if (drag !== null || Math.abs(dx) > 4) setDrag(dx);
        }}
        onPointerUp={(e) => {
          if (dragX.current === null) return;
          const dx = e.clientX - dragX.current;
          dragX.current = null;
          setDrag(null);
          if (Math.abs(dx) > 40) {
            swiped.current = true;
            move(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => {
          dragX.current = null;
          setDrag(null);
        }}
        onPointerLeave={() => {
          if (dragX.current === null) return;
          dragX.current = null;
          setDrag(null);
        }}
        onClickCapture={(e) => {
          if (swiped.current) {
            e.stopPropagation();
            e.preventDefault();
            swiped.current = false;
          }
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {/* ±2장은 화면 밖에 투명하게 그려 둠 : 넘길 때 새 카드가 이미 사진을 다 받은 채로 옆에서 미끄러져 들어옴 (12-18, 예전엔 들어오는 순간 새로 그려져 회색에서 사진으로 바뀜) */}
        {[-2, -1, 0, 1, 2].map((off) => {
          const r = deck[idx + off];
          if (!r) return null;
          const center = off === 0;
          const hidden = Math.abs(off) === 2;
          return (
            // 카드 : 칸 높이에서 위아래 8px씩 뺀 만큼(기울인 옆 카드가 안 잘리게) · 정사각 최대 330px(12-17 작성자 : 4 : 5 → 정사각, 너비 275 → 330px로 1.2배), 모서리 20px. 양옆은 뒤로(작게·기울게) 겹쳐서 가장자리만 보임
            <div
              key={`${idx + off}-${r.id}`}
              onClick={() => !center && !hidden && move(off)}
              aria-hidden={hidden || undefined}
              // 바탕 흰색 : 메뉴 그림이 흰 바탕이라 사진이 늦게 떠도 색이 안 바뀜 (12-18, 예전 회색 바탕)
              // 생동감 (12-18 작성자) : 놓으면 살짝 튕기듯 자리 잡음(끝에서 조금 넘쳤다 돌아오는 곡선, 0.45초) → 가운데로 오는 카드는 커지다 살짝 더 커졌다 제자리
              // 끄는 동안은 곡선 없이 손을 바로 따라감. 동작 줄이기 설정이면 움직임 없음
              // 모서리 32px (12-20 작성자 : 다크에서 먼저 키워 보고 라이트에도. 예전 rounded-card 20px)
              className={
                "absolute left-1/2 top-1/2 aspect-square h-[calc(100%-16px)] overflow-hidden rounded-[32px] bg-white shadow-float motion-reduce:transition-none " +
                (drag !== null ? "transition-none " : "transition-[transform,opacity] duration-[450ms] ease-[cubic-bezier(0.34,1.4,0.64,1)] ") +
                (hidden ? "pointer-events-none opacity-0" : "opacity-100")
              }
              style={{
                transform: cardTransform(off, drag),
                zIndex: 3 - Math.abs(off),
              }}
            >
              {r.image_url ? (
                <CardImg src={r.image_url} eager={Math.abs(off) <= 1} />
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

// 카드 자리 : 가운데 1 · 양옆 0.88(42% 옆, 6도 기울임) · 바깥 숨김 0.8
// 끄는 동안(drag px) : 모든 카드가 손을 따라 옮겨 가고, 가운데 카드는 끈 만큼 살짝 기울고 작아짐(최대 0.94), 따라 들어오는 옆 카드는 조금씩 커짐
function cardTransform(off: number, drag: number | null) {
  const d = drag ?? 0;
  const p = Math.max(-1, Math.min(1, d / 160)); // 끈 정도 -1 ~ 1
  const side = Math.sign(off) * Math.min(Math.abs(off), 1);
  const base = off === 0 ? 1 : Math.abs(off) === 1 ? 0.88 : 0.8;
  // 가운데 : 끌수록 작아짐 / 옆 카드 : 끄는 쪽에서 들어오는 카드면 커짐
  const coming = off !== 0 && Math.abs(off) === 1 && Math.sign(off) === -Math.sign(p) ? Math.abs(p) : 0;
  const scale = off === 0 ? base - 0.06 * Math.abs(p) : base + 0.08 * coming;
  const rot = side * 6 + p * 4;
  return `translate(calc(-50% + ${off * 42}% + ${d * 0.6}px), -50%) rotate(${rot}deg) scale(${scale})`;
}

// 카드 사진 : 다 받기 전엔 투명, 받으면 0.2초 동안 서서히 나타남 (12-18). 이미 받아 둔 사진(미리 받기·캐시)은 바로 보임
function CardImg({ src, eager }: { src: string; eager: boolean }) {
  const [loaded, setLoaded] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(el) => {
        if (el && el.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
      }}
      src={src}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={"h-full w-full object-cover transition-opacity duration-200 " + (loaded ? "opacity-100" : "opacity-0")}
      draggable={false}
    />
  );
}
