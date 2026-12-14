"use client";

// 홈 탭 [오늘 저녁 | 주말 밀프렙]. 누르는 순간 바로 활성화 표시 (데이터가 오기 전에도), 목록은 서버에서 오는 대로 바뀜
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
    <div className="flex rounded-xl bg-neutral-100 p-1" aria-busy={pending}>
      {TABS.map(([key, label, href]) => (
        <button
          key={key}
          type="button"
          onClick={() =>
            start(() => {
              setShown(key);
              router.push(href);
            })
          }
          className={"flex-1 rounded-lg py-2 text-center text-sm " + (shown === key ? "bg-white font-semibold shadow-sm" : "text-neutral-500")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
