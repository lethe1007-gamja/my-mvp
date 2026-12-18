// 짝꿍이 고르는 중 카드 시안 (실제 화면이 아님). 사진 1·2·3개 모양을 나란히 봄 (12-19)
// 실제 카드는 app/home/CandidateList.tsx의 askedCard, 사진은 AskThumbs
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Copy } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { AskThumbs } from "@/app/home/CandidateList";
import { askThumbsWidth } from "@/utils/askThumbs";

export const metadata: Metadata = {
  title: "고르는 중 카드 시안",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <Cards />
    </Suspense>
  );
}

async function Cards() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.from("recipes").select("id, name, image_url").eq("kind", "weekend").not("image_url", "is", null).limit(3);
  const rs = data ?? [];
  return (
    <main className="min-h-screen space-y-4 bg-gray-100 p-4">
      {[1, 2, 3].map((n) => {
        const items = rs.slice(0, n);
        return (
          <div key={n} className="relative rounded-card border-[1.5px] border-dashed border-gray-300 bg-white px-5 pb-4 pt-4" style={{ paddingRight: 20 + askThumbsWidth(n) + 16 }}>
            <p className="text-[13px] text-gray-500">짝꿍에게 물어본 주말 메뉴</p>
            <h2 className="text-[17px] font-bold tracking-[-0.02em]">짝꿍이 고르는 중이에요</h2>
            <p className="mt-0.5 break-keep text-[13px] text-gray-500">{items.map((i) => i.name).join(" · ")}</p>
            <AskThumbs items={items} />
            <div className="mt-3 flex items-center gap-2">
              <span className="flex h-9 items-center gap-1.5 rounded-full bg-gray-100 px-3.5 text-[13px] font-semibold text-gray-900">
                <Copy size={15} strokeWidth={2} aria-hidden />
                링크 다시 복사
              </span>
            </div>
          </div>
        );
      })}
    </main>
  );
}
