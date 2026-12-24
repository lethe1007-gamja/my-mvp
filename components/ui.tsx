"use client";

// 공통 화면 부품 : 와이어프레임(/wireframe)과 실제 화면이 같이 씀
// 디자인 규칙은 docs/design.md, 색·모서리·그림자 값은 app/globals.css 한 곳에 있음
// 디자인을 고칠 때 : design.md를 먼저 고치고 → 값은 globals.css, 부품 모양은 이 파일만 고침 (화면 파일은 건드리지 않음)

import { useEffect, useRef, useState, type InputHTMLAttributes, type TextareaHTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { smallImg } from "@/utils/thumbs";
import { ArrowLeft, Carrot, Check, ChevronRight, House, Minus, NotebookText, Plus, Shuffle, User, X as XIcon, type LucideIcon } from "lucide-react";

// 화면 틀 : 휴대폰 폭 가운데, 위아래 꽉 채움, 바탕 gray-100 (실제 화면용)
export function Screen({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-gray-100">{children}</main>;
}

// 큰 버튼(CTA) : 모양 3가지 × 크기 2가지 (2026-12-16 작성자 결정, design.md 컴포넌트)
// 모양 : 프라이머리 = 번트 오렌지 + 흰 글자 Bold / 세컨더리(secondary) = 블랙 + 흰 글자 Bold / 터셔리(ghost) = 흰 면 + 검정 글자 SemiBold
// 터셔리 테두리 : 회색 바탕 위에서는 없음, 흰 카드·시트 안에서만 회색 1px (globals.css의 .btn-tertiary, 12-16)
// 크기 : 기본 50px / size="md" 44px (12-18 52·48 → 50·44). 모양과 상관없이 같은 크기면 높이가 같음 (나란히 놓아도 맞음)
// 캡슐형(pill) : 모서리를 완전히 둥글게. line : 터셔리에 바탕과 상관없이 회색 라인 (12-16, 홈 [바로 정하기 | 물어보기])
// disabled = gray-300 면 + gray-500 글자. 글자 15px, 모서리 12px, 누르면 살짝 작아짐(.press)
// fit : 폭을 글자에 맞춤 (좌우 28px, 위아래 여백과 비율 맞게. 랜덤 메뉴 캡슐 버튼, 12-17). 없으면 가득 참
type BtnLook = { ghost?: boolean; secondary?: boolean; size?: "lg" | "md"; pill?: boolean; line?: boolean; fit?: boolean };
const BTN = "press flex items-center justify-center text-center "; // 글자는 가운데 맞춤 (테두리 있어도 같은 높이) // 버튼 글자 15px (12-16 작성자 결정, 16 → 15)
const SIZE = { lg: "h-[50px] text-[15px] ", md: "h-11 text-[13px] " }; // 글자 : L 15px / M 13px (12-16 시험 중)
const LOOK = {
  primary: "bg-brand bg-cta font-bold text-white", // 면 : 그라데이션 #EB4336 → #ED6B3B (12-17), 그라데이션이 안 될 때 단색 #EC5F3A
  secondary: "bg-primary font-bold text-white",
  tertiary: "btn-tertiary border border-transparent bg-white font-semibold text-gray-900",
  off: "bg-gray-300 font-bold text-gray-500",
};
function btnClass({ ghost, secondary, size = "lg", pill, line, fit }: BtnLook, disabled?: boolean) {
  const look = disabled ? LOOK.off : ghost ? LOOK.tertiary + (line ? " !border-gray-300" : "") : secondary ? LOOK.secondary : LOOK.primary;
  return BTN + (fit ? "w-auto shrink-0 px-7 " : "w-full ") + (pill ? "rounded-full " : "rounded-cta ") + SIZE[size] + look;
}

// loading : 글자·색은 그대로 두고 버튼 안에 빛줄기가 왼쪽 → 오른쪽으로 지나감 (누를 수는 없음). "저장 중…"처럼 글자를 바꾸지 않음 (12-17 작성자 요청, 온보딩 → 모든 버튼). 글자 링크 버튼은 .link-loading (글자가 천천히 흐려졌다 돌아옴)
export function Btn({ children, onClick, disabled, loading, type = "button", ...look }: BtnLook & { children: ReactNode; onClick?: () => void; disabled?: boolean; loading?: boolean; type?: "button" | "submit" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={btnClass(look, disabled && !loading) + (loading ? " btn-loading" : "")}
    >
      {children}
    </button>
  );
}

// 버튼 모양 링크 (다른 화면으로 갈 때)
export function LinkBtn({ href, children, ...look }: BtnLook & { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={btnClass(look)}>
      {children}
    </Link>
  );
}

// 칩(태그) : 알약. 켜면 검정 + 흰 글자, 끄면 gray-50 면. 흰 카드 위에서도 보이게 테두리 없이 면으로
// onBg : 카드 없이 회색 바탕 위에 바로 놓을 때 꺼진 칩을 흰 면으로 (12-17, 온보딩 못 먹는 것)
export function Chip({ label, on, onClick, disabled, onBg }: { label: string; on: boolean; onClick: () => void; disabled?: boolean; onBg?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={"press rounded-full px-3 py-1.5 text-sm font-semibold disabled:opacity-60 " + (on ? "bg-primary text-white" : (onBg ? "bg-white" : "bg-gray-50") + " text-gray-900")}
    >
      {label}
    </button>
  );
}

// 카드 : 흰 면, 테두리·그림자 없음, 모서리 20px, 안쪽 20px
// selected면 검정 2px 테두리, onClick이 있으면 누를 수 있음
// pad : 안쪽 여백을 바꿀 때만 (기본 p-5 = 20px)
export function Card({ children, onClick, selected, pad = "p-5", className = "" }: { children: ReactNode; onClick?: () => void; selected?: boolean; pad?: string; className?: string }) {
  return (
    <div onClick={onClick} className={"rounded-card bg-white " + pad + (selected ? " ring-2 ring-primary" : "") + (onClick ? " press cursor-pointer" : "") + (className ? " " + className : "")}>
      {children}
    </div>
  );
}

// 메뉴 사진 자리 : 사진이 없으면 gray-200 면 + 이름 (D6, design.md 5장 29번)
export function Thumb({ src, name, size = "h-16 w-16" }: { src?: string | null; name: string; size?: string }) {
  return (
    <div className={size + " flex shrink-0 items-center justify-center overflow-hidden rounded-mid bg-gray-200 text-[12px] font-semibold text-gray-500"}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={smallImg(src) ?? undefined} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      ) : (
        <span className="px-1 text-center leading-tight">{name}</span>
      )}
    </div>
  );
}

// 회색 자리표시 (사진·아직 안 만든 영역)
export function Box({ label, h = "h-24" }: { label: string; h?: string }) {
  return <div className={h + " flex items-center justify-center rounded-mid bg-gray-200 text-xs text-gray-500"}>{label}</div>;
}

// 프로필 동그라미 : 고른 그림(public/avatars/{id}.webp, 12-17)을 보여 줌. 안 골랐으면 기본 그림(public/avatars/default.webp, 12-17 작성자).
// empty(상대가 아직 안 들어옴)면 빈 동그라미
export function Avatar({ id, label, size = "h-14 w-14", empty, ring }: { id?: string | null; label?: string | null; size?: string; empty?: boolean; ring?: boolean }) {
  if (empty) return <div className={size + " shrink-0 rounded-full bg-gray-50" + (ring ? " ring-2 ring-primary" : "")} aria-hidden />;
  const src = id && /^[mf][1-5]$/.test(id) ? `/avatars/${id}.webp` : "/avatars/default.webp";
  return (
    <div className={size + " shrink-0 overflow-hidden rounded-full bg-gray-200" + (ring ? " ring-2 ring-primary" : "")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label ?? ""} className="h-full w-full object-cover" />
    </div>
  );
}

// 글자 뒤에 붙이는 작은 아이콘 : 글자 크기(1em)에 맞춰 커지고 줄어듦 (design.md 6장 아이콘)
// Arrow = "레시피 ›" 같은 이동 표시, Tick = "다 만들었어요 ✓" 같은 완료 표시
export function Arrow() {
  return <ChevronRight aria-hidden size="1.1em" className="ml-0.5 inline-block align-[-0.2em]" />;
}
export function Tick() {
  return <Check aria-hidden size="1em" className="inline-block align-[-0.15em]" />;
}

// − 숫자 + 버튼 (모양은 아직 [결정 필요], 지금은 중간 버튼 규칙대로 gray-50 면 + 모서리 10px)
export function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" className="press h-8 w-8 rounded-mid bg-gray-50 disabled:opacity-30" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="하나 줄이기"><Minus size={16} className="mx-auto" /></button>
      <span className="w-5 text-center font-semibold">{value}</span>
      <button type="button" className="press h-8 w-8 rounded-mid bg-gray-50 disabled:opacity-30" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="하나 늘리기"><Plus size={16} className="mx-auto" /></button>
    </div>
  );
}

// 위쪽 제목줄 : 왼쪽 뒤로가기(onBack 또는 backHref 주소), 가운데 제목, 오른쪽 자리 (모양은 아직 [결정 필요])
// 머리말(Header) : 바 없이 화면 바탕 그대로, 높이 56px (12-17, 참고 이미지 "Impressions" 머리말)
// 왼쪽 ← 가는 선 화살표(Lucide ArrowLeft 24px · 선 1.75), 가운데 제목 17px SemiBold, 오른쪽은 글자 버튼 자리(15px SemiBold)
// 양쪽 칸 폭을 같게(48px) 해서 제목이 늘 가운데. 예전 : 회색 바 48px + ‹ 굵은 꺾쇠
// 높이 62px : 글자 가운데가 위에서 31px. 홈의 떠 있는 버튼 줄과 높이를 맞춤 (12-17)
// 스크롤하면 내용과 같이 위로 올라가 사라짐 (고정 아님, 12-17 작성자 결정 : 모든 머리말)
// 방법 : 바로 뒤에 스크롤 영역(.overflow-y-auto)이 있으면 머리말을 그 위에 겹쳐 띄우고(globals.css [data-header]),
// 스크롤한 만큼 같이 위로 밀어 올림. 스크롤 영역이 없는 화면(랜덤 메뉴 등)은 그냥 제자리
export function Header({ title, onBack, backHref, right }: { title: string; onBack?: () => void; backHref?: string; right?: ReactNode }) {
  const back = <ArrowLeft size={24} strokeWidth={1.75} />;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = ref.current;
    const main = h?.parentElement;
    if (!h || !main) return;
    // 스크롤 이벤트는 위로 안 퍼져서 capture로 받음. 나중에 들어오는 스크롤 영역(불러오기 끝난 뒤)도 잡힘
    const onScroll = (e: Event) => {
      const t = e.target as HTMLElement;
      if (t.parentElement !== main || !t.classList?.contains("overflow-y-auto")) return;
      h.style.transform = `translateY(${-Math.min(t.scrollTop, h.offsetHeight)}px)`;
    };
    main.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => main.removeEventListener("scroll", onScroll, { capture: true });
  }, []);
  return (
    <div ref={ref} data-header className="flex h-[62px] shrink-0 items-center bg-gray-100 px-4">
      <div className="flex w-12 items-center">
        {backHref ? (
          <Link href={backHref} className="press -ml-1 flex h-10 w-10 items-center" aria-label="뒤로">{back}</Link>
        ) : onBack ? (
          <button type="button" onClick={onBack} className="press -ml-1 flex h-10 w-10 items-center" aria-label="뒤로">{back}</button>
        ) : null}
      </div>
      <div className="flex-1 truncate text-center text-[17px] font-semibold tracking-[-0.02em]">{title}</div>
      <div className="flex w-12 items-center justify-end text-[15px] font-semibold">{right}</div>
    </div>
  );
}

// 뒤로 가기 제목줄 : 이전 화면이 있으면 그리로, 없으면(링크로 바로 들어옴) fallback 주소로
export function BackHeader({ title, fallback = "/home" }: { title: string; fallback?: string }) {
  const router = useRouter();
  return <Header title={title} onBack={() => (window.history.length > 1 ? router.back() : router.push(fallback))} />;
}

// 작은 정보 태그 줄 (시간 · 냄비 · 분량 · 냉동). 빈 값은 건너뜀. gray-50 알약
// onBg : 카드 없이 회색 바탕 위에 바로 놓을 때 gray-200 알약 + gray-600 글자, 좌우 12px (12-17, 레시피 화면 : gray-50은 바탕과 거의 같아 안 보이고, 흰 알약은 버튼처럼 보여서)
// small : 12px Regular 글자 (오늘 저녁 후보 카드, 12-17 작성자)
export function Tags({ items, onBg, small }: { items: (string | false | null | undefined)[]; onBg?: boolean; small?: boolean }) {
  return (
    <div className={"mt-1 flex flex-wrap gap-1 text-gray-600 " + (small ? "text-[12px] font-normal" : "text-[14px] font-semibold")}>
      {items.filter((t): t is string => !!t).map((t) => (
        <span key={t} className={"rounded-full " + (onBg ? "bg-gray-200 px-3 py-1" : "tag-pill bg-gray-50 px-2 py-0.5")}>{t}</span> /* tag-pill : 글자 세로 가운데 (globals.css, 12-20) */
      ))}
    </div>
  );
}

// 토스트 : 아래쪽 검정 면(모서리 12px, 알약 아님) + 옅은 그림자 + [되돌리기]
// inFrame : 와이어프레임 휴대폰 틀 안에 띄울 때 (실제 화면은 화면 기준으로 고정)
// aboveBar : 홈에서 [바로 정하기 | 물어보기]가 떠 있을 때 그 위로 올림 (12-16). 글자 13px (12-16 작성자 결정, 15 → 13)
export function Toast({ message, onUndo, inFrame, aboveBar }: { message: string | null; onUndo?: (() => void) | null; inFrame?: boolean; aboveBar?: boolean }) {
  // 나타날 때 아래에서 12px 올라오며 또렷해지고, 사라질 때 같은 길로 내려가며 흐려짐 (12-18, apple-design). 움직임은 globals.css .toast-in/.toast-out
  const [shown, setShown] = useState<{ text: string; undo: (() => void) | null } | null>(message ? { text: message, undo: onUndo ?? null } : null);
  const [leaving, setLeaving] = useState(false);
  if (message && (message !== shown?.text || leaving)) {
    setShown({ text: message, undo: onUndo ?? null });
    setLeaving(false);
  } else if (!message && shown && !leaving) setLeaving(true);
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => {
      setShown(null);
      setLeaving(false);
    }, 200);
    return () => clearTimeout(t);
  }, [leaving]);
  if (!shown) return null;
  return (
    <div
      key={shown.text}
      className={(inFrame ? "absolute" : "fixed") + (aboveBar ? " bottom-[148px]" : " bottom-24") /* 12-19 작성자 : 버튼 줄과 같이 16px 내림 */ + " left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-cta bg-primary/80 px-4 py-3 text-[13px] text-white shadow-float " + (leaving ? "toast-out pointer-events-none" : "toast-in")}
    >
      <span>{shown.text}</span>
      {shown.undo && <button type="button" onClick={shown.undo} className="font-semibold underline">되돌리기</button>}
    </div>
  );
}

// 아래 메뉴 : 떠 있는 흰 알약 + 옅은 그림자. 고른 칸만 gray-100 알약 면 + 검정 굵은 글자 (design.md 5장 22번)
// 앞 3개는 메뉴를 추천하는 영역, 뒤 2개는 관리하는 영역 (PRD 홈 구조)
// 주소가 없는 칸은 아직 안 만든 화면이라 흐리게, 눌리지 않음
// 아이콘 : Lucide 선 아이콘, 22px, 선 굵기 2px (design.md 5장 26번). 고른 칸만 선 2.5px로 조금 굵게
const NAV: [string | null, string, LucideIcon][] = [
  ["/home", "홈", House],
  ["/random", "랜덤메뉴", Shuffle],
  ["/season", "제철식재료", Carrot],
  ["/records", "기록", NotebookText],
  ["/profile", "프로필", User],
];
// 하단 탭바 : 내용 위에 떠 있는 둥근 막대 (2026-12-16 작성자 결정)
// 자리를 차지하지 않는 높이 0 칸에 붙여서, 내용이 탭바 뒤로 지나가며 흐리게 비침. 바탕 박스 없음
// 반투명 흰색 + 블러만 (반짝이는 테두리·그라데이션 없음). 폭은 화면의 86% (402px 화면에서 346px)
// 내용이 탭바에 가리지 않게 스크롤 영역 아래 여백은 globals.css의 [data-bottom-nav] 규칙에서 줌
// [시안 12-17] 폭 = 내용 폭 (좌우 16px, 카드와 끝 맞춤, 86% → 꽉 참). 회색 글래스 : 회색(#D6DADE) 45% + 블러 + 채도 150% + 안쪽 흰 1px 하이라이트. 고른 칸은 흰 70% 알약, 안 고른 칸 gray-600 (투명해져서 gray-500보다 한 단계 진하게)
// mt-auto : 위 내용이 아직 짧아도(로딩 중) 탭바는 늘 화면 바닥에 (12-17, 로딩 때 위로 붙었다 내려가던 문제)
export function BottomNav() {
  const path = usePathname();
  return (
    <nav data-bottom-nav className="relative z-20 mt-auto h-0 shrink-0">
      <div className="absolute inset-x-0 bottom-0 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="grid w-full grid-cols-5 rounded-full bg-[rgba(214,218,222,0.45)] p-1.5 shadow-float ring-1 ring-inset ring-white/50 backdrop-blur-xl backdrop-saturate-150">
        {NAV.map(([href, label, Icon]) => {
          const on = href !== null && path.startsWith(href);
          const cls = "flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[11px] leading-[1.3] " + (on ? "bg-white/70 font-semibold text-gray-900" : "text-gray-600");
          const icon = <Icon size={20} strokeWidth={on ? 2.5 : 2} aria-hidden="true" />;
          return href ? (
            <Link key={label} href={href} className={"press " + cls}>
              {icon}
              {label}
            </Link>
          ) : (
            <span key={label} aria-disabled="true" className={cls + " cursor-not-allowed opacity-40"}>
              {icon}
              {label}
            </span>
          );
        })}
      </div>
      </div>
    </nav>
  );
}

// 입력칸 : 높이 50px (12-18 52 → 50, L 버튼과 맞춤), 모서리 12px, 테두리 없는 면. 쓰는 중엔 검정 1.5px 테두리, 오류면 빨강 테두리 + 안내 글자
// onCard : 흰 카드·시트 위에서는 gray-50 면, 아니면(바탕 위) 흰 면 (design.md 5장 16번)
export function Input({ error, onCard, className = "", ...rest }: InputHTMLAttributes<HTMLInputElement> & { error?: string | null; onCard?: boolean }) {
  return (
    <div className="w-full">
      <input
        {...rest}
        aria-invalid={!!error}
        className={
          "h-[50px] w-full rounded-cta px-4 text-[15px] text-gray-900 outline-none placeholder:text-gray-500 disabled:bg-gray-300 disabled:text-gray-500 " +
          (onCard ? "bg-gray-50 " : "bg-white ") +
          (error ? "ring-[1.5px] ring-error " : "focus:ring-[1.5px] focus:ring-gray-900 ") +
          className
        }
      />
      {error && <p className="mt-1 text-[13px] text-error">{error}</p>}
    </div>
  );
}

// 여러 줄 입력칸 : Input과 같은 면·테두리·오류 글자 (2026-12-25, 사용 후기). 글자 16px : 아이폰에서 누를 때 화면이 확대되지 않게
export function Textarea({ error, onCard, className = "", ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string | null; onCard?: boolean }) {
  return (
    <div className="w-full">
      <textarea
        {...rest}
        aria-invalid={!!error}
        className={
          "block w-full resize-none rounded-cta px-4 py-3 text-[16px] leading-[1.5] text-gray-900 outline-none placeholder:text-gray-500 disabled:text-gray-500 " +
          (onCard ? "bg-gray-50 " : "bg-white ") +
          (error ? "ring-[1.5px] ring-error " : "focus:ring-[1.5px] focus:ring-gray-900 ") +
          className
        }
      />
      {error && <p className="mt-1 text-[13px] text-error">{error}</p>}
    </div>
  );
}

// 빈 화면 안내 : 흰 카드 가운데. 선 아이콘 → 제목 18px → 설명 15px → 할 일 버튼 1개 (design.md 5장 17번)
// tone="error"면 전체 화면 오류 (아이콘만 빨강, 버튼은 "다시 시도" 같은 것) [제안]
export function Empty({ icon, title, desc, action, tone }: { icon?: ReactNode; title: string; desc?: string; action?: ReactNode; tone?: "error" }) {
  return (
    <div className="flex flex-col items-center rounded-card bg-white px-5 py-8 text-center">
      {icon && <div className={"mb-3 flex h-12 w-12 items-center justify-center " + (tone === "error" ? "text-error" : "text-gray-900")}>{icon}</div>}
      <p className="text-[18px] font-bold leading-[1.3]">{title}</p>
      {desc && <p className="mt-1 whitespace-pre-line text-[15px] text-gray-600">{desc}</p>} {/* desc 안 \n은 줄바꿈 (12-19) */}
      {action && <div className="mt-5 flex w-full justify-center">{action}</div>} {/* 가득 찬 버튼은 그대로 꽉, fit 버튼은 가운데 (12-19) */}
    </div>
  );
}


// 진행 막대 : 화면 위 짧은 막대, 지난 단계 검정 · 남은 단계 gray-200 (design.md 5장 28번)
// 진행 막대 : 한 줄 막대(4px, 회색 gray-200) 위에 지금까지 온 만큼 채움 (12-17, 참고 이미지)
// 채움은 그라데이션 #EB4136 → #F2A346 (왼쪽 빨강 주황 → 오른쪽 노란 주황, 12-17 참고 이미지 "Almost There!"). 예전 : #D6634A → #E29A5E, 칸 나눈 검정 3px
export function Progress({ step, total }: { step: number; total: number }) {
  const pct = Math.min(100, Math.max(0, (step / total) * 100));
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={total}>
      <div className="h-full rounded-full bg-warm transition-[width] duration-300" style={{ width: pct + "%" }} />
    </div>
  );
}

// Esc 키로 닫기 (시트 공통)
function useEscClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
}

// 바텀시트 : 뒤를 어둡게 하고 아래에서 올라오는 흰 창, 위쪽 모서리 20px, 옅은 그림자. 바깥을 누르면 닫힘
// 움직임 (12-18, apple-design 스킬) :
// - 열 때 아래에서 올라오고, 닫을 때 같은 길로 내려감. 뒤 어둠도 같이 짙어지고 옅어짐
// - 손으로 끌어내려 닫을 수 있음 (맨 위 손잡이 또는 내용이 맨 위까지 올라가 있을 때 창 어디든). 손가락을 1 : 1로 따라옴
// - 놓을 때 빠르기로 멈출 자리를 미리 계산(Apple 투영 공식)해서 창 높이 절반을 넘으면 닫고, 아니면 제자리로 돌아감 → 빨리 튕기면 조금만 끌어도 닫힘
// - 위로 끌면 고무줄처럼 점점 덜 따라옴. 움직이는 중에 다시 잡아도 지금 보이는 자리에서 이어짐
// - 동작 줄이기 설정이면 미끄러지지 않고 0.2초 동안 흐려지기만 함
// 닫는 걸 막아 둔 동안(보내는 중) 끌어내리면 제자리로 돌아옴
const SHEET_EASE = "cubic-bezier(0.32, 0.72, 0, 1)"; // 튕김 없이 부드럽게 멈추는 곡선 (Apple 기본 스프링 damping 1.0에 가까움)
const SHEET_MS = 400;
// 놓을 때 빠르기(px/초)로 멈출 자리까지 더 갈 거리 (Apple Designing Fluid Interfaces 샘플 코드). 바텀시트는 짧아서 스킬의 '빠른 감속' 값 0.99를 씀
const project = (v: number, rate = 0.99) => ((v / 1000) * rate) / (1 - rate);
// 경계 밖으로 끌수록 덜 따라옴
const rubberband = (over: number, size: number, c = 0.55) => (over * size * c) / (size + c * Math.abs(over));

// header : 스크롤해도 위에 남는 머리(제목·X·서브텍스트, SheetHeader). 내용(children)만 그 아래에서 스크롤 (12-18 작성자 요청)
// 모서리 : 왼쪽 위·오른쪽 위 모두 20px(rounded-t-card), 모든 시트 공통. 스크롤은 안쪽 칸에서만 일어나서 스크롤 막대가 오른쪽 위 모서리를 가리지 않음 (12-18)
export function Sheet({ open, onClose, children, inFrame, noDrag, header }: { open: boolean; onClose: () => void; children: ReactNode; inFrame?: boolean; noDrag?: boolean; header?: ReactNode }) {
  useEscClose(open, onClose);
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  // 닫히는 동안에도 마지막 내용을 그대로 보여 줌 (바깥에서 내용을 먼저 비워도 빈 창이 내려가지 않게)
  const last = useRef(children);
  const lastHeader = useRef(header);
  if (open) {
    last.current = children;
    lastHeader.current = header;
  }
  const body = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  openRef.current = open;
  const drag = useRef<{ id: number; y0: number; base: number; on: boolean; moved: boolean; hist: { t: number; y: number }[] } | null>(null);
  const justDragged = useRef(false);

  const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 창을 y(px, 아래가 +)로 옮김. ms가 0이면 바로
  function place(y: number | "100%", ms: number) {
    const el = panel.current;
    const bg = scrim.current;
    if (!el || !bg) return;
    const h = el.offsetHeight || 1;
    const px = y === "100%" ? h : y;
    const t = ms ? `${ms}ms ${SHEET_EASE}` : "none";
    if (reduce()) {
      // 동작 줄이기 : 미끄러지지 않고 흐려지기만 (손으로 끄는 건 그대로 따라옴)
      const fade = y === "100%" ? 0 : 1;
      el.style.transition = ms ? "opacity 200ms ease" : "none";
      el.style.opacity = String(fade);
      el.style.transform = ms ? "translate3d(0,0,0)" : `translate3d(0,${Math.max(0, px)}px,0)`;
      bg.style.transition = ms ? "opacity 200ms ease" : "none";
      bg.style.opacity = String(fade * (1 - Math.max(0, px) / h));
      return;
    }
    el.style.transition = ms ? `transform ${t}` : "none";
    el.style.transform = `translate3d(0,${y === "100%" ? "100%" : `${px}px`},0)`;
    bg.style.transition = ms ? `opacity ${t}` : "none";
    bg.style.opacity = String(Math.min(1, Math.max(0, 1 - px / h)));
  }
  // 지금 화면에 보이는 창 위치 (움직이는 중에 잡아도 튀지 않게)
  function liveY() {
    const el = panel.current;
    if (!el) return 0;
    const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return m.m42;
  }

  // 열기·닫기
  useEffect(() => {
    if (!mounted) return;
    if (open) {
      const el = panel.current;
      if (el && el.dataset.state !== "open") {
        if (el.dataset.state !== "closing") place("100%", 0); // 처음 열 때는 화면 아래에서 시작
        void el.offsetHeight; // 시작 자리를 먼저 그리게 함
        el.dataset.state = "open";
        place(0, SHEET_MS);
      }
      return;
    }
    const el = panel.current;
    if (el) el.dataset.state = "closing";
    place("100%", reduce() ? 200 : SHEET_MS);
    const t = setTimeout(() => setMounted(false), reduce() ? 220 : SHEET_MS + 20);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);

  // 터치로 끌 때 내용 스크롤 대신 창이 움직이게 (내용이 맨 위일 때 아래로 끄는 경우만)
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const onMove = (e: TouchEvent) => {
      const d = drag.current;
      if (!d) return;
      const dy = e.touches[0].clientY - d.y0;
      if (d.on || ((body.current?.scrollTop ?? 0) <= 0 && dy > 0)) e.preventDefault();
    };
    el.addEventListener("touchmove", onMove, { passive: false });
    return () => el.removeEventListener("touchmove", onMove);
  }, [mounted]);

  function down(e: ReactPointerEvent<HTMLDivElement>) {
    // noDrag : 끌어서 닫기 없음 (장보기 시트, 12-18 작성자 요청). 바깥 누르기·Esc·닫기 버튼으로만 닫음
    if (!open || noDrag || e.button !== 0) return;
    const fromHandle = (e.target as HTMLElement).closest("[data-sheet-handle]") !== null;
    const base = liveY();
    drag.current = { id: e.pointerId, y0: e.clientY, base, on: false, moved: false, hist: [{ t: e.timeStamp, y: base }] };
    if (fromHandle || base > 1) start(e); // 손잡이를 잡았거나 움직이는 중인 창을 잡으면 바로 끌기 시작
  }
  function start(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    d.on = true;
    d.y0 = e.clientY - d.base; // 잡은 자리 기준 (창이 손가락 쪽으로 튀지 않게)
    try {
      panel.current?.setPointerCapture(e.pointerId); // 손가락이 창 밖으로 나가도 계속 따라오게
    } catch {}
    place(d.base, 0);
  }
  function move(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    const el = panel.current;
    if (!d || !el || e.pointerId !== d.id) return;
    const dy = e.clientY - d.y0;
    if (!d.on) {
      // 내용이 맨 위이고 아래로 10px 넘게 끌면 창 끌기로 판단 (그 전엔 내용 스크롤·누르기)
      if ((body.current?.scrollTop ?? 0) <= 0 && dy > 10) {
        d.base = 0;
        start(e);
      } else if (Math.abs(dy) > 10) drag.current = null; // 스크롤로 판단
      return;
    }
    d.moved = d.moved || Math.abs(dy - d.base) > 4;
    const y = dy >= 0 ? dy : -rubberband(-dy, el.offsetHeight);
    place(y, 0);
    d.hist.push({ t: e.timeStamp, y });
    if (d.hist.length > 6) d.hist.shift();
  }
  function up(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    drag.current = null;
    const el = panel.current;
    if (!d || !el || !d.on || e.pointerId !== d.id) return;
    justDragged.current = d.moved;
    // 놓은 순간도 기록 : 멈췄다가 놓으면 빠르기 0으로 봄
    d.hist.push({ t: e.timeStamp, y: d.hist[d.hist.length - 1].y });
    const now = d.hist[d.hist.length - 1];
    const old = d.hist.find((p) => now.t - p.t < 100) ?? d.hist[d.hist.length - 2];
    const v = now.t > old.t ? ((now.y - old.y) / (now.t - old.t)) * 1000 : 0; // px/초, 아래가 +
    const end = now.y + project(v);
    if (now.y > 0 && end > el.offsetHeight * 0.5) {
      onClose();
      // 바깥에서 닫기를 막았으면(보내는 중) 제자리로
      setTimeout(() => openRef.current && place(0, SHEET_MS), 0);
    } else place(0, SHEET_MS);
  }

  if (!mounted) return null;
  return (
    <div className={(inFrame ? "absolute" : "fixed") + " inset-0 z-30 flex flex-col"}>
      <div ref={scrim} className="absolute inset-0 bg-black/40" style={{ opacity: 0 }} onClick={onClose} />
      <div
        ref={panel}
        // text-left : 가운데 정렬 영역 안에서 열어도 시트 안은 늘 왼쪽 정렬 (12-19 탈퇴 시트)
        role="dialog"
        aria-modal="true"
        className="relative mx-auto mt-auto flex max-h-[80%] w-full max-w-md flex-col overflow-hidden rounded-t-card bg-white text-left shadow-float"
        style={{ transform: "translate3d(0,100%,0)" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClickCapture={(e) => {
          // 끌고 난 뒤의 클릭은 버튼이 눌리지 않게
          if (justDragged.current) {
            e.stopPropagation();
            e.preventDefault();
            justDragged.current = false;
          }
        }}
      >
        {/* 손잡이 : 끌어내릴 수 있다는 표시, 잡는 자리 위아래 넉넉히 (noDrag면 없음) */}
        {!noDrag && <div data-sheet-handle aria-hidden="true" className="flex shrink-0 cursor-grab touch-none justify-center pt-3 pb-2">
          <span className="h-[5px] w-9 rounded-full bg-gray-300" />
        </div>}
        {lastHeader.current && <div className={"shrink-0 px-5 pb-3 " + (noDrag ? "pt-5" : "pt-1")}>{lastHeader.current}</div>}
        <div
          ref={body}
          className={"min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] " + (lastHeader.current ? "pt-2" : noDrag ? "pt-5" : "pt-1")}
        >
          {last.current}
        </div>
      </div>
    </div>
  );
}
// 시트 머리 : 제목 18px Bold(12-19 작성자 : 20 → 18) + 오른쪽 X(24px, 누르는 칸 44px) + 아래 서브텍스트 13px. Sheet header로 넘기면 스크롤해도 남음 (12-18)
export function SheetHeader({ title, sub, onClose }: { title: ReactNode; sub?: ReactNode; onClose?: () => void }) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <h2 className="text-[18px] font-bold leading-[1.35] tracking-[-0.02em]">{title}</h2>
        {sub && <p className="mt-1 text-[13px] text-gray-600">{sub}</p>}
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="닫기" className="press -mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center text-gray-900">
          <XIcon size={24} strokeWidth={1.75} aria-hidden />
        </button>
      )}
    </div>
  );
}
