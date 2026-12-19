"use client";
// 제철 식재료 월 탭 (12-17, 참고 이미지 : 요일 고르기 줄)
// 세로로 긴 칸 12개(56×60px, 모서리 12px, 12-17 작성자 : 알약 52×76 → 줄이고 r 12)를 가로로 밀어서 봄. 칸 안에 숫자 17px SemiBold + "월" 12px(글자 최소 13px 규칙의 예외, 12-17 작성자 결정. 영어 달은 써 봤다가 어색해서 다시 "월"), 칸 사이 6px
// 안 고른 칸 : 흰 면 + 숫자 gray-900 · "월" gray-500 / 고른 칸 : 검정 면 + 흰 글자 (design.md "선택됨 = 검정")
// 처음 열 때 고른 달이 보이게 가운데로 옮겨 둠
import { useEffect, useRef } from "react";
import Link from "next/link";

export default function MonthStrip({ month }: { month: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(`[data-m="${month}"]`);
    if (el && box.current) box.current.scrollLeft = el.offsetLeft - (box.current.clientWidth - el.clientWidth) / 2;
  }, [month]);

  return (
    <div ref={box} className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]">
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
        const on = n === month;
        return (
          <Link
            key={n}
            data-m={n}
            href={`/season?m=${n}`}
            replace
            scroll={false}
            aria-label={`${n}월`} /* 화면 읽기 : 숫자와 "월"을 한 이름으로 (12-19 검수) */
            aria-current={on ? "true" : undefined}
            className={"press flex h-[60px] w-[56px] shrink-0 flex-col items-center justify-center gap-1 rounded-cta " + (on ? "bg-primary text-white" : "bg-white text-gray-900")}
          >
            <span className="text-[17px] font-semibold leading-none">{n}</span>
            <span className={"text-[12px] leading-none " + (on ? "text-white" : "text-gray-500")}>월</span>
          </Link>
        );
      })}
    </div>
  );
}
