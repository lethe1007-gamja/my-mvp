import { Suspense } from "react";
import LogoutButton from "../../LogoutButton";
import { getMyHousehold } from "@/utils/supabase/household";

export default function Page() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">1 / 2 좋아하는 메뉴</h1>
        <LogoutButton />
      </div>
      <p className="text-sm text-neutral-500">처음 로그인하면 여기로 와요. 메뉴 고르기는 S4에서 만들어요</p>
      <Suspense fallback={<p className="text-sm">불러오는 중…</p>}>
        <MyHousehold />
      </Suspense>
    </main>
  );
}

// 로그인 정보를 읽는 부분 (요청마다 읽어서 Suspense 안에 둠)
async function MyHousehold() {
  const { user, seats } = await getMyHousehold();
  return (
    <div className="space-y-2 rounded-lg border border-neutral-200 p-3 text-sm">
      <p>로그인 : {user.email ?? "이메일 없음"}</p>
      <p>우리 집 자리</p>
      <ul className="list-disc pl-5">
        {seats.map((s) => (
          <li key={s.slot}>
            자리 {s.slot} : {s.user_id === user.id ? "나" : s.user_id ? "상대" : "빈자리"}
          </li>
        ))}
      </ul>
    </div>
  );
}
