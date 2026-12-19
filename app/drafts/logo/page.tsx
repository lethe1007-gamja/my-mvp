// 로고 시안 비교 (실제 화면이 아님). 고른 시안을 components/Logo.tsx 기본값으로 씀
import type { Metadata } from "next";
import { LogoLockup, LogoMark, Wordmark, type LogoVariant } from "@/components/Logo";

export const metadata: Metadata = {
  title: "로고 시안",
  robots: { index: false },
};

const font = "Pretendard, 'Pretendard Variable', -apple-system, 'Apple SD Gothic Neo', sans-serif";

const OPTIONS: { v: LogoVariant; name: string; desc: string }[] = [
  { v: "bowl", name: "A. 밥그릇", desc: "소복한 밥 한 그릇. 가장 직관적이고 따뜻함" },
  { v: "pot", name: "B. 냄비 ㅂ", desc: "\"밥\"의 ㅂ이 냄비 모양. 가운데 줄이 손잡이가 됨. 이름과 그림이 이어짐" },
  { v: "talk", name: "C. 말풍선", desc: "\"해먹자\" 하고 건네는 말 + 숟가락·젓가락. 같이 정하는 느낌" },
];

export default function Page() {
  return (
    <main style={{ minHeight: "100vh", background: "#EBEBEB", color: "#111", fontFamily: font, padding: 24 }}>
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        precedence="default"
      />
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>밥해먹자 로고 시안</h1>
        <p style={{ fontSize: 15, color: "#8E8E93", marginTop: 6 }}>심볼 바탕은 그라데이션(12-19, 이전 블랙·빨강), 글자는 진한 검정 · Pretendard ExtraBold</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginTop: 24 }}>
          {OPTIONS.map((o) => (
            <section key={o.v} id={o.v} style={{ background: "#F5F5F3", borderRadius: 20, padding: 20 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{o.name}</div>
              <p style={{ fontSize: 14, color: "#8E8E93", marginTop: 4, minHeight: 40 }}>{o.desc}</p>

              {/* 큰 심볼 + 작은 크기(앱 아이콘·파비콘) */}
              <div style={{ display: "flex", alignItems: "flex-end", gap: 16, marginTop: 16 }}>
                <LogoMark variant={o.v} size={120} />
                <LogoMark variant={o.v} size={48} />
                <LogoMark variant={o.v} size={24} />
              </div>

              {/* 로그인 화면처럼 : 심볼 위, 글자 아래 */}
              <div style={{ background: "#FFFFFF", borderRadius: 20, padding: 24, marginTop: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <LogoMark variant={o.v} size={72} />
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em" }}>밥해먹자</div>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.24em", color: "#8E8E93", marginTop: 6 }}>BABMADE</div>
                </div>
              </div>

              {/* 가로형 (헤더·공유 이미지용) */}
              <div style={{ background: "#FFFFFF", borderRadius: 20, padding: 20, marginTop: 16 }}>
                <LogoLockup variant={o.v} size={24} />
              </div>
            </section>
          ))}
        </div>

        <p style={{ fontSize: 13, color: "#8E8E93", marginTop: 24 }}>
          글자 로고만 : <Wordmark size={20} sub={false} />
        </p>
      </div>
    </main>
  );
}
