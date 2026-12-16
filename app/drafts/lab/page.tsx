// 디자인 시안 실험실 (docs/design.md 5~6장의 값을 눈으로 보는 용도). 실제 화면이 아님
// 전역 색(다크)과 섞이지 않게 색·크기를 모두 이 파일 안에서 직접 지정함
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "디자인 실험실",
  robots: { index: false },
};

// docs/design.md 6장 토큰
const T = {
  bg: "#EBEBEB",
  card: "#F5F5F3",
  white: "#FFFFFF",
  ink: "#111111",
  sub: "#8E8E93",
  accent: "#F3382B", // 핵심 버튼 배경으로만
  warm: "#F87F04",
  thumb: "#E4E4E0",
  done: "#C9EE8F",
  btn2: "#DEDEE0",
  off: "#DCDCDF",
  screenPad: 24,
  cardPad: 20,
  gap: 16,
  rCard: 20,
  rBtn: 16,
  tScreen: 24,
  tCard: 18,
  tBody: 15,
  tNum: 14,
};

const font = "Pretendard, 'Pretendard Variable', -apple-system, 'Apple SD Gothic Neo', sans-serif";

function Label({ children }: { children: React.ReactNode }) {
  return <div style={{ margin: "40px 0 12px", fontSize: 13, fontWeight: 600, color: T.sub }}>{children}</div>;
}

function Badge({ children, bg = T.white, color = T.ink }: { children: React.ReactNode; bg?: string; color?: string }) {
  return (
    <span style={{ display: "inline-block", borderRadius: 999, background: bg, color, padding: "4px 12px", fontSize: T.tNum, fontWeight: 600 }}>
      {children}
    </span>
  );
}

const tick = (c: string) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
    <path d="M2.5 7.5l3 3 6-7" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// 8번 있음·없음 : 있음 = 라임 원 + 검정 ✓, 없음 = 빈 흰 원
function Have({ on }: { on: boolean }) {
  return (
    <span style={{ width: 24, height: 24, borderRadius: 999, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", background: on ? T.done : T.white, border: on ? "none" : "1.5px solid #C8C8CC" }}>
      {on && tick(T.ink)}
    </span>
  );
}

// 후보 선택 원 [제안] : 고르면 검정 원 + 흰 ✓
function Pick({ on }: { on: boolean }) {
  return (
    <span style={{ width: 44, height: 44, margin: -8, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ width: 28, height: 28, borderRadius: 999, display: "inline-flex", alignItems: "center", justifyContent: "center", background: on ? T.ink : T.white, border: on ? "none" : "1.5px solid #C8C8CC" }}>
        {on && tick(T.white)}
      </span>
    </span>
  );
}

function Primary({ children, off }: { children: React.ReactNode; off?: boolean }) {
  return (
    <button disabled={off} style={{ width: "100%", border: "none", borderRadius: T.rBtn, background: off ? T.off : T.accent, color: off ? T.sub : T.white, height: 52, fontSize: 20, fontWeight: 700, fontFamily: font }}>
      {children}
    </button>
  );
}

function Secondary({ children }: { children: React.ReactNode }) {
  return (
    <button style={{ width: "100%", border: "none", borderRadius: T.rBtn, background: T.btn2, color: T.ink, height: 48, fontSize: T.tBody, fontWeight: 600, fontFamily: font }}>
      {children}
    </button>
  );
}

function Toast({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ display: "inline-block", borderRadius: 999, background: T.ink, color: T.white, padding: "12px 20px", fontSize: T.tBody, fontWeight: 500 }}>{children}</span>
  );
}

const menus = [
  { n: "알밤 카레", t: "50분", p: "냄비 2개", rec: true, on: true },
  { n: "도토리온국수", t: "30분", p: "팬 1개", rec: true, on: true },
  { n: "팥스프", t: "30분", p: "냄비 1개", rec: false, on: false },
];

export default function Page() {
  return (
    <div style={{ minHeight: "100vh", background: "#D9D9DC", fontFamily: font, color: T.ink }}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      <div style={{ maxWidth: 390, margin: "0 auto", background: T.bg, minHeight: "100vh", padding: T.screenPad, position: "relative" }}>
        <div style={{ fontSize: 13, color: T.sub }}>디자인 실험실 · docs/design.md 5~6장 값</div>

        {/* ───── 화면 : 오늘 저녁 홈 ───── */}
        <div style={{ marginTop: 24, fontSize: 13, fontWeight: 600, color: T.sub }}>화면 : 홈 · 오늘 저녁</div>
        <h1 style={{ margin: "12px 0 0", fontSize: T.tScreen, fontWeight: 700, letterSpacing: "-0.02em" }}>오늘은 간단하게</h1>
        <p style={{ margin: "8px 0 0", fontSize: T.tBody, color: T.sub, lineHeight: 1.5 }}>30분 · 냄비·팬 1개 · 동그라미로 최대 3개 골라 정하거나 물어봐요</p>

        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: T.gap }}>
          {menus.map((m) => (
            <div key={m.n} style={{ background: T.card, borderRadius: T.rCard, padding: T.cardPad, display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 72, height: 72, borderRadius: T.rBtn, background: T.thumb, color: T.sub, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700 }}>{m.n[0]}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: T.tCard, fontWeight: 700, letterSpacing: "-0.02em" }}>{m.n}</div>
                <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Badge>{m.t}</Badge>
                  <Badge>{m.p}</Badge>
                </div>
              </div>
              <Pick on={m.on} />
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: T.gap }}>
          <Primary>이 메뉴로 정하기</Primary>
          <Secondary>상대에게 물어보기</Secondary>
        </div>

        <div style={{ marginTop: 16, textAlign: "center" }}>
          <Toast>결정 메뉴에 더했어요</Toast>
        </div>

        {/* ───── 부품 ───── */}
        <Label>부품 · 버튼 3가지</Label>
        <div style={{ display: "flex", flexDirection: "column", gap: T.gap }}>
          <Primary>핵심 버튼</Primary>
          <Secondary>보조 버튼</Secondary>
          <Primary off>3개를 다 골랐어요</Primary>
        </div>
        <div style={{ marginTop: 8, fontSize: 12, color: T.sub }}>핵심 버튼 글자 : 흰색 20px Bold (큰 글자 기준 3 : 1 통과, 대비 약 3.9 : 1)</div>

        <Label>부품 · 장보기 한 줄 (있음 / 없음)</Label>
        <div style={{ display: "flex", flexDirection: "column", gap: T.gap }}>
          {[
            { n: "양파", q: "2개", on: true },
            { n: "카레 가루", q: "1봉", on: false },
          ].map((r) => (
            <div key={r.n} style={{ background: T.card, borderRadius: T.rCard, padding: T.cardPad, display: "flex", alignItems: "center", gap: 16 }}>
              <Have on={r.on} />
              <div style={{ flex: 1, fontSize: T.tBody, fontWeight: 600, color: r.on ? T.sub : T.ink, textDecoration: r.on ? "line-through" : "none" }}>{r.n}</div>
              <div style={{ fontSize: T.tNum, fontWeight: 600, color: T.sub }}>{r.q}</div>
            </div>
          ))}
        </div>

        <Label>부품 · 배지</Label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <Badge>오늘의 추천</Badge>
          <Badge bg={T.warm}>냉동</Badge>
          <Badge bg={T.done}>다 만들었어요</Badge>
          <Badge bg={T.ink} color={T.white}>선택됨</Badge>
        </div>
      </div>
    </div>
  );
}
