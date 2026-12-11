"use client";

// 공통 화면 부품 : 와이어프레임(/wireframe)과 실제 화면이 같이 씀
// 나중에 디자인을 입힐 때는 이 파일만 고치면 모든 화면이 같이 바뀜 (docs/slices.md "UI 정리")

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// 화면 틀 : 휴대폰 폭 가운데, 위아래 꽉 채움 (실제 화면용)
export function Screen({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-white">{children}</main>;
}

// 큰 버튼 : 기본(검정) / ghost(흰 바탕 테두리) / disabled(회색)
export function Btn({ children, onClick, ghost, disabled, type = "button" }: { children: ReactNode; onClick?: () => void; ghost?: boolean; disabled?: boolean; type?: "button" | "submit" }) {
  return (
    <button
      type={type}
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

// 버튼 모양 링크 (다른 화면으로 갈 때)
export function LinkBtn({ href, children, ghost }: { href: string; children: ReactNode; ghost?: boolean }) {
  return (
    <Link
      href={href}
      className={"block w-full rounded-xl py-3 text-center text-sm font-medium " + (ghost ? "border border-neutral-300 bg-white text-neutral-700" : "bg-neutral-800 text-white")}
    >
      {children}
    </Link>
  );
}

// 칩 : 켜면 검정, 끄면 흰 바탕
export function Chip({ label, on, onClick, disabled }: { label: string; on: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={"rounded-full border px-3 py-1.5 text-sm disabled:opacity-60 " + (on ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300 bg-white text-neutral-700")}
    >
      {label}
    </button>
  );
}

// 카드 : selected면 굵은 테두리, onClick이 있으면 누를 수 있음
export function Card({ children, onClick, selected }: { children: ReactNode; onClick?: () => void; selected?: boolean }) {
  return (
    <div
      onClick={onClick}
      className={"rounded-xl border bg-white p-3 " + (selected ? "border-neutral-800 ring-1 ring-neutral-800" : "border-neutral-200") + (onClick ? " cursor-pointer" : "")}
    >
      {children}
    </div>
  );
}

// 메뉴 사진 자리 : 사진이 없으면 이름 그림 (D6)
export function Thumb({ src, name, size = "h-16 w-16" }: { src?: string | null; name: string; size?: string }) {
  return (
    <div className={size + " flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-200 text-[10px] text-neutral-500"}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="px-1 text-center leading-tight">{name}</span>
      )}
    </div>
  );
}

// 회색 자리표시 (사진·아직 안 만든 영역)
export function Box({ label, h = "h-24" }: { label: string; h?: string }) {
  return <div className={h + " flex items-center justify-center rounded-lg bg-neutral-200 text-xs text-neutral-500"}>{label}</div>;
}

// 프로필 동그라미 : 일러스트가 생기기 전까지 고른 모습 이름(예 : 짧은 머리)을 글자로. 안 골랐으면 "기본"
// empty = 아직 안 들어온 빈자리(점선)
export function Avatar({ label, size = "h-14 w-14", empty, ring }: { label?: string | null; size?: string; empty?: boolean; ring?: boolean }) {
  return (
    <div
      className={
        size +
        " flex shrink-0 items-center justify-center rounded-full p-1 text-center text-[9px] leading-tight " +
        (empty ? "border-2 border-dashed border-neutral-300 bg-neutral-100 text-neutral-400" : "bg-neutral-300 text-neutral-600") +
        (ring ? " ring-2 ring-neutral-800" : "")
      }
    >
      {empty ? "" : (label ?? "기본")}
    </div>
  );
}

// − 숫자 + 버튼
export function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" className="h-7 w-7 rounded border border-neutral-300 disabled:opacity-30" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <span className="w-5 text-center">{value}</span>
      <button type="button" className="h-7 w-7 rounded border border-neutral-300 disabled:opacity-30" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

// 위쪽 제목줄 : 왼쪽 뒤로가기(onBack 또는 backHref 주소), 가운데 제목, 오른쪽 자리
export function Header({ title, onBack, backHref, right }: { title: string; onBack?: () => void; backHref?: string; right?: ReactNode }) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-neutral-200 bg-white px-3">
      {backHref ? (
        <Link href={backHref} className="w-8 text-lg" aria-label="뒤로">‹</Link>
      ) : onBack ? (
        <button type="button" onClick={onBack} className="w-8 text-lg" aria-label="뒤로">‹</button>
      ) : (
        <span className="w-8" />
      )}
      <div className="flex-1 text-center text-sm font-semibold">{title}</div>
      <div className="w-8 text-right">{right}</div>
    </div>
  );
}

// 뒤로 가기 제목줄 : 이전 화면이 있으면 그리로, 없으면(링크로 바로 들어옴) fallback 주소로
export function BackHeader({ title, fallback = "/home" }: { title: string; fallback?: string }) {
  const router = useRouter();
  return <Header title={title} onBack={() => (window.history.length > 1 ? router.back() : router.push(fallback))} />;
}

// 작은 정보 태그 줄 (시간 · 냄비 · 분량 · 냉동). 빈 값은 건너뜀
export function Tags({ items }: { items: (string | false | null | undefined)[] }) {
  return (
    <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-neutral-500">
      {items.filter((t): t is string => !!t).map((t) => (
        <span key={t} className="rounded bg-neutral-100 px-1.5 py-0.5">{t}</span>
      ))}
    </div>
  );
}

// 토스트 : 아래쪽 검은 알약 + [되돌리기]
// inFrame : 와이어프레임 휴대폰 틀 안에 띄울 때 (실제 화면은 화면 기준으로 고정)
export function Toast({ message, onUndo, inFrame }: { message: string | null; onUndo?: (() => void) | null; inFrame?: boolean }) {
  if (!message) return null;
  return (
    <div className={(inFrame ? "absolute" : "fixed") + " bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-neutral-800 px-4 py-2 text-xs text-white"}>
      <span>{message}</span>
      {onUndo && <button type="button" onClick={onUndo} className="font-semibold underline">되돌리기</button>}
    </div>
  );
}

// 아래 메뉴 : 앞 3개는 메뉴를 추천하는 영역, 뒤 2개는 관리하는 영역 (PRD 홈 구조)
// 주소가 없는 칸은 아직 안 만든 화면이라 흐리게, 눌리지 않음 (랜덤 S28, 제철 S29, 기록 S27)
const NAV: [string | null, string][] = [
  ["/home", "홈"],
  ["/random", "랜덤 메뉴"],
  ["/season", "제철 식재료"],
  ["/records", "기록"],
  ["/profile", "프로필"],
];
export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="grid shrink-0 grid-cols-5 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)]">
      {NAV.map(([href, label], i) => {
        const on = href !== null && path.startsWith(href);
        const cls = "py-3 text-center text-[11px] " + (i === 3 ? "border-l border-neutral-200 " : "");
        const icon = <div className={"mx-auto mb-1 h-5 w-5 rounded " + (on ? "bg-neutral-800" : "bg-neutral-300")} />;
        return href ? (
          <Link key={label} href={href} className={cls + (on ? "font-semibold text-neutral-900" : "text-neutral-400")}>
            {icon}
            {label}
          </Link>
        ) : (
          <span key={label} aria-disabled="true" className={cls + "cursor-not-allowed text-neutral-400 opacity-40"}>
            {icon}
            {label}
          </span>
        );
      })}
    </nav>
  );
}

// Esc 키로 닫기 (시트·팝업 공통)
function useEscClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
}

// 바텀시트 : 뒤를 어둡게 하고 아래에서 올라오는 창. 바깥을 누르면 닫힘
// 길거나 고르는 것(공유·물어보기·목록)에 씀. 되돌릴 수 없는 확인·꼭 골라야 하는 것은 Popup
export function Sheet({ open, onClose, children, inFrame }: { open: boolean; onClose: () => void; children: ReactNode; inFrame?: boolean }) {
  useEscClose(open, onClose);
  if (!open) return null;
  return (
    <div className={(inFrame ? "absolute" : "fixed") + " inset-0 z-30 flex flex-col bg-black/40"} onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="mx-auto mt-auto max-h-[80%] w-full max-w-md space-y-2 overflow-y-auto rounded-t-2xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

// 팝업 : 화면 가운데에 뜨는 짧은 창. 탈퇴 확인·로그인 필요·교체처럼 한 번 멈추고 답해야 할 때 씀 (작성자 결정, 2026-12-11)
export function Popup({ open, onClose, children, inFrame }: { open: boolean; onClose: () => void; children: ReactNode; inFrame?: boolean }) {
  useEscClose(open, onClose);
  if (!open) return null;
  return (
    <div className={(inFrame ? "absolute" : "fixed") + " inset-0 z-30 flex items-center justify-center bg-black/40 p-6"} onClick={onClose}>
      <div role="dialog" aria-modal="true" className="max-h-[80%] w-full max-w-sm space-y-2 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
