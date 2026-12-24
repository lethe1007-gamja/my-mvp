"use client";
// 방문 측정 (GA4, 2026-12-25) : 화면이 바뀔 때마다 page_view, data-ga="이름"이 붙은 버튼을 누르면 그 이름의 이벤트, 가입 표시 쿠키가 있으면 sign_up 한 번
// - 실제 사이트(live)에서만 구글로 보냄. 내 컴퓨터·미리보기 배포에서는 window.dataLayer에 쌓기만 해서 확인용으로 씀
// - 화면 이동은 여기서 직접 보내므로, GA4 "향상된 측정"은 꺼 둠 (켜면 두 번 세고, 가리지 않은 주소가 나갈 수 있음)
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { cleanReferrer, cleanUrl, GA_ID, SIGNUP_COOKIE, skipPath } from "@/utils/analytics";

type GaWindow = Window & { dataLayer?: unknown[] };

// 구글 태그는 배열이 아니라 arguments 모양만 읽음
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  const w = window as GaWindow;
  // eslint-disable-next-line prefer-rest-params
  (w.dataLayer ??= []).push(arguments);
}

let started = false;
let last = ""; // 바로 앞에 본 화면 (같은 화면을 두 번 세지 않게)

export default function Analytics({ live }: { live: boolean }) {
  const pathname = usePathname();

  useEffect(() => {
    if (skipPath(pathname)) return;
    const page = { page_location: cleanUrl(window.location.href), page_referrer: last || cleanReferrer(document.referrer, window.location.origin) };
    if (!started) {
      started = true;
      // 순서 중요 : "js"(시작 신호)를 받자마자 구글 태그가 page_view를 스스로 보냄 (향상된 측정을 꺼도, 12-25 확인)
      // 그래서 자동 전송 끄기와 가린 주소를 "js"보다 먼저 넣음. 뒤에 넣으면 초대 코드가 든 주소가 그대로 나감
      // 광고용 기능도 끔 (개인정보 처리방침 "광고나 판매에는 쓰지 않아요")
      gtag("set", { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      gtag("set", page);
      gtag("js", new Date());
      gtag("config", GA_ID, { send_page_view: false, ...page });
      if (live && GA_ID) {
        const s = document.createElement("script");
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
        document.head.appendChild(s);
      }
    }
    gtag("set", page);
    // 화면 제목이 바뀐 다음에 보냄
    const t = setTimeout(() => {
      if (last === page.page_location) return;
      last = page.page_location;
      gtag("event", "page_view", { ...page, page_title: document.title });
      const method = document.cookie.split("; ").find((c) => c.startsWith(SIGNUP_COOKIE + "="))?.slice(SIGNUP_COOKIE.length + 1);
      if (method) {
        document.cookie = `${SIGNUP_COOKIE}=; path=/; max-age=0`;
        gtag("event", "sign_up", { method });
      }
    }, 300);
    return () => clearTimeout(t);
  }, [pathname, live]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-ga]");
      if (el) gtag("event", el.dataset.ga, { place: el.dataset.gaPlace });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
