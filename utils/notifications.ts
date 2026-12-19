// S24 : 종 알림 (decisions B7, 2026-12-10 작성자 결정으로 "챙김" 추가). 최신이 위
// 상대가 한 일 (최근 2주) : 물어보기 받음 · 내 물어보기에 답 옴 · 주말 메뉴 정함 · 우리 집에 들어옴
//   + 공유 받음 (S23, 상대가 만든 공유 링크)
// 챙김 (지금 상태로 계산, 해결되면 사라짐)
//   담아 둔 메뉴 : 냉동 보관 일수(recipes.freeze_days)가 있으면 기한 3일 전부터, 없으면 만든 지 14일 [가정]이 지나도 남아 있을 때
//   답 없는 물어보기 : 오늘 저녁 2시간, 주말 하루 [가정] 동안 답이 없고 아직 열려 있을 때
// 따로 저장하지 않고 그때그때 읽음. 점 = 내 notif_seen_at 뒤에 생긴 것이 있음
import type { SupabaseClient } from "@supabase/supabase-js";
import { callName, josa } from "./profile";
import { currentUser } from "./supabase/user";

export type Notif = {
  key: string;
  at: string;
  text: string;
  href: string;
  care?: boolean;
  action?: string; // 줄 아래 작은 터셔리 버튼 글자 (12-19, 예 : "링크 다시 보내기")
  share?: { path: string; text: string }; // action을 누르면 이 링크로 휴대폰 공유 창 (없으면 복사). path는 /ask/토큰
};

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const TAB_NAME = { today: "오늘 저녁", weekend: "주말 밀프렙" } as const;
const OLD_DAYS = 14; // 만든 지 이만큼 지나면 "먼저 꺼내 드세요" [가정]
const WARN_DAYS = 3; // 냉동 보관 기한 며칠 전부터 알릴지 [가정]
const NO_ANSWER = { today: 2 * HOUR, weekend: 24 * HOUR }; // 답 없음으로 볼 시간 [가정]

// 2주 전 (요청마다 새로 읽는 화면에서만 부름)
function twoWeeksAgo() {
  return new Date(Date.now() - 14 * DAY).toISOString();
}

export async function loadNotifs(
  supabase: SupabaseClient,
): Promise<{ items: Notif[]; unseen: boolean; seenAt: string | null } | null> {
  const user = await currentUser(supabase);
  if (!user) return null;
  const since = twoWeeksAgo();
  // 떠난 사람(S31) 자리도 이름을 보여 주려고 우리 집 자리를 모두 읽음
  const now = Date.now();
  const [
    { data: seats },
    { data: asks },
    { data: events },
    { data: preps },
    { data: ate },
    { data: shares },
  ] = await Promise.all([
    supabase
      .from("seats")
      .select("id, user_id, name, slot, notif_seen_at, joined_at"),
    supabase
      .from("asks")
      .select(
        "id, tab, token, created_by, created_at, answered_at, answer_liked, answer_all_bad, recipe_ids, closed_at, expires_at",
      )
      .or(`created_at.gte.${since},answered_at.gte.${since}`),
    supabase
      .from("events")
      .select("id, at, seat_id, recipes(name)")
      .eq("type", "weekend_decided")
      .gte("at", since),
    supabase
      .from("prep_items")
      .select(
        "id, recipe_id, stored_count, done_at, recipes(name, freeze_days)",
      )
      .not("done_at", "is", null),
    supabase
      .from("events")
      .select("prep_item_id, amount")
      .eq("type", "ate")
      .not("prep_item_id", "is", null),
    supabase.from("shares").select("id, token, kind, recipe_ids, created_by, created_at").gte("created_at", since),
  ]);
  const me = (seats ?? []).find((s) => s.user_id === user.id);
  if (!me) return null;
  const who = (seatId: string | null) => {
    const s = (seats ?? []).find((x) => x.id === seatId);
    return josa(callName(s?.name), "이", "가");
  };
  const partner = (seats ?? []).find((s) => s.id !== me.id && s.slot !== null);
  const items: Notif[] = [];

  // 물어본 메뉴 이름
  const ids = [
    ...new Set([
      ...(asks ?? []).flatMap((a) => (a.answer_liked ?? []) as number[]),
      ...(asks ?? []).flatMap((a) => (a.recipe_ids ?? []) as number[]), // 답 없는 물어보기를 다시 보낼 때 문구 (12-19)
      ...(shares ?? []).flatMap((s) => s.recipe_ids as number[]),
    ]),
  ];
  const { data: names } = ids.length
    ? await supabase.from("recipes").select("id, name").in("id", ids)
    : { data: [] };
  const nameOf = (id: number) =>
    names?.find((n) => n.id === id)?.name ?? "메뉴";

  for (const a of asks ?? []) {
    const tab = a.tab as "today" | "weekend";
    // ① 상대가 나에게 물어봄
    if (a.created_by && a.created_by !== me.id && a.created_at >= since)
      items.push({
        key: `ask-${a.id}`,
        at: a.created_at,
        text: `${who(a.created_by)} ${TAB_NAME[tab]} 메뉴를 물어봤어요`,
        href: `/ask/${a.token}`,
      });
    // ② 내가 물어본 것에 답이 옴 (답하는 사람은 링크를 받은 상대)
    if (a.created_by === me.id && a.answered_at && a.answered_at >= since) {
      const liked = ((a.answer_liked ?? []) as number[]).map(nameOf);
      const what =
        a.answer_all_bad || liked.length === 0
          ? "다 별로래요"
          : `${liked.join(", ")}`;
      items.push({
        key: `answer-${a.id}`,
        at: a.answered_at,
        text: `${who(partner?.id ?? null)} 답했어요 · ${what}`,
        href: tab === "weekend" ? "/home?tab=weekend" : "/home",
      });
    }
  }

  // ③ 상대가 주말 메뉴를 정함 (한 번에 정한 메뉴는 한 줄로)
  type Ev = {
    id: number;
    at: string;
    seat_id: string | null;
    recipes: { name: string } | null;
  };
  const groups = new Map<string, Ev[]>();
  for (const e of (events ?? []) as unknown as Ev[]) {
    if (e.seat_id === me.id) continue;
    const k = `${e.seat_id}|${e.at}`;
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }
  for (const [k, es] of groups)
    items.push({
      key: `decided-${k}`,
      at: es[0].at,
      text: `${who(es[0].seat_id)} 주말 메뉴를 정했어요 · ${es.map((e) => e.recipes?.name ?? "메뉴").join(", ")}`,
      href: "/home?tab=weekend",
    });

  // 상대가 우리 집에 들어옴
  for (const st of seats ?? [])
    if (st.id !== me.id && st.joined_at && st.joined_at >= since)
      items.push({
        key: `joined-${st.id}`,
        at: st.joined_at,
        text: `${who(st.id)} 우리 집에 들어왔어요`,
        href: "/home",
      });

  // 챙김 : 담아 둔 메뉴
  const eaten = new Map<string, number>();
  for (const e of ate ?? [])
    eaten.set(
      e.prep_item_id as string,
      (eaten.get(e.prep_item_id as string) ?? 0) + (e.amount ?? 0),
    );
  type Prep = {
    id: string;
    stored_count: number | null;
    done_at: string;
    recipes: { name: string; freeze_days: number | null } | null;
  };
  for (const pi of (preps ?? []) as unknown as Prep[]) {
    const left = (pi.stored_count ?? 0) - (eaten.get(pi.id) ?? 0);
    if (left <= 0) continue;
    const name = pi.recipes?.name ?? "메뉴";
    const made = new Date(pi.done_at).getTime();
    const fd = pi.recipes?.freeze_days ?? null;
    if (fd) {
      const until = made + fd * DAY;
      const warnAt = until - WARN_DAYS * DAY;
      if (now < warnAt) continue;
      const days = Math.ceil((until - now) / DAY);
      const over = days <= 0;
      items.push({
        key: `freeze-${pi.id}-${over ? "over" : "warn"}`,
        at: new Date(over ? until : warnAt).toISOString(),
        text: over
          ? `${name} 냉동 보관 기한이 지났어요 · ${left}번 남음`
          : `${name} 냉동 보관 ${days}일 남았어요 · ${left}번 남음`,
        href: "/home",
        care: true,
      });
    } else if (now - made >= OLD_DAYS * DAY) {
      items.push({
        key: `old-${pi.id}`,
        at: new Date(made + OLD_DAYS * DAY).toISOString(),
        text: `${name} 만든 지 ${Math.floor((now - made) / DAY)}일 · ${left}번 남았어요. 먼저 꺼내 드세요`,
        href: "/home",
        care: true,
      });
    }
  }

  // 챙김 : 내가 물어봤는데 답이 없음 (아직 열려 있는 것만)
  for (const a of asks ?? []) {
    const tab = a.tab as "today" | "weekend";
    if (
      a.created_by !== me.id ||
      a.answered_at ||
      a.closed_at ||
      new Date(a.expires_at).getTime() <= now
    )
      continue;
    const due = new Date(a.created_at).getTime() + NO_ANSWER[tab];
    if (now < due) continue;
    items.push({
      key: `noanswer-${a.id}`,
      at: new Date(due).toISOString(),
      text: `${TAB_NAME[tab]} 물어본 지 ${tab === "today" ? "2시간" : "하루"}, 아직 답이 없어요`,
      action: "링크 다시 보내기",
      share: {
        path: `/ask/${a.token}`,
        text: `${tab === "weekend" ? "이번 주말 뭐 만들까?" : "오늘 저녁 뭐 먹을까?"} ${((a.recipe_ids ?? []) as number[]).map(nameOf).join(", ")} 중에 골라 줘`,
      },
      href: tab === "weekend" ? "/home?tab=weekend" : "/home",
      care: true,
    });
  }

  // 상대가 공유함 (S23) : 링크를 누르면 공유 화면으로
  const SHARE_WHAT = { today: "오늘 저녁 메뉴를", weekend: "주말 메뉴를", recipe: "레시피를" } as const;
  for (const sh of shares ?? [])
    if (sh.created_by && sh.created_by !== me.id)
      items.push({
        key: `share-${sh.id}`,
        at: sh.created_at,
        text: `${who(sh.created_by)} ${SHARE_WHAT[sh.kind as keyof typeof SHARE_WHAT]} 공유했어요 · ${(sh.recipe_ids as number[]).map(nameOf).join(", ")}`,
        href: `/share/${sh.token}`,
      });

  items.sort((a, b) => b.at.localeCompare(a.at));
  const seenAt = me.notif_seen_at as string | null;
  return { items, unseen: items.some((i) => !seenAt || i.at > seenAt), seenAt };
}
