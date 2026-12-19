// S24 : 알림 목록 (decisions B7). "챙길 것"(담아 둔 메뉴 기한·답 없는 물어보기) + "상대가 한 일"(최근 2주). 최신이 위, 누르면 그 화면으로
// 기록 화면과 차이 : 기록 = 우리 집에서 일어난 모든 일, 알림 = 상대가 나에게 알려야 하는 것만
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { loadNotifs, type Notif } from "@/utils/notifications";
import { BottomNav, Empty, Header, LinkBtn, Screen } from "@/components/ui";
import { Bell, ChevronRight } from "lucide-react";
import MarkSeen from "./MarkSeen";
import ShareAgain from "./ShareAgain";
import LoadingList from "@/components/Loading";

export default function Page({ searchParams }: PageProps<"/notifications">) {
  return (
    <Screen>
      <Header title="알림" backHref="/home" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Suspense
          fallback={
            <LoadingList className="p-4" />
          }
        >
          {searchParams.then((sp) => (
            <Body demo={process.env.NODE_ENV !== "production" && sp.demo === "1"} />
          ))}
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

// 화면 확인용 예시 알림 (개발 서버에서 ?demo=1 일 때만, 배포에서는 안 씀). 문구는 utils/notifications.ts와 같은 틀
function demoNotifs(): { items: Notif[]; seenAt: string } {
  const ago = (h: number) => new Date(Date.now() - h * 3600000).toISOString();
  return {
    seenAt: ago(5), // 5시간 전에 마지막으로 봄 → 그 뒤 알림만 빨간 점
    items: [
      { key: "d1", at: ago(1), text: "주말 밀프렙 물어본 지 하루, 아직 답이 없어요", action: "링크 다시 보내기", share: { path: "/ask/demo", text: "이번 주말 뭐 만들까? 시금치된장전골, 과일갈비찜 중에 골라 줘" }, href: "/home?tab=weekend", care: true },
      { key: "d2", at: ago(30), text: "돈육된장찌개 냉동 보관 3일 남았어요 · 2번 남음", href: "/home", care: true },
      { key: "d3", at: ago(0.3), text: "지민이 답했어요 · 도토리온국수, 버섯순두부찌개", href: "/home" },
      { key: "d4", at: ago(3), text: "지민이 오늘 저녁 메뉴를 물어봤어요", href: "/home" },
      { key: "d5", at: ago(26), text: "지민이 주말 메뉴를 정했어요 · 시금치된장전골, 과일갈비찜", href: "/home?tab=weekend" },
      { key: "d6", at: ago(72), text: "지민이 레시피를 공유했어요 · 무사골 곰탕", href: "/recipes/454" },
    ],
  };
}

async function Body({ demo }: { demo: boolean }) {
  await connection();
  const n = demo ? demoNotifs() : await loadNotifs(await createClient());
  if (!n) redirect("/login");
  return (
    <>
      {!demo && <MarkSeen />}
      {n.items.length === 0 ? (
        // 빈 화면 : 공통 Empty (design.md 5장 17번, 12-19 검수)
        <div className="p-4">
          <Empty
            icon={<Bell size={40} strokeWidth={1.75} />}
            title="새 알림이 없어요"
            desc="우리 집에서 한 일 전체는 기록에서 볼 수 있어요"
            action={<LinkBtn href="/records" size="md" fit>기록 보기</LinkBtn>} /* 12-19 작성자 : 기록 빈 화면 버튼과 같은 모양 (프라이머리 · 중간 크기 · 글자 폭 가운데) */
          />
        </div>
      ) : (
        <div className="space-y-6 px-4 pb-4 pt-4">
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
          <Link href="/records" className="press mx-2 flex items-center justify-center gap-0.5 border-t border-gray-200 pt-5 text-[13px] text-gray-600">
            우리 집에서 한 일 전체는 기록에서 볼 수 있어요 <ChevronRight size={16} aria-hidden />
          </Link>
        </div>
      )}
    </>
  );
}

// 알림 글을 첫 " · " 앞뒤로 나눔 (예 : "지민이 답했어요" / "도토리온국수, 버섯순두부찌개")
const SEP = " · ";
const head = (t: string) => (t.includes(SEP) ? t.slice(0, t.indexOf(SEP)) : t);
const tail = (t: string) => (t.includes(SEP) ? t.slice(t.indexOf(SEP) + SEP.length) : "");

// 12-19 작성자 : 카드 없이 회색 바탕 위에 바로. 기록 화면과 같은 글자 크기(묶음 제목 15px SemiBold) · 회색 구분선 · 좌우 24px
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
    <section className="mx-2 border-t border-gray-200 pt-6 first:border-t-0 first:pt-2">
      <p className="text-[15px] font-semibold">{title}</p>
      <ul className="mt-1 divide-y divide-gray-200">
        {items.map((i) => {
          const fresh = isNew(i.at, seenAt);
          return (
            <li key={i.key}>
              <Link href={i.href} className={"press flex items-start gap-3 " + (i.action ? "pb-2 pt-3.5" : "py-3.5")}>
                <span
                  aria-label={fresh ? "새 알림" : undefined}
                  className={"mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full " + (fresh ? "bg-brand" : "bg-gray-300")} // 12-19 작성자 : 새 알림 점은 프라이머리 주황
                />
                {/* 12-19 작성자 : " · " 뒤(메뉴 이름 등)는 다음 줄로. 단어 중간에서 안 끊김(break-keep) */}
                <span className={"min-w-0 flex-1 break-keep text-sm leading-[1.5] " + (fresh ? "font-semibold text-gray-900" : "text-gray-600")}>
                  {head(i.text)}
                  {tail(i.text) && <span className="block">{tail(i.text)}</span>}
                </span>
                <span className="shrink-0 pt-px text-xs text-gray-500">{ago(i.at)}</span>
              </Link>
              {/* 할 일 버튼 : 링크 밖에 따로 (링크 안에 버튼을 넣지 않음). 글과 왼쪽 끝을 맞춤(점 6px + 사이 12px) */}
              {i.action && (
                <div className="pb-3.5 pl-[18px]">
                  {i.share ? <ShareAgain label={i.action} path={i.share.path} text={i.share.text} /> : null}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
