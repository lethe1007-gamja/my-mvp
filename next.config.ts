import type { NextConfig } from "next";

// 홍보용 짧은 주소 (2026-12-26 작성자) : /t = 쓰레드 프로필, /t1~/t6 = 쓰레드 글, /i = 인스타 프로필. 누르면 어느 글에서 왔는지 세는 긴 주소로 넘김 (docs/06_promo.md)
// 넘길 곳은 대표 주소로 고정 (2026-12-26 bobmade.vercel.app 추가, 이전 my-mvp-murex.vercel.app도 계속 열림) : 어느 주소로 들어와도 로그인은 대표 주소에서 하게
const SITE = "https://bobmade.vercel.app";
const THREADS = { t: "profile", t1: "sat_am", t2: "sat_noon", t3: "sat_pm", t4: "sun_am", t5: "sun_noon", t6: "sun_pm" };

const nextConfig: NextConfig = {
  async redirects() {
    const threads = Object.entries(THREADS).map(([path, content]) => ({
      source: `/${path}`,
      destination: `${SITE}/landing?utm_source=threads&utm_medium=social&utm_campaign=weekend&utm_content=${content}`,
      permanent: false, // 나중에 바꿀 수 있게 브라우저에 외워 두지 않음
    }));
    const instagram = {
      source: "/i",
      destination: `${SITE}/landing?utm_source=instagram&utm_medium=social&utm_campaign=launch&utm_content=profile`,
      permanent: false,
    };
    return [...threads, instagram];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
