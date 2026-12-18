// 로그인 화면 위쪽 음식 그림 5장 반복 (2026-12-18, 그림 원본 : Figma "my mvp - design" Section 1 node 2868:111)
// 움직임은 app/globals.css .login-dish. 흰 바탕 그림이라 mix-blend-multiply로 회색 바탕에 녹임
const DISHES = [
  { src: "/login/dish-1.webp", alt: "된장찌개" },
  { src: "/login/dish-2.webp", alt: "파스타" },
  { src: "/login/dish-3.webp", alt: "비빔밥" },
  { src: "/login/dish-4.webp", alt: "갈비찜" },
  { src: "/login/dish-5.webp", alt: "쌀국수" },
];

export default function LoginDishes() {
  return (
    <div className="relative mx-auto aspect-square w-60" aria-hidden>
      {DISHES.map((d, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={d.src}
          src={d.src}
          alt=""
          width={240}
          height={240}
          fetchPriority={i === 0 ? "high" : "low"}
          className="login-dish absolute inset-0 h-full w-full mix-blend-multiply"
          style={{ animationDelay: `${i * 3}s` }}
        />
      ))}
    </div>
  );
}
