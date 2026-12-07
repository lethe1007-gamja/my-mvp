"use client";

// 회색 와이어프레임 (가짜 데이터, 로그인·DB 없음)
// 근거 : docs/04_prd.md 3장. 메뉴·레시피 이름은 모두 예시예요.

import { useEffect, useState } from "react";

type Screen =
  | "login"
  | "joinConfirm"
  | "code"
  | "onb1"
  | "onb2"
  | "invitePrompt"
  | "invite"
  | "home"
  | "recipe"
  | "review"
  | "shorts"
  | "records"
  | "profile"
  | "avatar";
type Tab = "today" | "weekend";
type WeekStage = "none" | "sent" | "confirmed" | "cooked";

type Recipe = {
  name: string;
  time: string;
  pot: string;
  serving: string;
  note?: string;
  kind: "today" | "weekend";
};

const TODAY: Recipe[] = [
  { name: "참치 김치볶음밥", time: "20분", pot: "팬 1개", serving: "2인 1끼", kind: "today" },
  { name: "버섯 들깨 칼국수", time: "25분", pot: "냄비 1개", serving: "2인 1끼", kind: "today" },
  { name: "소고기 청경채 덮밥", time: "20분", pot: "팬 1개", serving: "2인 1끼", kind: "today" },
];
const WEEKEND: Recipe[] = [
  { name: "된장찌개", time: "40분", pot: "냄비 1개", serving: "2인 4끼", kind: "weekend" },
  { name: "무 소고기국", time: "50분", pot: "냄비 1개", serving: "2인 4끼", note: "12월 제철 무", kind: "weekend" },
  { name: "닭볶음탕", time: "55분", pot: "냄비 1개", serving: "2인 3끼", kind: "weekend" },
];
const CANT = ["오이", "고수", "내장", "날것", "매운 것", "버섯"];
const ALLERGY = ["갑각류", "견과류", "우유", "달걀", "밀", "대두"];
const LIKES = ["김치찌개", "된장찌개", "카레", "제육볶음", "비빔밥", "쌀국수", "닭볶음탕", "불고기", "떡볶이", "파스타"];
const LOOKS = ["짧은 머리", "긴 머리", "묶은 머리", "안경", "곱슬 머리"];
const NAMES = ["남편", "아내", "남자친구", "여자친구"];

// ---------- 작은 부품 ----------
function Chip({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={"rounded-full border px-3 py-1.5 text-sm " + (on ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300 bg-white text-neutral-700")}
    >
      {label}
    </button>
  );
}

function Btn({ children, onClick, ghost, disabled }: { children: React.ReactNode; onClick?: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={
        "w-full rounded-xl py-3 text-sm font-medium " +
        (disabled ? "bg-neutral-200 text-neutral-400" : ghost ? "border border-neutral-300 bg-white text-neutral-700" : "bg-neutral-800 text-white")
      }
    >
      {children}
    </button>
  );
}

function Box({ label, h = "h-24" }: { label: string; h?: string }) {
  return <div className={h + " flex items-center justify-center rounded-lg bg-neutral-200 text-xs text-neutral-500"}>{label}</div>;
}

function Card({ children, onClick, selected }: { children: React.ReactNode; onClick?: () => void; selected?: boolean }) {
  return (
    <div
      onClick={onClick}
      className={"rounded-xl border bg-white p-3 " + (selected ? "border-neutral-800 ring-1 ring-neutral-800" : "border-neutral-200") + (onClick ? " cursor-pointer" : "")}
    >
      {children}
    </div>
  );
}

function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-neutral-200 bg-white px-3">
      {onBack ? (
        <button onClick={onBack} className="w-8 text-lg">‹</button>
      ) : (
        <span className="w-8" />
      )}
      <div className="flex-1 text-center text-sm font-semibold">{title}</div>
      <div className="w-8 text-right">{right}</div>
    </div>
  );
}

function Meta({ r }: { r: Recipe }) {
  return (
    <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-neutral-500">
      <span className="rounded bg-neutral-100 px-1.5 py-0.5">{r.time}</span>
      <span className="rounded bg-neutral-100 px-1.5 py-0.5">{r.pot}</span>
      <span className="rounded bg-neutral-100 px-1.5 py-0.5">{r.serving}</span>
      {r.kind === "weekend" && <span className="rounded bg-neutral-100 px-1.5 py-0.5">냉동 ○</span>}
      {r.note && <span className="rounded bg-neutral-100 px-1.5 py-0.5">{r.note}</span>}
    </div>
  );
}

// ---------- 본체 ----------
export default function Wireframe() {
  // 화면 상태
  const [screen, setScreen] = useState<Screen>("login");
  const [history, setHistory] = useState<Screen[]>([]);
  const [tab, setTab] = useState<Tab>("today");
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const [dark, setDark] = useState(true); // 다크 모드 (기본)

  // 시나리오 상태 (오른쪽 아래 "상태" 버튼에서 바꿈)
  const [connected, setConnected] = useState(false);
  const [joiner, setJoiner] = useState(false); // 초대 링크로 들어온 사람
  const [frozen, setFrozen] = useState(0);
  const [eaten, setEaten] = useState(0);
  const [reviewed, setReviewed] = useState(true);
  const [stage, setStage] = useState<WeekStage>("none");
  const [pick, setPick] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState<Recipe>(WEEKEND[1]);

  // 입맛
  const [mine, setMine] = useState<Set<string>>(new Set());
  const [theirs, setTheirs] = useState<Set<string>>(new Set());
  const [likes, setLikes] = useState<Set<string>>(new Set());
  const [skipPartner, setSkipPartner] = useState(false);

  // 프로필
  const [avatar, setAvatar] = useState<string | null>(null);
  const [nick, setNick] = useState<string>("");
  const [code, setCode] = useState("");
  const [playing, setPlaying] = useState<Record<number, boolean>>({});
  const [rating, setRating] = useState<{ me?: string; you?: string }>({});
  const [shop, setShop] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const go = (s: Screen) => {
    setHistory((h) => [...h, screen]);
    setScreen(s);
  };
  const back = () => {
    setHistory((h) => {
      const prev = h[h.length - 1] ?? "home";
      setScreen(prev);
      return h.slice(0, -1);
    });
  };
  const reset = (s: Screen) => {
    setHistory([]);
    setScreen(s);
  };
  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, v: string) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    setter(n);
  };
  const openRecipe = (r: Recipe) => {
    setRecipe(r);
    go("recipe");
  };
  const partner = connected ? "상대" : "상대(아직 없음)";
  const tabScreens: Screen[] = ["home", "shorts", "records", "profile"];
  const showNav = tabScreens.includes(screen);

  // ---------- 화면들 ----------
  const screens: Record<Screen, React.ReactNode> = {
    login: (
      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="mt-16 space-y-3 text-center">
          <Box label="로고 (서비스 이름 미정)" h="h-20" />
          <p className="text-lg font-semibold">오늘 저녁은 간단하게,<br />주말엔 넉넉하게</p>
          <p className="text-sm text-neutral-500">두 사람 입맛에 맞춘 저녁 메뉴</p>
        </div>
        <div className="space-y-2">
          {joiner && <p className="rounded-lg bg-neutral-100 p-2 text-center text-xs text-neutral-600">초대 링크로 들어왔어요. 로그인하면 바로 우리 집에 들어가요</p>}
          <Btn onClick={() => go(joiner ? "joinConfirm" : "onb1")}>카카오로 시작하기</Btn>
          <Btn ghost onClick={() => go(joiner ? "joinConfirm" : "onb1")}>Google로 시작하기</Btn>
          <p className="pt-2 text-center text-[11px] text-neutral-400">애플 로그인은 다음 단계</p>
        </div>
      </div>
    ),

    joinConfirm: (
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
        <Box label="상대 프로필 이미지" h="h-20" />
        <p className="font-semibold">OO님의 우리 집에 들어갈까요?</p>
        <p className="text-xs text-neutral-500">이미 만든 우리 집이 있다면, 내 입맛 칸만 OO님의 우리 집으로 합쳐져요</p>
        <Btn
          onClick={() => {
            setConnected(true);
            go("onb1");
          }}
        >
          들어가기
        </Btn>
        <Btn ghost onClick={back}>취소</Btn>
      </div>
    ),

    code: (
      <div className="flex flex-1 flex-col">
        <Header title="초대 코드 입력" onBack={back} />
        <div className="flex flex-1 flex-col gap-4 p-6">
          <p className="text-sm text-neutral-600">상대에게 받은 6자리 코드를 넣어 주세요</p>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
            placeholder="K7P2QX"
            className="rounded-xl border border-neutral-300 p-3 text-center text-2xl tracking-[0.4em]"
          />
          <Btn disabled={code.length !== 6} onClick={() => go("joinConfirm")}>확인</Btn>
          <p className="text-[11px] text-neutral-400">우리 집이 이미 2명이면 코드가 안 먹혀요</p>
        </div>
      </div>
    ),

    onb1: (
      <div className="flex flex-1 flex-col">
        <Header title="1 / 2  못 먹는 것" onBack={history.length ? back : undefined} />
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {joiner && connected && <p className="rounded-lg bg-neutral-100 p-2 text-xs text-neutral-600">OO님이 적어 둔 내 칸이에요. 맞는지 확인하고 고쳐 주세요</p>}
          <p className="text-sm font-semibold">못 먹는 것과 알레르기를 골라 주세요</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <p className="text-xs font-medium text-neutral-500">나</p>
              <p className="text-[11px] text-neutral-400">못 먹는 것</p>
              <div className="flex flex-wrap gap-1.5">{CANT.map((c) => <Chip key={c} label={c} on={mine.has(c)} onClick={() => toggle(mine, setMine, c)} />)}</div>
              <p className="text-[11px] text-neutral-400">알레르기 (재료)</p>
              <div className="flex flex-wrap gap-1.5">{ALLERGY.map((c) => <Chip key={c} label={c} on={mine.has(c)} onClick={() => toggle(mine, setMine, c)} />)}</div>
            </div>
            <div className={"space-y-2 " + (skipPartner ? "opacity-30" : "")}>
              <p className="text-xs font-medium text-neutral-500">상대</p>
              <p className="text-[11px] text-neutral-400">못 먹는 것</p>
              <div className="flex flex-wrap gap-1.5">{CANT.map((c) => <Chip key={c} label={c} on={theirs.has(c)} onClick={() => toggle(theirs, setTheirs, c)} />)}</div>
              <p className="text-[11px] text-neutral-400">알레르기 (재료)</p>
              <div className="flex flex-wrap gap-1.5">{ALLERGY.map((c) => <Chip key={c} label={c} on={theirs.has(c)} onClick={() => toggle(theirs, setTheirs, c)} />)}</div>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-neutral-500">
            <input type="checkbox" checked={skipPartner} onChange={(e) => setSkipPartner(e.target.checked)} /> 상대 칸은 나중에 (상대가 들어와서 직접 적어도 돼요)
          </label>
        </div>
        <div className="p-4"><Btn onClick={() => go("onb2")}>다음</Btn></div>
      </div>
    ),

    onb2: (
      <div className="flex flex-1 flex-col">
        <Header title="2 / 2  좋아하는 메뉴" onBack={back} />
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <p className="text-sm font-semibold">자주 먹고 좋아하는 메뉴를 5개 안팎으로 골라 주세요</p>
          <div className="flex flex-wrap gap-2">{LIKES.map((c) => <Chip key={c} label={c} on={likes.has(c)} onClick={() => toggle(likes, setLikes, c)} />)}</div>
          <p className="text-xs text-neutral-400">{likes.size}개 골랐어요</p>
        </div>
        <div className="p-4">
          <Btn onClick={() => (connected ? reset("home") : go("invitePrompt"))}>{connected ? "시작하기" : "다음"}</Btn>
        </div>
      </div>
    ),

    invitePrompt: (
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
        <Box label="두 사람 일러스트" h="h-28" />
        <p className="font-semibold">상대도 초대할까요?</p>
        <p className="text-xs text-neutral-500">같이 쓰면 두 사람 입맛을 함께 거르고, 같은 기록을 봐요.<br />혼자서도 다 쓸 수 있어요</p>
        <Btn onClick={() => go("invite")}>초대하기</Btn>
        <Btn ghost onClick={() => reset("home")}>나중에</Btn>
      </div>
    ),

    invite: (
      <div className="flex flex-1 flex-col">
        <Header title="상대 초대" onBack={back} />
        <div className="flex-1 space-y-4 p-6">
          <p className="text-sm text-neutral-600">링크를 메신저로 보내 주세요. 링크가 안 되면 코드를 불러 줘도 돼요</p>
          <Card>
            <p className="text-[11px] text-neutral-400">초대 링크</p>
            <p className="truncate text-sm">https://example.app/i/K7P2QX</p>
          </Card>
          <Card>
            <p className="text-[11px] text-neutral-400">초대 코드</p>
            <p className="text-2xl font-semibold tracking-[0.3em]">K7P2QX</p>
          </Card>
          <Btn onClick={() => setToast("링크를 복사했어요 (예시)")}>링크 복사</Btn>
          <Btn ghost onClick={() => setToast("카카오톡 공유 (예시)")}>카카오톡으로 보내기</Btn>
          <button onClick={() => reset("home")} className="w-full text-center text-xs text-neutral-400 underline">홈으로</button>
        </div>
      </div>
    ),

    home: (
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4">
          <span className="text-sm font-semibold">우리 집</span>
          <div className="flex -space-x-2">
            <div className="h-7 w-7 rounded-full border-2 border-white bg-neutral-300" />
            <div className={"h-7 w-7 rounded-full border-2 border-white " + (connected ? "bg-neutral-400" : "border-dashed bg-neutral-100")} />
          </div>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {!connected && (
            <button onClick={() => go("invite")} className="flex w-full items-center justify-between rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600">
              <span>혼자 쓰는 중이에요 · 상대 초대하기</span><span>›</span>
            </button>
          )}
          {!reviewed && (
            <Card>
              <p className="text-sm font-semibold">지난 주말 메뉴 어땠어요?</p>
              <p className="text-xs text-neutral-500">{confirmed.name}</p>
              <div className="mt-2"><Btn onClick={() => go("review")}>평가하기</Btn></div>
            </Card>
          )}
          <div className="flex rounded-xl bg-neutral-100 p-1">
            {(["today", "weekend"] as Tab[]).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={"flex-1 rounded-lg py-2 text-sm " + (tab === t ? "bg-white font-semibold shadow-sm" : "text-neutral-500")}>
                {t === "today" ? "오늘 저녁" : "주말 밀프렙"}
              </button>
            ))}
          </div>

          {tab === "today" && (
            <div className="space-y-3">
              {frozen > 0 && (
                <Card>
                  <p className="text-[11px] text-neutral-400">얼려 둔 주말 메뉴</p>
                  <p className="font-semibold">{confirmed.name} · 남은 {frozen}끼</p>
                  <p className="text-xs text-neutral-500">데우기만 하면 돼요</p>
                  <div className="mt-2">
                    <Btn
                      onClick={() => {
                        setFrozen((f) => f - 1);
                        setEaten((e) => e + 1);
                        setToast("꺼내 먹었어요 +1 기록");
                      }}
                    >
                      꺼내 먹었어요 +1
                    </Btn>
                  </div>
                </Card>
              )}
              <div className="flex items-end justify-between">
                <p className="text-sm font-semibold">{frozen > 0 ? "아니면 간단하게" : "오늘은 간단하게"}</p>
                <p className="text-[11px] text-neutral-400">30분 · 냄비·팬 1개</p>
              </div>
              {TODAY.map((r) => (
                <Card key={r.name} onClick={() => openRecipe(r)}>
                  <div className="flex gap-3">
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-200" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{r.name}</p>
                      <Meta r={r} />
                    </div>
                  </div>
                </Card>
              ))}
              <Btn ghost onClick={() => setToast(connected ? "상대에게 후보 3개를 보냈어요 (예시)" : "메신저로 공유 (예시)")}>
                {connected ? "상대에게 보내서 같이 고르기" : "메신저로 보내기"}
              </Btn>
            </div>
          )}

          {tab === "weekend" && (
            <div className="space-y-3">
              {stage === "none" && (
                <>
                  <p className="text-sm font-semibold">이번 주말에 넉넉히 만들 메뉴</p>
                  <p className="text-[11px] text-neutral-400">1시간 안 · 2인 3~4끼 · 얼려 둘 수 있어요</p>
                  {WEEKEND.map((r, i) => (
                    <Card key={r.name} selected={pick === i} onClick={() => setPick(i)}>
                      <div className="flex gap-3">
                        <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-200" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold">{r.name}</p>
                          <Meta r={r} />
                        </div>
                      </div>
                    </Card>
                  ))}
                  {connected ? (
                    <Btn onClick={() => { setStage("sent"); setToast("상대에게 후보 3개를 보냈어요"); }}>상대에게 보내서 고르기</Btn>
                  ) : (
                    <Btn disabled={pick === null} onClick={() => { setConfirmed(WEEKEND[pick ?? 0]); setStage("confirmed"); }}>이걸로 정하기</Btn>
                  )}
                  <p className="text-center text-[11px] text-neutral-400">마음에 드는 게 없으면? (PRD 미정)</p>
                </>
              )}
              {stage === "sent" && (
                <Card>
                  <p className="text-sm font-semibold">상대가 고르는 중이에요</p>
                  <p className="text-xs text-neutral-500">{WEEKEND.map((r) => r.name).join(" · ")}</p>
                  <div className="mt-3 space-y-2">
                    <Btn onClick={() => { setConfirmed(WEEKEND[1]); setStage("confirmed"); setToast("상대가 무 소고기국을 골랐어요 (예시)"); }}>[예시] 상대가 골랐다고 치기</Btn>
                    <Btn ghost onClick={() => { setStage("none"); }}>메신저로 답 받았어요 · 내가 대신 고르기</Btn>
                  </div>
                </Card>
              )}
              {stage === "confirmed" && (
                <>
                  <Card onClick={() => openRecipe(confirmed)}>
                    <p className="text-[11px] text-neutral-400">이번 주말 메뉴</p>
                    <p className="font-semibold">{confirmed.name} ›</p>
                    <Meta r={confirmed} />
                  </Card>
                  <Card>
                    <p className="mb-2 text-sm font-semibold">장보기 목록</p>
                    {["소고기 국거리 400g", "무 1/2개", "대파 1대", "다진 마늘", "국간장"].map((s) => (
                      <label key={s} className="flex items-center gap-2 py-1 text-sm">
                        <input type="checkbox" checked={shop.has(s)} onChange={() => toggle(shop, setShop, s)} />
                        <span className={shop.has(s) ? "text-neutral-400 line-through" : ""}>{s}</span>
                      </label>
                    ))}
                    <p className="mt-1 text-[11px] text-neutral-400">예시 재료 · 두 사람이 같은 체크 상태를 봄</p>
                  </Card>
                  <p className="text-sm font-semibold">다 만들었어요. 몇 끼 얼렸어요?</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[1, 2].map((n) => (
                      <Btn key={n} ghost onClick={() => { setFrozen(n); setStage("cooked"); setToast(n + "끼를 얼렸어요. 오늘 저녁 탭에 보여요"); }}>
                        {n}끼
                      </Btn>
                    ))}
                  </div>
                </>
              )}
              {stage === "cooked" && (
                <Card>
                  <p className="text-sm font-semibold">이번 주 밀프렙 끝</p>
                  <p className="text-xs text-neutral-500">얼려 둔 {frozen}끼는 오늘 저녁 탭 맨 위에 있어요</p>
                  <p className="mt-2 text-[11px] text-neutral-400">다음 주 후보는 한 주가 시작되면 열려요 (시작 요일 미정)</p>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    ),

    recipe: recipe ? (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={recipe.kind === "today" ? "오늘 저녁 레시피" : "주말 밀프렙 레시피"} onBack={back} />
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <Box label="완성 사진" h="h-44" />
          <div>
            <p className="text-lg font-semibold">{recipe.name}</p>
            <Meta r={recipe} />
          </div>
          <div className="rounded-lg bg-neutral-100 p-2 text-[11px] text-neutral-600">알레르기 재료는 확인용 안내예요. 최종 확인은 직접 해 주세요</div>
          <div>
            <p className="mb-1 text-sm font-semibold">재료 ({recipe.serving})</p>
            <Box label="재료 목록" h="h-20" />
          </div>
          <div>
            <p className="mb-1 text-sm font-semibold">만드는 법</p>
            <div className="space-y-2">{[1, 2, 3, 4].map((n) => <Box key={n} label={"단계 " + n} h="h-12" />)}</div>
          </div>
          {recipe.kind === "weekend" && (
            <div>
              <p className="mb-1 text-sm font-semibold">보관·해동</p>
              <Box label="냉장 며칠 · 냉동 몇 주 · 데우는 방법" h="h-14" />
            </div>
          )}
          <p className="text-[11px] text-neutral-400">출처 : 식품의약품안전처 레시피 DB를 우리 기준으로 고쳐 씀</p>
        </div>
        {recipe.kind === "today" && (
          <div className="p-4"><Btn onClick={() => { setToast("오늘 저녁은 " + recipe.name); back(); }}>오늘 이걸로 할래요</Btn></div>
        )}
      </div>
    ) : null,

    review: (
      <div className="flex flex-1 flex-col">
        <Header title="지난 주말 메뉴" onBack={back} />
        <div className="flex-1 space-y-5 p-4">
          <p className="font-semibold">{confirmed.name} 어땠어요?</p>
          {(["me", "you"] as const).map((who) => (
            <div key={who} className="space-y-2">
              <p className="text-xs text-neutral-500">{who === "me" ? "나" : partner}</p>
              <div className="grid grid-cols-3 gap-2">
                {["좋아요", "별로예요", "못 먹어요"].map((v) => (
                  <Chip key={v} label={v} on={rating[who] === v} onClick={() => setRating({ ...rating, [who]: v })} />
                ))}
              </div>
            </div>
          ))}
          <Card>
            <p className="text-sm">이번 주에 <b>{eaten}번</b> 꺼내 먹었어요. 맞아요?</p>
            <div className="mt-2 flex items-center gap-2">
              <button className="h-8 w-8 rounded border" onClick={() => setEaten((e) => Math.max(0, e - 1))}>-</button>
              <span className="w-6 text-center">{eaten}</span>
              <button className="h-8 w-8 rounded border" onClick={() => setEaten((e) => e + 1)}>+</button>
            </div>
          </Card>
          <p className="text-[11px] text-neutral-400">&ldquo;못 먹어요&rdquo;는 못 먹는 목록으로 옮겨요</p>
        </div>
        <div className="p-4"><Btn onClick={() => { setReviewed(true); setToast("평가를 남겼어요"); back(); }}>완료</Btn></div>
      </div>
    ),

    shorts: (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="추천 메뉴 (가칭)" />
        <div className="flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto p-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="flex w-[85%] shrink-0 snap-center flex-col gap-2">
              <button
                onClick={() => setPlaying({ ...playing, [n]: playing[n] === false })}
                className="relative flex flex-1 items-center justify-center rounded-2xl bg-neutral-300 text-sm text-neutral-600"
              >
                {playing[n] === false ? "⏸ 일시정지 (누르면 재생)" : "▶ 자동 재생 중 (소리 끔)"}
                <span className="absolute left-3 top-3 rounded bg-white/80 px-2 py-0.5 text-[10px]">인스타·틱톡 공식 퍼가기</span>
              </button>
              <div className="flex items-center justify-between text-xs">
                <span>@크리에이터{n} · 예시 요리 {n}</span>
                <span className="text-neutral-400 underline">원본 보기 ↗</span>
              </div>
            </div>
          ))}
        </div>
        <p className="pb-2 text-center text-[11px] text-neutral-400">좌우로 넘겨 보세요 · 고르거나 기록하지 않음</p>
      </div>
    ),

    records: (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="기록" />
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {[
            ["이번 주", confirmed.name, stage === "cooked" ? "만듦 · 꺼내 먹음 " + eaten + "번" : "진행 중"],
            ["지난주", "닭볶음탕", "둘 다 좋아요 · 꺼내 먹음 2번"],
            ["2주 전", "된장찌개", "나 좋아요 · 상대 별로예요"],
          ].map(([w, m, s]) => (
            <Card key={w}>
              <p className="text-[11px] text-neutral-400">{w}</p>
              <p className="text-sm font-semibold">{m}</p>
              <p className="text-xs text-neutral-500">{s}</p>
            </Card>
          ))}
          <p className="text-center text-[11px] text-neutral-400">예시 기록 · 최근 4주 메뉴는 후보에서 빠짐 (쿨타임)</p>
        </div>
      </div>
    ),

    profile: (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="프로필" />
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <Card onClick={() => go("avatar")}>
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-300 text-[10px] text-neutral-600">{avatar ?? "기본"}</div>
              <div className="flex-1">
                <p className="font-semibold">{nick || "이름 없음"}</p>
                <p className="text-xs text-neutral-500">이미지·부르는 이름 고르기 ›</p>
              </div>
            </div>
          </Card>
          <Card onClick={() => go("onb1")}>
            <p className="text-sm font-semibold">내 입맛 ›</p>
            <p className="text-xs text-neutral-500">못 먹는 것 {mine.size}개 · 좋아하는 메뉴 {likes.size}개</p>
            <p className="mt-1 text-[11px] text-neutral-400">상대 칸도 고칠 수 있지만 본인 입력이 우선</p>
          </Card>
          <Card>
            <p className="text-sm font-semibold">우리 집</p>
            {connected ? (
              <p className="text-xs text-neutral-500">상대와 연결됨 (2/2)</p>
            ) : (
              <div className="mt-2 space-y-2">
                <p className="text-xs text-neutral-500">아직 혼자예요 (1/2)</p>
                <Btn onClick={() => go("invite")}>초대 링크·코드 보기</Btn>
                <Btn ghost onClick={() => go("code")}>받은 초대 코드 입력</Btn>
              </div>
            )}
            <p className="mt-2 text-[11px] text-neutral-400">연결 끊기는 다음 단계</p>
          </Card>
        </div>
      </div>
    ),

    avatar: (
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="이미지·부르는 이름" onBack={back} />
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {["남자", "여자"].map((g) => (
            <div key={g}>
              <p className="mb-2 text-xs text-neutral-500">{g}</p>
              <div className="grid grid-cols-5 gap-2">
                {LOOKS.map((l) => {
                  const id = g + " " + l;
                  return (
                    <button key={id} onClick={() => setAvatar(id)} className={"flex aspect-square items-center justify-center rounded-full bg-neutral-200 p-1 text-[9px] leading-tight text-neutral-600 " + (avatar === id ? "ring-2 ring-neutral-800" : "")}>
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div>
            <p className="mb-2 text-xs text-neutral-500">부르는 이름</p>
            <div className="flex flex-wrap gap-2">{NAMES.map((n) => <Chip key={n} label={n} on={nick === n} onClick={() => setNick(n)} />)}</div>
            <input value={NAMES.includes(nick) ? "" : nick} onChange={(e) => setNick(e.target.value)} placeholder="애칭 직접 쓰기" className="mt-2 w-full rounded-lg border border-neutral-300 p-2 text-sm" />
          </div>
        </div>
        <div className="p-4"><Btn onClick={back}>저장</Btn></div>
      </div>
    ),
  };

  const jump: [Screen, string][] = [
    ["login", "로그인"], ["onb1", "온보딩 1"], ["onb2", "온보딩 2"], ["invitePrompt", "초대 묻기"], ["invite", "초대 링크"],
    ["code", "코드 입력"], ["home", "홈"], ["review", "평가"], ["shorts", "추천 메뉴"], ["records", "기록"], ["profile", "프로필"], ["avatar", "이미지 고르기"],
  ];

  return (
    <div className={"flex min-h-screen items-center justify-center bg-neutral-100 sm:py-6" + (dark ? " wf-dark" : "")}>
      <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-neutral-50 text-neutral-900 sm:h-[844px] sm:w-[390px] sm:rounded-[2.5rem] sm:border-8 sm:border-neutral-800 sm:shadow-xl wf-bezel">
        {screens[screen]}

        {showNav && (
          <nav className="grid shrink-0 grid-cols-4 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)]">
            {([["home", "홈"], ["shorts", "추천 메뉴"], ["records", "기록"], ["profile", "프로필"]] as [Screen, string][]).map(([s, l]) => (
              <button key={s} onClick={() => reset(s)} className={"py-3 text-xs " + (screen === s ? "font-semibold text-neutral-900" : "text-neutral-400")}>
                <div className={"mx-auto mb-1 h-5 w-5 rounded " + (screen === s ? "bg-neutral-800" : "bg-neutral-300")} />
                {l}
              </button>
            ))}
          </nav>
        )}

        {toast && <div className="absolute bottom-24 left-1/2 -translate-x-1/2 rounded-full bg-neutral-800 px-4 py-2 text-xs text-white">{toast}</div>}

        <button onClick={() => setPanel(true)} className="absolute right-3 top-14 z-20 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-semibold text-black shadow">상태</button>

        {panel && (
          <div className="absolute inset-0 z-30 flex flex-col bg-black/40" onClick={() => setPanel(false)}>
            <div className="mt-auto max-h-[80%] space-y-4 overflow-y-auto rounded-t-2xl bg-white p-4 text-sm" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <p className="font-semibold">와이어프레임 상태 (테스트용)</p>
                <button onClick={() => setPanel(false)} className="text-neutral-400">닫기</button>
              </div>
              <div className="space-y-2">
                <label className="flex items-center justify-between"><span>다크 모드</span><input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /></label>
                <label className="flex items-center justify-between"><span>상대와 연결됨</span><input type="checkbox" checked={connected} onChange={(e) => setConnected(e.target.checked)} /></label>
                <label className="flex items-center justify-between"><span>초대 링크로 들어온 사람</span><input type="checkbox" checked={joiner} onChange={(e) => setJoiner(e.target.checked)} /></label>
                <label className="flex items-center justify-between"><span>지난주 평가 안 함</span><input type="checkbox" checked={!reviewed} onChange={(e) => setReviewed(!e.target.checked)} /></label>
                <label className="flex items-center justify-between">
                  <span>얼려 둔 끼니</span>
                  <select value={frozen} onChange={(e) => setFrozen(Number(e.target.value))} className="rounded border px-2 py-1">
                    {[0, 1, 2].map((n) => <option key={n} value={n}>{n}끼</option>)}
                  </select>
                </label>
                <label className="flex items-center justify-between">
                  <span>주말 밀프렙 단계</span>
                  <select value={stage} onChange={(e) => setStage(e.target.value as WeekStage)} className="rounded border px-2 py-1">
                    <option value="none">후보 고르기</option>
                    <option value="sent">상대가 고르는 중</option>
                    <option value="confirmed">확정 (장보기)</option>
                    <option value="cooked">다 만듦</option>
                  </select>
                </label>
              </div>
              <div>
                <p className="mb-2 text-xs text-neutral-500">화면 바로가기</p>
                <div className="flex flex-wrap gap-1.5">
                  {jump.map(([s, l]) => (
                    <button key={s} onClick={() => { reset(s); setPanel(false); }} className="rounded-full border border-neutral-300 px-2.5 py-1 text-xs">{l}</button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-neutral-400">메뉴·레시피·기록은 모두 예시 데이터예요</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
