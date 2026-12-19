// S24 : 헤더의 종 아이콘 (decisions B7). 흰 원 없이 종만, 누르는 칸은 44px (12-17 작성자). 상대가 한 일 중 안 본 것이 있으면 점. 비회원은 안 보임
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { loadNotifs } from "@/utils/notifications";

export default async function Bell() {
  await connection();
  const n = await loadNotifs(await createClient());
  if (!n) return null;
  return (
    <Link href="/notifications" prefetch={false} aria-label={n.unseen ? "알림 · 새 알림 있음" : "알림"} className="press relative -mr-2 flex h-11 w-11 items-center justify-center">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" strokeLinejoin="round" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" strokeLinecap="round" />
      </svg>
      {n.unseen && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-brand" />}
    </Link>
  );
}
