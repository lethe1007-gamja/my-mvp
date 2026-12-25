import type { NextConfig } from "next";

// 홍보용 짧은 주소 (2026-12-26 작성자) : /t = 쓰레드 프로필, /t1~/t6 = 쓰레드 글. 누르면 어느 글에서 왔는지 세는 긴 주소로 넘김 (docs/06_promo.md)
// 넘길 곳은 원래 도메인으로 고정 : 짧은 도메인을 더 붙여도 로그인은 늘 원래 도메인에서 하게
const SITE = "https://my-mvp-murex.vercel.app";
const THREADS = { t: "profile", t1: "sat_am", t2: "sat_noon", t3: "sat_pm", t4: "sun_am", t5: "sun_noon", t6: "sun_pm" };

const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(THREADS).map(([path, content]) => ({
      source: `/${path}`,
      destination: `${SITE}/landing?utm_source=threads&utm_medium=social&utm_campaign=weekend&utm_content=${content}`,
      permanent: false, // 나중에 바꿀 수 있게 브라우저에 외워 두지 않음
    }));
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
