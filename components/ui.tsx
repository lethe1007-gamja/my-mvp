"use client";

// 공통 화면 부품 : 와이어프레임(/wireframe)과 실제 화면이 같이 씀
// 나중에 디자인을 입힐 때는 이 파일만 고치면 모든 화면이 같이 바뀜 (docs/slices.md "UI 정리")

import type { ReactNode } from "react";
import Link from "next/link";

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

// 회색 자리표시 (사진·아직 안 만든 영역)
export function Box({ label, h = "h-24" }: { label: string; h?: string }) {
  return <div className={h + " flex items-center justify-center rounded-lg bg-neutral-200 text-xs text-neutral-500"}>{label}</div>;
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

// 바텀시트 : 뒤를 어둡게 하고 아래에서 올라오는 창. 바깥을 누르면 닫힘
export function Sheet({ open, onClose, children, inFrame }: { open: boolean; onClose: () => void; children: ReactNode; inFrame?: boolean }) {
  if (!open) return null;
  return (
    <div className={(inFrame ? "absolute" : "fixed") + " inset-0 z-30 flex flex-col bg-black/40"} onClick={onClose}>
      <div className="mx-auto mt-auto max-h-[80%] w-full max-w-md space-y-2 overflow-y-auto rounded-t-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
