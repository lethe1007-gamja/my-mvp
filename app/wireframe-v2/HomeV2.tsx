"use client";

// 와이어프레임 v2 홈 : 실제 앱 홈(app/home/page.tsx · CandidateList.tsx · FrozenCards.tsx)과 같은 구조·문구를 가짜 데이터로 돌림
// 근거 : 2026-12-14 기준 실제 화면. 데이터·DB 없이 이 안의 상태만 바뀜. 디자인은 ui2.tsx와 v2.css에서 먼저 바꿔 봄
import { useState } from "react";
import { ALL, DATE_LABEL, PARTNER, TODAY_LIST, WEEKEND_LIST, tagsOf, type Ask, type Frozen, type PrepItem, type Rec, type World } from "./data";
import { Btn, Card, LoadingList, Popup, Sheet, Stepper, Tags, Thumb } from "./ui2";

type Tab = "today" | "weekend";
const MAX = 3;
export type Flash = (text: string, undo?: () => void) => void;

const TEXT = {
  weekend: {
    label: "주말 밀프렙",
    top: "이번 주말 추천",
    asked: "상대에게 물어본 주말 메뉴",
    ask: "이번 주말 뭐 만들까?",
    done: "이번 주말 메뉴를 정했어요",
    max: "주말 메뉴는 3개까지 정할 수 있어요",
    title: "이번 주말에 넉넉히 만들 메뉴",
    sub: "1시간 안 · 얼려 둘 수 있어요 · 동그라미로 최대 3개 골라 정하거나 물어봐요",
    empty: "두 사람에게 맞는 주말 메뉴가 아직 없어요 · 못 먹는 것을 줄이면 더 보여요",
  },
  today: {
    label: "오늘 저녁",
    top: "오늘의 추천",
    asked: "상대에게 물어본 오늘 저녁",
    ask: "오늘 저녁 뭐 먹을까?",
    done: "오늘 저녁 메뉴를 정했어요",
    max: "오늘 저녁 메뉴는 3개까지 정할 수 있어요",
    title: "오늘은 간단하게",
    sub: "30분 · 냄비·팬 1개 · 동그라미로 최대 3개 골라 정하거나 물어봐요",
    empty: "두 사람에게 맞는 오늘 저녁 메뉴가 아직 없어요 · 못 먹는 것을 줄이면 더 보여요",
  },
} as const;

// 조사 (이/가, 은/는, 을/를, 으로/로)
function josa(word: string, a: string, b: string) {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  const fin = c >= 0 && c < 11172 ? c % 28 : 0;
  if (a === "으로") return word + (fin === 0 || fin === 8 ? "로" : "으로");
  return word + (fin === 0 ? b : a);
}

export default function HomeV2({
  tab,
  setTab,
  world,
  setWorld,
  flash,
  go,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  world: World;
  setWorld: (w: World) => void;
  flash: Flash;
  go: (name: string) => void;
}) {
  const [loginReason, setLoginReason] = useState<string | null>(null);
  const { guest, alone, review, loading } = world;

  return (
    <>
      {/* 위 제목줄 : 우리 집 / 알림 / 두 사람 동그라미 */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4">
        <span className="text-sm font-semibold">우리 집</span>
        <div className="flex items-center gap-2">
          {!guest && (
            <button aria-label="알림" onClick={() => go("알림")} className="relative flex h-8 w-8 items-center justify-center text-lg">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" strokeLinejoin="round" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" strokeLinecap="round" />
              </svg>
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
            </button>
          )}
          <div className="flex -space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-neutral-300 p-1 text-center text-[9px] leading-tight text-neutral-600">{guest ? "기본" : "짧은 머리"}</div>
            <div
              className={
                "flex h-8 w-8 items-center justify-center rounded-full p-1 text-center text-[9px] leading-tight " +
                (alone || guest ? "border-2 border-dashed border-neutral-300 bg-neutral-100 text-neutral-400" : "bg-neutral-300 text-neutral-600")
              }
            >
              {alone || guest ? "" : "긴 머리"}
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {/* 탭 버튼 */}
        <div className="flex rounded-xl bg-neutral-100 p-1">
          {(
            [
              ["today", "오늘 저녁"],
              ["weekend", "주말 밀프렙"],
            ] as const
          ).map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} className={"flex-1 rounded-lg py-2 text-center text-sm " + (tab === key ? "bg-white font-semibold shadow-sm" : "text-neutral-500")}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingList />
        ) : (
          <>
            {guest && (
              <button onClick={() => setLoginReason("로그인하면 고른 메뉴와 기록이 저장돼요")} className="flex w-full items-center justify-between rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600">
                <span>비회원으로 둘러보는 중이에요 · 로그인하기</span>
                <span>›</span>
              </button>
            )}
            {!guest && alone && (
              <button onClick={() => go("상대 초대")} className="flex w-full items-center justify-between rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600">
                <span>혼자 쓰는 중이에요 · 상대 초대하기</span>
                <span>›</span>
              </button>
            )}
            {!guest && review && (
              <Card>
                <p className="text-sm font-semibold">지난 주말 메뉴 어땠어요?</p>
                <p className="text-xs text-neutral-500">된장찌개 · 닭볶음탕</p>
                <div className="mt-2">
                  <Btn onClick={() => go("평가")}>평가하기</Btn>
                </div>
              </Card>
            )}
            {tab === "today" ? <TodayTab world={world} setWorld={setWorld} flash={flash} go={go} login={setLoginReason} /> : <WeekendTab world={world} setWorld={setWorld} flash={flash} go={go} login={setLoginReason} />}
          </>
        )}
      </div>

      {/* 로그인 필요 시트 (비회원) */}
      <Sheet inFrame open={loginReason !== null} onClose={() => setLoginReason(null)}>
        <p className="text-sm font-semibold">로그인이 필요해요</p>
        <p className="text-[11px] text-neutral-500">{loginReason}</p>
        <Btn onClick={() => { setLoginReason(null); setWorld({ ...world, guest: false }); flash("로그인했어요"); }}>카카오로 시작하기</Btn>
        <Btn ghost onClick={() => { setLoginReason(null); setWorld({ ...world, guest: false }); flash("로그인했어요"); }}>Google로 시작하기</Btn>
        <p className="pt-1 text-[11px] text-neutral-400">지금까지 고른 입맛은 그대로 가져가요</p>
      </Sheet>
    </>
  );
}

type TabProps = { world: World; setWorld: (w: World) => void; flash: Flash; go: (name: string) => void; login: (reason: string) => void };

// ---------- 오늘 저녁 ----------
function TodayTab({ world, setWorld, flash, go, login }: TabProps) {
  const { guest, today } = world;
  const setToday = (p: Partial<World["today"]>) => setWorld({ ...world, today: { ...today, ...p } });
  const hasFrozen = today.frozen.some((f) => f.stored - f.eaten > 0);
  return (
    <>
      {today.frozen.length > 0 && !guest ? (
        <FrozenCards items={today.frozen} onChange={(frozen) => setToday({ frozen })} flash={flash} go={go} />
      ) : (
        <WeekendHint names={guest ? [] : today.weekendNames} asking={guest ? false : today.weekendAsking} go={go} />
      )}
      <CandidateList
        tab="today"
        guest={guest}
        empty={world.empty}
        hasFrozen={hasFrozen}
        ask={guest ? null : today.ask}
        setAsk={(ask) => setToday({ ask })}
        decidedIds={guest ? [] : today.decided}
        setDecided={(decided) => setToday({ decided })}
        flash={flash}
        go={go}
        login={login}
      />
    </>
  );
}

// 주말 안내 카드 (얼려 둔 메뉴가 없을 때)
function WeekendHint({ names, asking, go }: { names: string[]; asking: boolean; go: (n: string) => void }) {
  return (
    <Card>
      {names.length > 0 ? (
        <>
          <p className="text-[11px] text-neutral-400">이번 주말 밀프렙 · 결정 메뉴 {names.length}개</p>
          <p className="mt-0.5 text-sm font-semibold">{names.join(" · ")} 만들어요</p>
          <p className="mt-0.5 text-[11px] text-neutral-500">다 만들어 담아 두면 평일 저녁엔 여기서 꺼내 먹어요</p>
          <button onClick={() => go("주말 밀프렙 탭")} className="mt-2 inline-block text-xs text-neutral-600 underline">
            장보기·완료하러 가기 ›
          </button>
        </>
      ) : asking ? (
        <>
          <p className="text-sm font-semibold">{josa(PARTNER, "이", "가")} 이번 주말 메뉴를 고르는 중이에요</p>
          <button onClick={() => go("주말 밀프렙 탭")} className="mt-2 inline-block text-xs text-neutral-600 underline">
            주말 밀프렙 보기 ›
          </button>
        </>
      ) : (
        <>
          <p className="text-sm font-semibold">주말에 넉넉히 만들어 두면 평일이 편해요</p>
          <p className="mt-0.5 text-[11px] text-neutral-500">한 번 만들어 3~4번 꺼내 먹어요 · 두 사람 입맛에 맞춰 골라 드려요</p>
          <div className="mt-2">
            <Btn onClick={() => go("주말 밀프렙 탭")}>주말 메뉴 고르기 ›</Btn>
          </div>
        </>
      )}
    </Card>
  );
}

// 얼려 둔 메뉴 카드 (S19)
function FrozenCards({ items, onChange, flash, go }: { items: Frozen[]; onChange: (f: Frozen[]) => void; flash: Flash; go: (n: string) => void }) {
  const [fix, setFix] = useState(false);
  const bump = (id: string, d: 1 | -1, undo = false) => {
    const it = items.find((i) => i.id === id)!;
    onChange(items.map((i) => (i.id === id ? { ...i, eaten: i.eaten + d } : i)));
    if (undo) flash("되돌렸어요");
    else if (d === 1 && !fix) flash(`${it.name} 1번 꺼내 먹었어요`, () => bump(id, -1, true));
    else flash("꺼내 먹은 번 수를 고쳤어요");
  };
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-neutral-400">이번 주 담아 둔 주말 메뉴</p>
        <button className="text-[11px] text-neutral-500 underline" onClick={() => setFix(!fix)}>
          {fix ? "닫기" : "수 고치기"}
        </button>
      </div>
      <div className="mt-2 space-y-3">
        {items.map((i) => {
          const left = i.stored - i.eaten;
          return (
            <div key={i.id} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <button onClick={() => go(`레시피 · ${i.name}`)} className="text-sm font-semibold">
                  {i.name}
                </button>
                <div className="mt-1 flex flex-wrap gap-1">
                  {Array.from({ length: i.stored }, (_, k) => (
                    <span key={k} className={"h-1.5 w-5 rounded-full " + (k < i.eaten ? "bg-neutral-800" : "bg-neutral-300")} />
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-neutral-500">{left > 0 ? `담아 둔 ${i.stored}번 중 ${i.eaten}번 먹음 · 남은 ${left}번` : `${i.stored}번 다 먹었어요 ✓`}</p>
              </div>
              {left > 0 ? (
                <button onClick={() => bump(i.id, 1)} className="shrink-0 rounded-lg bg-neutral-800 px-3 py-2 text-xs text-white">
                  꺼내 먹었어요 +1
                </button>
              ) : (
                <span className="shrink-0 rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-500">다 먹음</span>
              )}
            </div>
          );
        })}
      </div>
      {fix && (
        <div className="mt-3 space-y-2 border-t border-neutral-200 pt-3">
          {items.map((i) => (
            <div key={i.id} className="flex items-center justify-between text-xs">
              <span>{i.name} · 꺼내 먹은 번 수</span>
              <Stepper value={i.eaten} min={0} max={i.stored} onChange={(v) => bump(i.id, v > i.eaten ? 1 : -1)} />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// ---------- 주말 밀프렙 ----------
function WeekendTab({ world, setWorld, flash, go, login }: TabProps) {
  const { guest, weekend } = world;
  const setWeekend = (p: Partial<World["weekend"]>) => setWorld({ ...world, weekend: { ...weekend, ...p } });
  return (
    <CandidateList
      tab="weekend"
      guest={guest}
      empty={world.empty}
      ask={guest ? null : weekend.ask}
      setAsk={(ask) => setWeekend({ ask })}
      items={guest ? [] : weekend.items}
      setItems={(items) => setWeekend({ items })}
      flash={flash}
      go={go}
      login={login}
    />
  );
}

// ---------- 후보 목록 (오늘 저녁·주말 같이) ----------
function CandidateList({
  tab,
  guest,
  empty,
  hasFrozen = false,
  ask,
  setAsk,
  decidedIds = [],
  setDecided,
  items = [],
  setItems,
  flash,
  go,
  login,
}: {
  tab: Tab;
  guest: boolean;
  empty: boolean;
  hasFrozen?: boolean;
  ask: Ask;
  setAsk: (a: Ask) => void;
  decidedIds?: number[];
  setDecided?: (ids: number[]) => void;
  items?: PrepItem[];
  setItems?: (i: PrepItem[]) => void;
  flash: Flash;
  go: (n: string) => void;
  login: (reason: string) => void;
}) {
  const T = TEXT[tab];
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  const [swap, setSwap] = useState<number | null>(null); // 바꿀 주말 결정 메뉴 id
  const [full, setFull] = useState<number | null>(null); // 오늘 저녁 3개가 찼을 때 더 고른 메뉴
  const [showList, setShowList] = useState(false);
  const [active, setActive] = useState(0);

  // 결정 메뉴 (오늘 저녁 = 고른 메뉴, 주말 = 이번 주 회차)
  const decided = tab === "today" ? decidedIds : items.map((i) => i.id);
  const pool = tab === "today" ? TODAY_LIST : WEEKEND_LIST;
  const list: Rec[] = empty ? [] : pool.filter((r) => !decided.includes(r.id)); // 이번에 정한 메뉴는 후보에서 빠짐 (쿨타임)
  const room = MAX - decided.length;
  const weekendDecided = tab === "weekend" && items.length > 0;
  const allDone = weekendDecided && items.every((i) => i.done);
  const canAdd = weekendDecided && !allDone && room > 0;
  const waiting = ask !== null && ask.status === "waiting";
  const listVisible = tab === "today" || (weekendDecided ? canAdd && showList : !(waiting && !showList));
  const names = (ids: number[]) => ids.map((id) => ALL[id]?.name ?? "메뉴");

  function toggle(id: number) {
    if (picked.includes(id)) setPicked(picked.filter((p) => p !== id));
    else if (tab === "today" && !guest && room <= 0) setFull(id);
    else if (decided.length > 0 && picked.length >= room) flash(T.max);
    else if (picked.length >= MAX) flash("후보는 3개까지 고를 수 있어요");
    else setPicked([...picked, id]);
  }

  function decide(ids: number[]) {
    if (guest) return login("메뉴를 정하려면 로그인이 필요해요");
    const text =
      tab === "today" && decided.length > 0
        ? "결정 메뉴에 더했어요"
        : tab === "weekend" && decided.length > 0
          ? `${names(ids)[0]}도 만들어요 · 각각 적은 양`
          : tab === "weekend" && ids.length > 1
            ? `${ids.length}개로 정했어요 · 각각 적은 양`
            : T.done;
    if (tab === "today") setDecided?.([...decidedIds, ...ids]);
    else setItems?.([...items, ...ids.map((id) => ({ id, done: false, stored: null, eaten: 0 }))]);
    setAsk(null);
    setPicked([]);
    setShowList(false);
    flash(text);
  }

  function remove(id: number) {
    const name = ALL[id].name;
    const prevDecided = decidedIds;
    const prevItems = items;
    if (tab === "today") setDecided?.(decidedIds.filter((d) => d !== id));
    else setItems?.(items.filter((i) => i.id !== id));
    flash(`${josa(name, "을", "를")} 뺐어요`, () => {
      if (tab === "today") setDecided?.(prevDecided);
      else setItems?.(prevItems);
      flash("되돌렸어요");
    });
  }

  function swapTo(outId: number, r: Rec) {
    setItems?.(items.map((i) => (i.id === outId ? { ...i, id: r.id } : i)));
    setSwap(null);
    flash(`${ALL[outId].name} → ${josa(r.name, "으로", "로")} 바꿨어요`);
  }

  function replaceWith(outId: number, inId: number) {
    setDecided?.([...decidedIds.filter((d) => d !== outId), inId]);
    setFull(null);
    setPicked(picked.filter((p) => p !== inId));
    flash(`${josa(ALL[outId].name, "을", "를")} 빼고 ${josa(ALL[inId].name, "으로", "로")} 정했어요`);
  }

  function send(how: "share" | "copy") {
    setAsk({ status: "waiting", ids: picked, liked: [] });
    setSheet(false);
    setPicked([]);
    setShowList(false);
    flash(how === "copy" ? "링크를 복사했어요 · 상대에게 보내 주세요" : "보냈어요 · 상대가 고르면 여기 알려 드려요");
  }

  // ---------- 조각 ----------
  const askedCard = ask && (
    <Card>
      <p className="text-[11px] text-neutral-400">{T.asked.replace("상대", PARTNER)}</p>
      {ask.status !== "waiting" ? (
        <>
          <p className="mt-1 text-sm font-semibold">
            {ask.status === "allbad" ? `${josa(PARTNER, "은", "는")} 다 별로래요 · 다른 걸 골라 볼까요?` : `${josa(PARTNER, "이", "가")} 고른 메뉴 : ${names(ask.liked).join(", ")}`}
          </p>
          <div className="mt-2 space-y-1.5">
            {ask.ids.map((id) => {
              const ok = ask.liked.includes(id);
              return (
                <button key={id} onClick={() => go(`레시피 · ${ALL[id].name}`)} className={"flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs " + (ok ? "bg-neutral-800 text-white" : "bg-neutral-100 text-neutral-400")}>
                  <span>{ALL[id].name}</span>
                  <span>{ok ? `👍 ${PARTNER} · 레시피 보기 ›` : "—"}</span>
                </button>
              );
            })}
          </div>
          {ask.status === "answered" && ask.liked.length > 0 && (
            <div className="mt-2">
              <Btn onClick={() => decide(ask.liked)}>{ask.liked.length > 1 ? `${ask.liked.length}개 다 이걸로 정하기` : "이걸로 정하기"}</Btn>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="mt-1 text-sm font-semibold">{tab === "weekend" ? `${josa(PARTNER, "이", "가")} 고르는 중이에요` : `답 기다리는 중 · ${ask.ids.length}개`}</p>
          <p className="mt-0.5 text-[11px] text-neutral-500">{names(ask.ids).join(" · ")}</p>
          <button className="mt-2 text-[11px] text-neutral-500 underline" onClick={() => flash("링크를 복사했어요")}>
            링크 다시 복사
          </button>
          {tab === "weekend" && !showList && (
            <div className="mt-3">
              <Btn ghost onClick={() => setShowList(true)}>메신저로 답 받았어요 · 내가 대신 고르기</Btn>
            </div>
          )}
        </>
      )}
    </Card>
  );

  const listBlock = listVisible && (
    <>
      <div>
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-semibold">{weekendDecided ? "하나 더 고르기" : tab === "today" && hasFrozen ? "아니면 간단하게" : T.title}</p>
          <p className="text-[11px] text-neutral-400">{list.length}개</p>
        </div>
        <p className="mt-0.5 text-[11px] text-neutral-400">{weekendDecided ? `${room}개 더 정할 수 있어요 · 여러 개면 각각 적은 양` : T.sub}</p>
      </div>
      {list.length === 0 && <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">{T.empty}</p>}
      {list.map((r, idx) => {
        const on = picked.includes(r.id);
        const top = idx < 3 && !!r.ment;
        return (
          <Card key={r.id} selected={on}>
            <div className="flex items-center gap-3">
              <button onClick={() => go(`레시피 · ${r.name}`)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <Thumb name={r.name} />
                <div className="min-w-0 flex-1">
                  {top && !weekendDecided && <span className="mb-1 mr-1 inline-block rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] text-white">{T.top}</span>}
                  {top && !weekendDecided && <p className="text-[11px] text-neutral-500">{r.ment}</p>}
                  <p className="text-sm font-semibold">{r.name}</p>
                  <Tags items={tagsOf(r)} />
                </div>
              </button>
              <button
                onClick={() => toggle(r.id)}
                aria-label={on ? "후보에서 빼기" : "후보로 고르기"}
                className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs " + (on ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300 text-transparent")}
              >
                ✓
              </button>
            </div>
          </Card>
        );
      })}
      {picked.length > 0 && (
        <div className="sticky bottom-2 grid grid-cols-2 gap-2 pt-1">
          <Btn ghost onClick={() => decide(picked)}>바로 정하기</Btn>
          <Btn onClick={() => (guest ? login("상대에게 물어보려면 로그인이 필요해요") : setSheet(true))}>{picked.length}개 물어보기</Btn>
        </div>
      )}
    </>
  );

  return (
    <div className="space-y-3">
      {/* 오늘 저녁 결정 메뉴 */}
      {tab === "today" && decidedIds.length > 0 && (
        <Card selected>
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-neutral-400">
              <b className="mr-1 font-semibold text-neutral-700">{DATE_LABEL}</b>오늘 저녁 · 결정 메뉴 {decidedIds.length}개
            </p>
            <div className="flex gap-1.5">
              <button onClick={() => go("공유")} className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs">공유</button>
              <button onClick={() => go("장보기")} className="rounded-lg bg-neutral-800 px-3 py-1.5 text-xs text-white">장보기</button>
            </div>
          </div>
          <div className="mt-2 space-y-1.5">
            {decidedIds.map((id) => (
              <div key={id} className="flex items-center gap-1 rounded-lg bg-neutral-100 p-2">
                <button onClick={() => go(`레시피 · ${ALL[id].name}`)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <Thumb name={ALL[id].name} size="h-10 w-10" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{ALL[id].name}</span>
                    <span className="block text-[11px] text-neutral-500">{tagsOf(ALL[id]).slice(0, 2).filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="text-xs text-neutral-500">레시피 ›</span>
                </button>
                <XBtn name={ALL[id].name} onClick={() => remove(id)} />
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-neutral-400">오늘 하루만 여기 보여요 · 내일은 새로 골라요{room > 0 ? ` · 아래에서 ${room}개 더 정할 수 있어요` : ""}</p>
        </Card>
      )}

      {/* 주말 결정 메뉴 : 좌우로 넘기는 카드 */}
      {weekendDecided && (
        <>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] text-neutral-400">
                주말 밀프렙 · 결정 메뉴 {items.length}개 · {allDone ? "다 만들었어요" : `${items.filter((d) => d.done).length}/${items.length} 완료`}
              </p>
              <p className="text-sm font-semibold">이번 주말에 만들어요</p>
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => go("공유")} className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs">공유</button>
              <button onClick={() => go("장보기")} className="rounded-lg bg-neutral-800 px-3 py-1.5 text-xs text-white">장보기</button>
            </div>
          </div>
          <div
            onScroll={(e) => {
              const el = e.currentTarget;
              const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
              setActive(Math.round(el.scrollLeft / (w + 8)));
            }}
            className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1"
          >
            {items.map((d, i) => (
              <div key={d.id} className={"relative w-[85%] shrink-0 snap-center rounded-xl border bg-white p-3 " + (active === i ? "border-neutral-800" : "border-neutral-200")}>
                {!d.done && (
                  <span className="absolute right-2 top-2">
                    <XBtn name={ALL[d.id].name} onClick={() => remove(d.id)} />
                  </span>
                )}
                <button onClick={() => go(`레시피 · ${ALL[d.id].name}`)} className="block pr-8 text-left">
                  <p className="text-[11px] text-neutral-400">
                    {i + 1} / {items.length} · 정했어요
                  </p>
                  <p className="font-semibold">{ALL[d.id].name} ›</p>
                  <Tags items={tagsOf(ALL[d.id])} />
                </button>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-xs text-neutral-500">{d.done ? `다 만들었어요 ✓ · 담아 둔 ${d.stored ?? 0}번 · 꺼내 먹은 ${d.eaten}번` : "아직 안 만들었어요"}</p>
                  {!d.done && (
                    <button onClick={() => setSwap(d.id)} className="shrink-0 text-[11px] text-neutral-500 underline">
                      다른 메뉴로 바꾸기
                    </button>
                  )}
                </div>
              </div>
            ))}
            {canAdd && (
              <button
                onClick={() => {
                  setShowList(true);
                  setActive(items.length);
                }}
                className={"flex w-[85%] shrink-0 snap-center flex-col items-center justify-center rounded-xl border border-dashed p-3 text-sm text-neutral-500 " + (active === items.length ? "border-neutral-800" : "border-neutral-300")}
              >
                + 하나 더 만들기
                <span className="mt-1 text-[11px] text-neutral-400">최대 3개 · 여러 개면 각각 적은 양 · 아래에서 골라요</span>
              </button>
            )}
          </div>
          <div className="flex justify-center gap-1">
            {Array.from({ length: items.length + (canAdd ? 1 : 0) }, (_, i) => (
              <span key={i} className={"h-1.5 w-1.5 rounded-full " + (active === i ? "bg-neutral-800" : "bg-neutral-300")} />
            ))}
          </div>
        </>
      )}

      {!weekendDecided && askedCard}
      {listBlock}

      {/* 다 만들고 담아 둔 번 수 */}
      {weekendDecided && !allDone && (
        <>
          <div>
            <p className="text-sm font-semibold">다 만들었다면, 몇 번 먹을 만큼 담아 뒀어요?</p>
            <p className="text-[11px] text-neutral-400">두 사람이 함께 한 번 먹는 양이 1번이에요 · 냉장·냉동 모두 세요</p>
          </div>
          {items.map((d) => (
            <PrepRow
              key={d.id}
              item={d}
              lastOne={items.every((x) => x.id === d.id || x.done)}
              onSave={(count) => {
                setItems?.(items.map((x) => (x.id === d.id ? { ...x, done: true, stored: count } : x)));
                flash(d.done ? "담아 둔 번 수를 고쳤어요" : items.every((x) => x.id === d.id || x.done) ? "다 만들었어요! 오늘 저녁 탭에서 꺼내 먹을 때 눌러요" : `${ALL[d.id].name} 완료 · ${count}번 먹을 만큼 담아 뒀어요`);
              }}
            />
          ))}
        </>
      )}
      {allDone && (
        <Card>
          <p className="text-sm font-semibold">이번 주 밀프렙 끝</p>
          <p className="text-xs text-neutral-500">
            담아 둔 {items.reduce((a, d) => a + (d.stored ?? 0), 0)}번 중 {items.reduce((a, d) => a + d.eaten, 0)}번 꺼내 먹었어요 · 오늘 저녁 탭 맨 위에서 기록해요
          </p>
          <p className="mt-2 text-[11px] text-neutral-400">다음 주 후보는 월요일 새벽 4시에 열려요</p>
        </Card>
      )}

      {/* 물어보기 시트 */}
      <Sheet inFrame open={sheet} onClose={() => setSheet(false)}>
        <p className="text-sm font-semibold">
          {T.label} 후보 {picked.length}개 물어보기
        </p>
        <p className="text-[11px] text-neutral-500">{names(picked).join(" · ")}</p>
        <Btn onClick={() => send("share")}>카카오톡·메신저로 물어보기</Btn>
        <Btn ghost onClick={() => send("copy")}>링크 복사</Btn>
        <p className="pt-1 text-[11px] text-neutral-400">링크를 받은 사람은 로그인 없이 마음에 드는 걸 고를 수 있어요</p>
      </Sheet>
      {/* 다른 메뉴로 바꾸기 목록 */}
      <Sheet inFrame open={swap !== null} onClose={() => setSwap(null)}>
        <p className="text-sm font-semibold">{swap !== null && ALL[swap]?.name} 대신 만들 메뉴</p>
        <p className="text-[11px] text-neutral-500">겹치는 재료의 장보기 체크는 그대로 남아요</p>
        <div className="max-h-72 space-y-1.5 overflow-y-auto">
          {list.length === 0 && <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-500">바꿀 수 있는 메뉴가 없어요</p>}
          {list.map((r) => (
            <button key={r.id} onClick={() => swap !== null && swapTo(swap, r)} className="flex w-full items-center gap-3 rounded-lg bg-neutral-100 p-2 text-left">
              <Thumb name={r.name} size="h-10 w-10" />
              <span className="min-w-0 flex-1 text-sm font-semibold">{r.name}</span>
              <span className="text-xs text-neutral-500">바꾸기</span>
            </button>
          ))}
        </div>
      </Sheet>
      {/* 오늘 저녁 3개가 찼을 때 교체 팝업 */}
      <Popup inFrame open={full !== null} onClose={() => setFull(null)}>
        <p className="text-sm font-semibold">오늘 저녁 메뉴는 3개까지예요</p>
        <p className="text-[11px] text-neutral-500">{full !== null && josa(ALL[full].name, "으로", "로")} 바꾸려면 하나를 빼 주세요</p>
        {decidedIds.map((id) => (
          <button key={id} onClick={() => full !== null && replaceWith(id, full)} className="flex w-full items-center justify-between rounded-lg bg-neutral-100 p-3 text-left text-sm">
            <span className="font-semibold">{ALL[id].name}</span>
            <span className="text-xs text-neutral-500">빼고 교체</span>
          </button>
        ))}
        <Btn ghost onClick={() => setFull(null)}>지금대로 두기</Btn>
      </Popup>
    </div>
  );
}

// 결정 메뉴마다 "몇 번 먹을 만큼 담아 뒀어요?" −/+ [완료]
function PrepRow({ item, lastOne, onSave }: { item: PrepItem; lastOne: boolean; onSave: (count: number) => void }) {
  void lastOne;
  const [editing, setEditing] = useState(false);
  const [count, setCount] = useState(item.stored ?? ALL[item.id]?.servings ?? 3);
  const name = ALL[item.id].name;
  if (item.done && !editing)
    return (
      <div className="flex items-center justify-between rounded-lg border border-neutral-200 p-2 text-xs">
        <span>
          <b>{name}</b> · 다 만들었어요 ✓ {item.stored ?? 0}번
        </span>
        <button className="text-[11px] text-neutral-500 underline" onClick={() => setEditing(true)}>
          고치기
        </button>
      </div>
    );
  return (
    <div className="flex items-center gap-2 rounded-lg bg-neutral-100 p-2 text-xs">
      <span className="flex-1">{name}</span>
      <Stepper value={count} min={0} max={20} onChange={setCount} />
      <button
        disabled={count === 0}
        onClick={() => {
          setEditing(false);
          onSave(count);
        }}
        className="shrink-0 rounded-lg bg-neutral-800 px-3 py-1.5 text-white disabled:bg-neutral-200 disabled:text-neutral-400"
      >
        {item.done ? "저장" : "완료"}
      </button>
    </div>
  );
}

function XBtn({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`${name} 빼기`} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-200">
      ×
    </button>
  );
}

