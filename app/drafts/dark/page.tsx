"use client";
// 다크모드 시안 3개 비교 (2026-12-20). 실제 화면을 휴대폰 크기 창 3개로 띄우고, 창마다 html에 data-theme을 붙임
// 색 값은 app/themes.css. 하나를 고르면 그 값을 기본 다크로 일괄 적용할 예정
import { useRef, useState } from "react";

const PAGES = [
  { label: "홈 · 오늘 저녁", href: "/home" },
  { label: "홈 · 주말 밀프렙", href: "/home?tab=weekend" },
  { label: "랜덤메뉴", href: "/random" },
  { label: "제철식재료", href: "/season" },
  { label: "기록", href: "/records" },
  { label: "프로필", href: "/profile" },
  { label: "레시피 상세", href: "/recipes/35" },
  { label: "입맛 고르기", href: "/onboarding/likes?from=profile" },
  { label: "로그인", href: "/login" },
];

const THEMES = [
  {
    id: "dark-a",
    name: "A. 뉴트럴 블랙",
    desc: "가장 깊은 검정. 선택됨·세컨더리 버튼은 흰색으로 뒤집음. 음식 그림 흰 바탕은 그대로",
    swatch: [["바탕", "#0B0B0C"], ["카드", "#1C1C1E"], ["칩", "#2C2C2E"], ["글자", "#F5F5F7"], ["선택됨", "#F5F5F7"], ["주황", "#EC5F3A"]],
  },
  {
    id: "dark-b",
    name: "B. 웜 차콜",
    desc: "갈색빛 따뜻한 검정. 선택됨은 뒤집지 않고 한 단계 밝은 면. 음식 그림 흰 바탕 그대로",
    swatch: [["바탕", "#151311"], ["카드", "#211E1B"], ["칩", "#2C2825"], ["글자", "#F4EFE8"], ["선택됨", "#423C36"], ["주황", "#F06A45"]],
  },
  {
    id: "dark-c",
    name: "C. 쿨 슬레이트",
    desc: "푸른빛 회색. 바탕과 카드 차이를 크게. 선택됨은 흰색으로 뒤집음. 음식 그림 그대로",
    swatch: [["바탕", "#0E1115"], ["카드", "#1B2027"], ["칩", "#252B33"], ["글자", "#EAEEF2"], ["선택됨", "#EAEEF2"], ["주황", "#EC5F3A"]],
  },
];

const W = 390;
const H = 844;
const SCALE = 0.78;

export default function Page() {
  const [page, setPage] = useState(PAGES[0].href);
  const [light, setLight] = useState(false);
  const frames = useRef<(HTMLIFrameElement | null)[]>([]);
  const cols = light ? [{ id: "", name: "지금 (라이트)", desc: "비교용", swatch: [] as string[][] }, ...THEMES] : THEMES;

  // 창 안에서 화면을 옮겨도(새로 불러와도) 테마가 남게 : 불러올 때마다 다시 붙임
  const apply = (i: number, theme: string) => {
    const doc = frames.current[i]?.contentDocument;
    if (!doc) return;
    if (theme) doc.documentElement.dataset.theme = theme;
    else delete doc.documentElement.dataset.theme;
  };

  return (
    <main className="min-h-dvh bg-[#e9ebed] px-6 py-6 text-[#161616]">
      <h1 className="text-[22px] font-bold">다크모드 시안 3개</h1>
      <p className="mt-1 text-[13px] text-[#6b6e72]">실제 화면에 색만 바꿔 끼운 거예요. 창 안에서 눌러 다른 화면으로 가도 색이 유지돼요</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {PAGES.map((p) => (
          <button
            key={p.href}
            onClick={() => setPage(p.href)}
            className={"rounded-full px-3.5 py-1.5 text-[13px] font-semibold " + (page === p.href ? "bg-[#161616] text-white" : "bg-white text-[#161616]")}
          >
            {p.label}
          </button>
        ))}
        <label className="ml-2 flex items-center gap-1.5 text-[13px] text-[#6b6e72]">
          <input type="checkbox" checked={light} onChange={(e) => setLight(e.target.checked)} /> 지금 라이트도 같이 보기
        </label>
      </div>

      <div className="mt-5 flex flex-wrap gap-6">
        {cols.map((t, i) => (
          <section key={t.id || "light"} style={{ width: W * SCALE }}>
            <h2 className="text-[16px] font-bold">{t.name}</h2>
            <p className="mt-0.5 min-h-[36px] text-[12px] leading-[1.45] text-[#6b6e72]">{t.desc}</p>
            {t.swatch.length > 0 && (
              <div className="mt-2 flex gap-1.5">
                {t.swatch.map(([n, c]) => (
                  <div key={n} className="flex-1 text-center">
                    <div className="h-7 rounded-md ring-1 ring-black/10" style={{ background: c }} />
                    <p className="mt-0.5 text-[10px] text-[#6b6e72]">{n}</p>
                    <p className="text-[9px] text-[#8a8d91]">{c}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-3 overflow-hidden rounded-[28px] ring-[6px] ring-[#161616]" style={{ width: W * SCALE, height: H * SCALE }}>
              <iframe
                key={page + t.id}
                ref={(el) => {
                  frames.current[i] = el;
                }}
                src={page}
                title={t.name}
                onLoad={() => apply(i, t.id)}
                style={{ width: W, height: H, transform: `scale(${SCALE})`, transformOrigin: "0 0", border: 0 }}
              />
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
