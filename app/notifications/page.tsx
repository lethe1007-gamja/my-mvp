// S24 : 알림 목록 (decisions B7). "챙길 것"(담아 둔 메뉴 기한·답 없는 물어보기) + "상대가 한 일"(최근 2주). 최신이 위, 누르면 그 화면으로
// 기록 화면과 차이 : 기록 = 우리 집에서 일어난 모든 일, 알림 = 상대가 나에게 알려야 하는 것만
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { loadNotifs, type Notif } from "@/utils/notifications";
import { BottomNav, Empty, Header, LinkBtn, Screen } from "@/components/ui";
import { Bell } from "lucide-react";
import MarkSeen from "./MarkSeen";
import LoadingList from "@/components/Loading";

export default function Page() {
  return (
    <Screen>
      <Header title="알림" backHref="/home" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Suspense
          fallback={
            <LoadingList className="p-4" />
          }
        >
          <Body />
        </Suspense>
      </div>
      <BottomNav />
    </Screen>
  );
}

// 몇 분 전 / 몇 시간 전 / 며칠 전
function ago(at: string) {
  const min = Math.floor((Date.now() - new Date(at).getTime()) / 60000);
  if (min < 1) return "방금";
  if (min < 60) return `${min}분 전`;
  if (min < 60 * 24) return `${Math.floor(min / 60)}시간 전`;
  return `${Math.floor(min / 60 / 24)}일 전`;
}

// 이번에 처음 보는 알림 (열기 전 기준. 열면 읽음이 되지만 이 화면에선 빨간 점으로 남겨 둠)
const isNew = (at: string, seenAt: string | null) => !seenAt || at > seenAt;

async function Body() {
  await connection();
  const n = await loadNotifs(await createClient());
  if (!n) redirect("/login");
  return (
    <>
      <MarkSeen />
      {n.items.length === 0 ? (
        // 빈 화면 : 공통 Empty (design.md 5장 17번, 12-19 검수)
        <div className="p-4">
          <Empty
            icon={<Bell size={40} strokeWidth={1.75} />}
            title="새 알림이 없어요"
            desc="우리 집에서 한 일 전체는 기록에서 볼 수 있어요"
            action={<LinkBtn href="/records">기록 보기</LinkBtn>}
          />
        </div>
      ) : (
        <>
          <List
            title="챙길 것"
            items={n.items.filter((i) => i.care)}
            seenAt={n.seenAt}
          />
          <List
            title="짝꿍이 한 일 · 최근 2주"
            items={n.items.filter((i) => !i.care)}
            seenAt={n.seenAt}
          />
          <p className="px-4 py-3 text-xs text-gray-500">
            우리 집에서 한 일 전체는 기록에서 볼 수 있어요
          </p>
        </>
      )}
    </>
  );
}

function List({
  title,
  items,
  seenAt,
}: {
  title: string;
  items: Notif[];
  seenAt: string | null;
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <p className="px-4 pb-1 pt-4 text-xs font-semibold text-gray-600">
        {title}
      </p>
      <ul className="divide-y divide-gray-200">
        {items.map((i) => (
          <li key={i.key}>
            <Link href={i.href} className="flex items-start gap-3 px-4 py-3">
              <span
                className={
                  "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full " +
                  (isNew(i.at, seenAt) ? "bg-error" : "bg-gray-300")
                }
              />
              <span className="min-w-0 flex-1 text-sm">{i.text}</span>
              <span className="shrink-0 text-xs text-gray-500">
                {ago(i.at)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
