"use client";

// 와이어프레임 v2 : 지금 Vercel에 있는 실제 화면을 가짜 데이터로 돌려 보는 디자인 작업장 (v1은 /wireframe 그대로)
// 왼쪽(PC) 또는 아래(휴대폰) 패널에서 화면 "상태"를 골라 가며 디자인함. 지금은 홈만 만들었고 나머지 화면은 순서대로 추가
import { useState } from "react";
import HomeV2 from "./HomeV2";
import { TODAY_PRESETS, WEEKEND_PRESETS, type World } from "./data";
import { Header, Toast } from "./ui2";

type Nav = "home" | "random" | "season" | "records" | "profile";
const NAV: [Nav, string][] = [
  ["home", "홈"],
  ["random", "랜덤 메뉴"],
  ["season", "제철 식재료"],
  ["records", "기록"],
  ["profile", "프로필"],
];

export default function WireframeV2() {
  const [nav, setNav] = useState<Nav>("home");
  const [tab, setTab] = useState<"today" | "weekend">("today");
  const [presetId, setPresetId] = useState("t-couple");
  const [world, setWorld] = useState<World>(() => TODAY_PRESETS[1].make());
  const [light, setLight] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);

  const presets = tab === "today" ? TODAY_PRESETS : WEEKEND_PRESETS;

  function flash(text: string, undo?: () => void) {
    const t = { text, undo };
    setToast(t);
    setTimeout(() => setToast((cur) => (cur === t ? null : cur)), undo ? 5000 : 2500);
  }
  function pick(id: string) {
    const p = [...TODAY_PRESETS, ...WEEKEND_PRESETS].find((x) => x.id === id)!;
    setPresetId(id);
    setWorld(p.make());
  }
  function changeTab(t: "today" | "weekend") {
    setTab(t);
    // 탭을 바꾸면 그 탭의 첫 상태로 (비회원·불러오는 중 같은 공통 상태는 유지)
    const first = (t === "today" ? TODAY_PRESETS : WEEKEND_PRESETS)[t === "today" ? 1 : 0];
    setPresetId(first.id);
    const w = first.make();
    setWorld({ ...w, guest: world.guest, loading: world.loading });
  }
  const go = (name: string) => flash(`${name} 화면은 v2에서 이어서 만들어요`);

  return (
    <div className={"wf2 flex min-h-screen flex-col items-center justify-center gap-6 sm:flex-row sm:items-start sm:py-6" + (light ? " wf2-light" : "")}>
      {/* 상태 패널 */}
      <aside className="order-2 w-full max-w-[390px] space-y-3 p-4 text-xs text-neutral-700 sm:order-1 sm:sticky sm:top-6 sm:w-64 sm:p-0">
        <div>
          <p className="text-sm font-semibold text-neutral-900">와이어프레임 v2</p>
          <p className="mt-0.5 text-[11px] text-neutral-500">지금 실제 화면을 가짜 데이터로 돌려요 · 홈만 만들었어요 · v1은 /wireframe</p>
        </div>
        <button onClick={() => setLight(!light)} className="rounded-lg border border-neutral-300 px-3 py-1.5">
          {light ? "다크로 보기" : "라이트로 보기"}
        </button>
        {nav === "home" && (
          <div>
            <p className="mb-1.5 font-semibold text-neutral-900">홈 상태 · {tab === "today" ? "오늘 저녁" : "주말 밀프렙"}</p>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((p) => (
                <button key={p.id} onClick={() => pick(p.id)} className={"rounded-full border px-2.5 py-1 " + (presetId === p.id ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300")}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* 휴대폰 틀 */}
      <div className="wf2-bezel relative order-1 flex h-[100dvh] w-full flex-col overflow-hidden bg-neutral-50 text-neutral-900 sm:order-2 sm:h-[844px] sm:w-[390px] sm:rounded-[2.5rem] sm:border-8 sm:border-neutral-800 sm:shadow-xl">
        {nav === "home" ? (
          <HomeV2 tab={tab} setTab={changeTab} world={world} setWorld={setWorld} flash={flash} go={go} />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <Header title={NAV.find(([k]) => k === nav)![1]} />
            <p className="p-6 text-center text-sm text-neutral-500">이 화면은 v2에서 순서대로 만들 예정이에요</p>
          </div>
        )}

        <nav className="grid shrink-0 grid-cols-5 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)]">
          {NAV.map(([k, label]) => (
            <button key={k} onClick={() => setNav(k)} className={"py-3 text-center text-[11px] " + (k === "records" ? "border-l border-neutral-200 " : "") + (nav === k ? "font-semibold text-neutral-900" : "text-neutral-400")}>
              <div className={"mx-auto mb-1 h-5 w-5 rounded " + (nav === k ? "bg-neutral-800" : "bg-neutral-300")} />
              {label}
            </button>
          ))}
        </nav>
        <Toast inFrame message={toast?.text ?? null} onUndo={toast?.undo ? () => { const u = toast.undo!; setToast(null); u(); } : null} />
      </div>
    </div>
  );
}
