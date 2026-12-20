"use client";
// 프로필 "화면 테마" : 시스템 기본 · 라이트 · 다크 (12-20 작성자). 이 기기에만 저장 (utils/theme.ts)
// 모양 : 카드 안 회색 칸 위 3칸 나눔, 고른 칸은 검정 알약(다크에선 흰색으로 뒤집힘) — 선택됨 블랙 규칙
import { useSyncExternalStore } from "react";
import { MonitorSmartphone, Moon, Sun } from "lucide-react";
import { THEME_KEY, type ThemePref } from "@/utils/theme";

const OPTIONS: { id: ThemePref; label: string; Icon: typeof Sun }[] = [
  { id: "system", label: "시스템 기본", Icon: MonitorSmartphone },
  { id: "light", label: "라이트", Icon: Sun },
  { id: "dark", label: "다크", Icon: Moon },
];

// 고른 값 읽기 : html의 data-theme-pref (head 스크립트가 붙임). 바뀌면 다시 그림
function subscribe(cb: () => void) {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme-pref"] });
  return () => o.disconnect();
}
const read = (): ThemePref => {
  const p = document.documentElement.getAttribute("data-theme-pref");
  return p === "light" || p === "dark" ? p : "system";
};

export default function ThemePicker() {
  const pref = useSyncExternalStore(subscribe, read, () => null);
  const choose = (p: ThemePref) => {
    const w = window as Window & { __setTheme?: (p: ThemePref) => void };
    if (w.__setTheme) w.__setTheme(p);
    else {
      if (p === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, p);
    }
  };
  return (
    <div className="px-5 py-3">
      <div role="radiogroup" aria-label="화면 테마" className="grid grid-cols-3 gap-1 rounded-cta bg-gray-50 p-1">
        {OPTIONS.map(({ id, label, Icon }) => {
          const on = pref === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => choose(id)}
              className={"press flex h-10 items-center justify-center gap-1.5 rounded-mid text-[13px] font-semibold " + (on ? "bg-gray-900 text-white" : "text-gray-600")}
            >
              <Icon size={16} strokeWidth={2} aria-hidden />
              {label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-gray-500">시스템 기본은 휴대폰 설정을 따라가요</p>
    </div>
  );
}
