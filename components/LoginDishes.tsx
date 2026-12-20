// 로그인 화면 위쪽 음식 그림 5장 반복 (2026-12-18, 그림 원본 : Figma "my mvp - design" Section 1 node 2868:111)
// 12-21 : 라이트·다크 모두 배경 없는(투명) 그림 한 벌 (Figma Section 3 node 2884:2). 예전 흰 바탕 그림 + multiply는 뺌
// 움직임은 app/globals.css .login-dish (12-19 : 접시 내려놓기 + 따뜻한 메뉴 김 + 숨쉬기)
// hot : 김이 어울리는 따뜻한 메뉴 (파스타·비빔밥은 김 없음)
const DISHES = [
  { src: "/login/dish-1.webp", alt: "된장찌개", hot: true },
  { src: "/login/dish-2.webp", alt: "파스타", hot: false },
  { src: "/login/dish-3.webp", alt: "비빔밥", hot: false },
  { src: "/login/dish-4.webp", alt: "갈비찜", hot: true },
  { src: "/login/dish-5.webp", alt: "쌀국수", hot: true },
];

// 김 세 줄 (가로 위치, 시작 늦춤). 옅은 회색 : 연회색 바탕이라 흰 김은 안 보임 (12-19 작성자 : 시안보다 살짝 옅게 10%)
const WISPS = [
  { x: 22, d: 0 },
  { x: 40, d: 0.8 },
  { x: 58, d: 1.6 },
];

export default function LoginDishes() {
  return (
    <div className="relative mx-auto aspect-square w-60" aria-hidden>
      {DISHES.map((d, i) => {
        const delay = `${i * 3}s`;
        return (
          <div key={d.src} className="absolute inset-0">
            {/* 접시 아래 그림자 : 그림 안 음식 아래쪽(파일 아래 여백 약 47/720)에 맞춤 */}
            <span
              className="login-dish-shadow absolute left-1/2 block"
              style={{
                top: "74%",
                width: "62%",
                height: "9%",
                borderRadius: "50%",
                background: "radial-gradient(closest-side, rgba(22,22,22,0.16), rgba(22,22,22,0))",
                animationDelay: delay,
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={d.src}
              alt=""
              width={240}
              height={240}
              fetchPriority={i === 0 ? "high" : "low"}
              className="login-dish absolute inset-0 h-full w-full"
              style={{ animationDelay: delay }}
            />
            {d.hot && (
              <svg className="login-steam absolute left-1/2 -translate-x-1/2" style={{ top: "6%", width: "32%", height: "24%", animationDelay: delay }} viewBox="0 0 80 60" fill="none">
                {WISPS.map((w) => (
                  <path
                    key={w.x}
                    className="login-wisp"
                    d={`M${w.x} 58 C${w.x - 6} 48 ${w.x + 6} 40 ${w.x} 30 S${w.x - 5} 12 ${w.x + 2} 2`}
                    stroke="rgba(22,22,22,0.10)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    style={{ animationDelay: `${w.d}s`, filter: "blur(1.4px)" }}
                  />
                ))}
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}
