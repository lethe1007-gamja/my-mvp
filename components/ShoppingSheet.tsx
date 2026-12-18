"use client";
// 장보기 시트 (12-18 작성자 요청 : 장보기를 따로 열리는 화면 대신 홈 위 바텀시트로). 열 때마다 새로 읽음
// 목록 모양은 app/shopping/ShoppingList.tsx (장보기 화면과 같이 씀), 읽기는 utils/shopping.ts loadShopping
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Sheet, SheetHeader } from "@/components/ui";
import ShoppingList, { ShoppingEmpty, shopSub } from "@/app/shopping/ShoppingList";
import { loadShopping, type ShopData } from "@/utils/shopping";

type Tab = "weekend" | "today";

export default function ShoppingSheet({ tab, onClose }: { tab: Tab | null; onClose: () => void }) {
  // tab이 바뀌면(열 때마다) 새로 읽음. 읽는 중엔 data = undefined
  const [state, setState] = useState<{ tab: Tab; data: ShopData | null | "error" } | null>(null);
  useEffect(() => {
    if (!tab) return;
    let live = true;
    loadShopping(createClient(), tab)
      .then((data) => live && setState({ tab, data }))
      .catch(() => live && setState({ tab, data: "error" }));
    return () => {
      live = false;
      setState(null);
    };
  }, [tab]);

  const ready = tab && state?.tab === tab ? state.data : undefined;
  return (
    <Sheet
      open={tab !== null}
      onClose={onClose}
      noDrag
      header={<SheetHeader title="장보기" sub={tab && ready && ready !== "error" ? shopSub(tab, ready.menus) : undefined} onClose={onClose} />}
    >
      {tab && ready === undefined && <Skeleton />}
      {tab && ready === "error" && <p className="py-10 text-center text-[13px] text-gray-600">장보기 목록을 불러오지 못했어요. 다시 열어 주세요</p>}
      {tab && ready === null && <ShoppingEmpty tab={tab} />}
      {tab && ready && ready !== "error" && <ShoppingList key={tab} tab={tab} lines={ready.lines} menus={ready.menus} inSheet onClose={onClose} />}
    </Sheet>
  );
}

// 불러오는 동안 : 실제 틀대로 gray-200 박스 (design.md 로딩 규칙)
function Skeleton() {
  return (
    <div role="status" aria-label="불러오는 중이에요" className="space-y-5">
      <div className="h-4 w-28 rounded-md bg-gray-200" />
      <div className="h-1 w-full rounded-full bg-gray-200" />
      <div className="space-y-4">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-[22px] w-[22px] rounded-full bg-gray-200" />
            <div className="h-4 flex-1 rounded-md bg-gray-200" />
            <div className="h-3.5 w-12 rounded-md bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
