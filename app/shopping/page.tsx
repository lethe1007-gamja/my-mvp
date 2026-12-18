// S17 : 장보기 목록. 결정 메뉴의 재료를 합쳐 보여 주고(저장 안 함), 체크는 우리 집이 같이 봄
// 12-18 : 홈에서는 장보기 시트(components/ShoppingSheet.tsx)로 열림. 이 화면은 주소로 바로 들어올 때용, 모양은 시트와 같음
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { BackHeader, Screen } from "@/components/ui";
import ShoppingList, { ShoppingEmpty } from "./ShoppingList";
import { loadShopping } from "@/utils/shopping";
import LoadingList from "@/components/Loading";

export default function Page({ searchParams }: PageProps<"/shopping">) {
  return (
    <Screen>
      <BackHeader title="장보기" />
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-8">
        <Suspense fallback={<LoadingList />}>
          {searchParams.then((s) => (
            <Shopping tab={s.tab === "today" ? "today" : "weekend"} />
          ))}
        </Suspense>
      </div>
    </Screen>
  );
}

async function Shopping({ tab }: { tab: "weekend" | "today" }) {
  await connection();
  await getMyHousehold(); // 로그인 확인
  const data = await loadShopping(await createClient(), tab);
  if (!data) return <ShoppingEmpty tab={tab} />;
  return <ShoppingList tab={tab} lines={data.lines} menus={data.menus} />;
}
