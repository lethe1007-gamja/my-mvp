"use client";

// 홈 탭 [오늘 저녁 | 주말 밀프렙]. 누르는 순간 바로 활성화 표시 (데이터가 오기 전에도), 목록은 서버에서 오는 대로 바뀜
// 모양 : 큰 제목 두 개, 고른 것만 검정·나머지 흐린 회색 (2026-12-16 작성자 결정, 시안 1. 세그먼트 컨트롤 → 제목형)
// 아래 내용과 간격 20px (목록 간격 12px + pb-2)
import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";

const TABS = [
  ["today", "오늘 저녁", "/home"],
  ["weekend", "주말 밀프렙", "/home?tab=weekend"],
] as const;

export default function TabBar({ tab }: { tab: "today" | "weekend" }) {
  const router = useRouter();
  const [shown, setShown] = useOptimistic(tab);
  const [pending, start] = useTransition();
  return (
    <div role="tablist" className="flex items-baseline gap-4 px-1 pt-1 pb-2" aria-busy={pending}>
      {TABS.map(([key, label, href]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={shown === key}
          onClick={() =>
            start(() => {
              setShown(key);
              router.push(href);
            })
          }
          className={"text-[24px] font-bold tracking-[-0.02em] transition-colors " + (shown === key ? "text-gray-900" : "text-gray-300")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
