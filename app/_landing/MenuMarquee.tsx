"use client";
// 랜딩 맨 아래 메뉴 사진 띠 (12-21 작성자) : 사진이 한 칸씩 왼쪽 → 오른쪽으로 "탁~ 탁~" 넘어감
// 한 칸 옮기기 0.7초 (천천히 출발·천천히 멈춤) + 1.3초 쉼. 같은 줄을 세 번 이어 붙여서, 한 바퀴 다 돌면 눈에 안 띄게 처음 자리로 돌아감
// 가운데 점선 칸 : 음식이 멈출 때마다 칸 안에 하나씩 들어옴 (12-21 작성자)
// 칸 크기(--step = 사진 + 간격) : 휴대폰 116 + 12, PC 154 + 16 (12-21 작성자 : 처음 96·128에서 20% 키움)
// 동작 줄이기를 켠 사람에겐 멈춘 채로 보임
import { useEffect, useState } from "react";

const KINDS = Array.from({ length: 18 }, (_, i) => i + 1); // 온보딩 "자주 먹는 메뉴" 그림 public/thumbs/sm/kind-N.webp
const N = KINDS.length;

export default function MenuMarquee() {
  const [i, setI] = useState(0); // 오른쪽으로 옮긴 칸 수 (0 ~ N)
  const [snap, setSnap] = useState(false); // 처음 자리로 돌아갈 때만 움직임 없이

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 다른 탭에 있다 돌아와서 transitionend가 빠졌을 때도 멈추지 않게 : 끝 칸이면 여기서도 처음 자리로
    const t = setInterval(() => {
      setI((v) => {
        if (v < N) return v + 1;
        setSnap(true);
        return 0;
      });
    }, 2000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!snap) return;
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setSnap(false)));
    return () => cancelAnimationFrame(r);
  }, [snap]);

  return (
    // 가운데 점선 칸(사진보다 24px 크게) : 멈출 때마다 음식 하나가 이 칸 가운데에 들어옴 = [시작하기] 바로 위 (12-21 작성자)
    <div className="lp-marquee relative overflow-hidden py-3 [--size:116px] [--step:128px] md:[--size:154px] md:[--step:170px]" aria-hidden>
      {/* 점선 칸은 음식 뒤 (12-21 작성자). 띠 전체에 multiply : 움직이는 띠(transform)는 따로 겹쳐 그려져서 사진마다 걸면 안 먹힘 → 띠에 걸어야 흰 바탕이 점선을 안 가림 */}
      <span className="absolute left-1/2 top-1/2 size-[calc(var(--size)+24px)] -translate-x-1/2 -translate-y-1/2 rounded-[28px] border-[1.5px] border-dashed border-gray-300" />
      <div
        className="relative ml-[50%] flex w-max gap-3 mix-blend-multiply md:gap-4"
        style={{
          // 띠 시작 = 화면 가운데 - 사진 반 + (i - 2N)칸 → 멈출 때마다 (2N - i)번째 사진이 정확히 가운데. 세 벌 이어 붙여 양쪽 다 빈 곳 없음
          transform: `translateX(calc(${i - 2 * N} * var(--step) - var(--size) / 2))`,
          transition: snap ? "none" : "transform 700ms cubic-bezier(0.65, 0, 0.35, 1)",
        }}
        onTransitionEnd={() => {
          if (i >= N) {
            setSnap(true);
            setI(0);
          }
        }}
      >
        {[...KINDS, ...KINDS, ...KINDS].map((id, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={k} src={`/thumbs/sm/kind-${id}.webp`} alt="" loading="lazy" decoding="async" className="size-[var(--size)] shrink-0 rounded-2xl object-cover" />
        ))}
      </div>
    </div>
  );
}
