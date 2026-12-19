// PC에서 볼 때 서비스 화면을 폰 크기 틀(아이폰 17, 402 × 874) 안에 넣어 보여 줌 (2026-12-19 작성자 요청)
// - 모바일 서비스라서, PC 넓은 화면에서 늘어나 보이지 않게
// - 폭 768px 이상에서만 틀이 생김(app-frame.css). 휴대폰에서는 원래 화면 그대로 (상태 표시줄·홈 막대도 숨김)
// - 틀 위쪽 : 다이내믹 아일랜드 + 지금 시각(StatusClock) · 안테나·와이파이·배터리 (안테나 등은 보기용 그림, 실제 값 아님. 통신사 표시는 12-19 작성자 요청으로 뺌)
// - 랜딩(/landing)과 디자인 확인용 화면(/drafts, /wireframe)은 틀 없이 넓게 : 그 화면 맨 바깥에 data-no-frame 을 붙이면 CSS가 틀을 풂
//   (주소를 읽어 고르면 미리 만들어 두는 화면이 빌드에서 막혀서, 12-19 배포 실패 → CSS 방식으로 바꿈)
import type { ReactNode } from "react";
import "./app-frame.css";
import StatusClock from "./StatusClock";

function StatusBar() {
  return (
    <div className="app-frame-status" aria-hidden="true">
      <StatusClock />
      <span className="app-frame-island" />
      <span className="app-frame-right">
        {/* 안테나 4칸 */}
        <svg width="18" height="12" viewBox="0 0 18 12">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        {/* 와이파이 */}
        <svg width="16" height="12" viewBox="0 0 16 12">
          <path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3C13.5 1.5 10.9.4 8 .4S2.5 1.5.5 3.4l1.2 1.3C3.4 3.1 5.6 2.2 8 2.2Z" fill="currentColor" />
          <path d="M8 5.8c1.4 0 2.7.5 3.7 1.4l1.2-1.3C11.6 4.7 9.9 4 8 4s-3.6.7-4.9 1.9l1.2 1.3c1-.9 2.3-1.4 3.7-1.4Z" fill="currentColor" />
          <path d="M8 9.3c.5 0 1 .2 1.3.5L8 11.6 6.7 9.8c.3-.3.8-.5 1.3-.5Z" fill="currentColor" />
        </svg>
        {/* 배터리 */}
        <svg width="27" height="13" viewBox="0 0 27 13">
          <rect x="0.5" y="0.5" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="19" height="9" rx="2" fill="currentColor" />
          <path d="M24.5 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

export default function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="app-frame-bg">
      <div className="app-frame">
        <StatusBar />
        <div className="app-frame-screen">{children}</div>
        <span className="app-frame-home" aria-hidden="true" />
      </div>
    </div>
  );
}
