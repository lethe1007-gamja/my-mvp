"use client";
// 랜딩 아이폰 목업 틀 (12-19) : 아이폰 테두리 안에 실제 화면(375 × 812)을 작게 넣고 아래 1/3은 잘라 2/3만 보임
// 그림이라 화면 읽기 프로그램이 읽지 않음(aria-hidden). 안에는 누를 수 있는 것(button·a)을 두지 않음
// 화면에 40% 넘게 보일 때만 움직임 재생 (data-play, landing.css). duration : 한 바퀴 초 (기본 5초)
import { useEffect, useRef, useState, type ReactNode } from "react";

const SCREEN_W = 375;
const SCREEN_H = 812;
const INNER_W = 264; // 테두리 안 화면 폭(px)
const SCALE = INNER_W / SCREEN_W;
const BEZEL = 10;

export default function Phone({ children, duration }: { children: ReactNode; duration?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPlay(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-play={play ? "" : undefined}
      className="lp-phone relative overflow-hidden rounded-t-[46px] bg-primary"
      style={{ width: INNER_W + BEZEL * 2, height: Math.round((SCREEN_H * SCALE * 2) / 3) + BEZEL, padding: `${BEZEL}px ${BEZEL}px 0`, ...(duration ? { ["--lp-dur" as string]: `${duration}s` } : {}) }}
    >
      <div className="relative h-full overflow-hidden rounded-t-[36px] bg-gray-100">
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${SCALE})` }}>
          {/* 상태 표시줄 : 시각 + 가운데 섬 */}
          <div className="relative flex h-[54px] items-center px-8 text-[16px] font-semibold">
            9:41
            <span className="absolute left-1/2 top-[11px] h-[34px] w-[120px] -translate-x-1/2 rounded-full bg-primary" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

// 누르기 표시 : 대상 가운데에 손가락 자리 동그라미 (delay = 한 바퀴 5초 중 누르는 때, 초)
export function Tap({ delay }: { delay: number }) {
  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
      <span data-rm="hide" className="lp-anim lp-tap block h-11 w-11 rounded-full border-2 border-white bg-primary/25" style={{ animationDelay: `${delay}s` }} />
    </span>
  );
}

// 상태 바꾸기 : 앞(before)은 보이다 사라지고, 뒤(after)는 그 자리에 나타남. 같은 칸에 겹쳐 둠
export function Swap({ before, after, show, hide }: { before: ReactNode; after: ReactNode; show: string; hide: string }) {
  return (
    <span className="inline-grid">
      <span data-rm="hide" className="lp-anim [grid-area:1/1]" style={{ animationName: hide }}>
        {before}
      </span>
      <span data-rm="show" className="lp-anim [grid-area:1/1]" style={{ animationName: show }}>
        {after}
      </span>
    </span>
  );
}
