// S23 : 공유 링크로 받은 사람이 보는 화면 (보기 전용). 로그인 없이 열쇠로 그 공유 1건만 (A4)
// 레시피 카드 + 합친 장보기 목록. 기간이 지나면 "기간이 지난 링크예요"
import LoadingList from "@/components/Loading";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { mergeIngredients, RECIPE_FOR_SHOPPING, type MenuRecipe } from "@/utils/shopping";
import { recipeTags } from "@/utils/recipeTags";
import { callName, josa } from "@/utils/profile";
import { Arrow, Card, Header, LinkBtn, Screen, Tags, Thumb } from "@/components/ui";

export default function Page({ params }: PageProps<"/share/[token]">) {
  return (
    <Screen>
      <Suspense fallback={<><Header title="" /><LoadingList className="p-6" /></>}>{params.then(({ token }) => <Share token={token} />)}</Suspense>
    </Screen>
  );
}

type ShareData = { status: "none" | "expired" | "ok"; kind?: "today" | "weekend" | "recipe"; recipe_ids?: number[]; sharer?: string | null; expires_at?: string };

// 만료 시각 → "12월 14일 새벽 4시" (한국 시간)
function untilLabel(at?: string) {
  if (!at) return "";
  const d = new Date(new Date(at).getTime() + 9 * 60 * 60 * 1000);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 새벽 4시`;
}
type Recipe = MenuRecipe & { id: number; minutes: number | null; servings: number | null; cookware: string | null; cookware_count: number | null; freezable: boolean; image_url: string | null };

const TITLE = { today: "오늘 저녁 메뉴", weekend: "이번 주말 메뉴", recipe: "레시피" } as const;

async function Share({ token }: { token: string }) {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_share", { p_token: token });
  const s = (data ?? { status: "none" }) as ShareData;

  if (s.status !== "ok" || !s.kind)
    return (
      <>
        <Header title="공유" />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="font-semibold">{s.status === "expired" ? "기간이 지난 링크예요" : "링크를 찾을 수 없어요"}</p>
          <p className="text-xs text-gray-600">{s.status === "expired" ? "오늘 저녁 공유는 그날, 주말 공유는 그 주 일요일까지 볼 수 있어요" : "주소를 다시 확인해 주세요"}</p>
          <div className="w-full pt-2">
            <LinkBtn href="/">허들링 클럽 둘러보기</LinkBtn>
          </div>
        </div>
      </>
    );

  const ids = s.recipe_ids ?? [];
  const { data: rows } = await supabase.from("recipes").select(`id, minutes, servings, cookware, cookware_count, freezable, image_url, ${RECIPE_FOR_SHOPPING}`).in("id", ids);
  const recipes = ids.flatMap((id) => ((rows ?? []) as unknown as Recipe[]).filter((r) => r.id === id));
  const lines = mergeIngredients(recipes);
  const who = callName(s.sharer);

  return (
    <>
      <Header title={TITLE[s.kind]} />
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <p className="text-sm">
          <b>{josa(who, "이", "가").slice(0, -1)}</b>{josa(who, "이", "가").slice(-1)} {s.kind === "recipe" ? "레시피를" : `${TITLE[s.kind]} ${recipes.length}개를`} 공유했어요
        </p>
        {recipes.map((r) => (
          <Link key={r.id} href={`/recipes/${r.id}`}>
            <Card>
              <div className="flex items-center gap-3">
                <Thumb src={r.image_url} name={r.name} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{r.name}</p>
                  <Tags items={recipeTags(r)} />
                </div>
                <span className="shrink-0 text-xs text-gray-600">레시피<Arrow /></span>
              </div>
            </Card>
          </Link>
        ))}
        <Card>
          <p className="text-sm font-semibold">장보기 목록 · {lines.length}개</p>
          <ul className="mt-2 space-y-1.5">
            {lines.map((l) => (
              <li key={l.id} className="flex items-baseline justify-between gap-2 text-sm">
                <span>
                  {l.name} {l.amount && <span className="text-gray-600">{l.amount}</span>}
                </span>
                {recipes.length > 1 && <span className="shrink-0 text-xs text-gray-500">{l.menus.join(" · ")}</span>}
              </li>
            ))}
          </ul>
        </Card>
        <p className="text-xs text-gray-500">알레르기는 확인용 안내이며 최종 확인은 직접 해 주세요 · 이 링크는 {untilLabel(s.expires_at)}까지 볼 수 있어요</p>
      </div>
    </>
  );
}
