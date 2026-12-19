// 링크 미리보기 그림 (12-19, 랜딩) : 카톡·메신저에 주소를 붙이면 뜨는 1200 × 630 그림
// 랜딩 첫 화면과 같은 느낌 (12-19 작성자) : 식탁 사진(public/landing/og.jpg = hero.webp를 1200 × 630으로 자른 것) 위에
//   왼쪽 위 로고 심볼 + 흰 글자 로고, 왼쪽 아래 큰 문장. 사진은 글자가 읽히게 왼쪽·아래를 어둡게 덮음
// - 랜딩 사진을 바꾸면 og.jpg도 다시 만들기 (그림 그리는 도구가 webp를 못 읽어서 jpg로 따로 둠)
// - 한글 문장용 Pretendard Bold는 그림 만들 때 받아 옴. 못 받으면 문장 없이 사진 + 로고만 (빌드가 깨지지 않게)
// 로고 심볼·글자 로고는 components/Logo.tsx(LogoMark·Wordmark)·app/apple-icon.tsx와 같은 그림. 고치면 같이 고치기
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { WORD_PATH, WORD_VB_H, WORD_VB_W } from "@/components/Logo";

export const alt = "밥해먹자 · 내 입맛에 맞춘 저녁 메뉴 추천";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FONT_URL = "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/woff/Pretendard-Bold.woff";

async function loadFont() {
  try {
    const res = await fetch(FONT_URL);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

export default async function Image() {
  const [photo, font] = await Promise.all([readFile(join(process.cwd(), "public/landing/og.jpg"), "base64"), loadFont()]);
  const wordH = 52;
  return new ImageResponse(
    (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", background: "#161616" }}>
        <img src={`data:image/jpeg;base64,${photo}`} width={1200} height={630} alt="" style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.38) 55%, rgba(0,0,0,0.12) 100%)" }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(0deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 50%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "56px 72px 64px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 76, height: 76, borderRadius: 19, display: "flex", background: "linear-gradient(90deg, #EB4336, #ED6B3B)" }}>
              <svg width="76" height="76" viewBox="0 0 120 120">
                <g fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M38 40 V78 Q38 90 50 90 H70 Q82 90 82 78 V40" strokeWidth="12" />
                  <path d="M24 62 H96" strokeWidth="12" />
                  <path d="M54 22 q-4 5 0 10 M66 22 q-4 5 0 10" strokeWidth="5" />
                </g>
              </svg>
            </div>
            <svg width={(wordH * WORD_VB_W) / WORD_VB_H} height={wordH} viewBox={`0 0 ${WORD_VB_W} ${WORD_VB_H}`}>
              <path d={WORD_PATH} fill="#FFFFFF" />
            </svg>
          </div>
          {font && (
            <div style={{ display: "flex", flexDirection: "column", color: "#FFFFFF", fontFamily: "Pretendard", fontWeight: 700, fontSize: 64, lineHeight: 1.25, letterSpacing: "-0.03em" }}>
              <div>퇴근길 “오늘 뭐 먹지?”</div>
              <div>복잡한 고민은 밥해먹자가 대신해요</div>
            </div>
          )}
        </div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Pretendard", data: font, weight: 700, style: "normal" }] : [] },
  );
}
