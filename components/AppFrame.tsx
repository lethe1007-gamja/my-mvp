// PC에서 볼 때 서비스 화면을 폰 크기 틀(아이폰 17, 402 × 874) 안에 넣어 보여 줌 (2026-12-19 작성자 요청)
// - 모바일 서비스라서, PC 넓은 화면에서 늘어나 보이지 않게
// - 폭 768px 이상에서만 틀이 생김(app-frame.css). 휴대폰에서는 원래 화면 그대로
// - 랜딩(/)과 디자인 확인용 화면(/drafts, /wireframe)은 틀 없이 넓게 : 그 화면 맨 바깥에 data-no-frame 을 붙이면 CSS가 틀을 풂
//   (주소를 읽어 고르면 미리 만들어 두는 화면이 빌드에서 막혀서, 12-19 배포 실패 → CSS 방식으로 바꿈)
import type { ReactNode } from "react";
import "./app-frame.css";

export default function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="app-frame-bg">
      <div className="app-frame">{children}</div>
    </div>
  );
}
