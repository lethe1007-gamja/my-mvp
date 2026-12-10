// 프로필 (임시, 2026-12-10) : 내 계정과 로그아웃만. 입맛·이미지·호칭 고치기(S30)·탈퇴(S31)는 나중
import { Suspense } from "react";
import Link from "next/link";
import { getViewer } from "@/utils/supabase/household";
import { BottomNav, Card, Header, LinkBtn, Screen } from "@/components/ui";
import LogoutButton from "../LogoutButton";

export default function Page() {
  return (
    <Screen>
      <Header title="프로필" />
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <Suspense fallback={<p className="text-sm text-neutral-500">불러오는 중…</p>}>
          <Body />
        </Suspense>
      </div>
      <BottomNav />
    </Screen>
  );
}

async function Body() {
  const { user, guest, seats, mySlot } = await getViewer();
  if (guest)
    return (
      <Card>
        <p className="text-sm font-semibold">비회원으로 둘러보는 중이에요</p>
        <p className="mt-1 text-xs text-neutral-500">로그인하면 고른 메뉴와 기록이 저장되고, 상대와 함께 쓸 수 있어요</p>
        <div className="mt-3">
          <LinkBtn href="/login">로그인하기</LinkBtn>
        </div>
      </Card>
    );
  return (
    <>
      <Card>
        <p className="text-[11px] text-neutral-400">내 계정</p>
        <p className="text-sm">{user.email}</p>
      </Card>
      {!seats.some((s) => s.slot !== mySlot && s.user_id) && (
        <Card>
          <p className="text-sm font-semibold">우리 집</p>
          <p className="text-xs text-neutral-500">아직 혼자예요 (1/2)</p>
          <div className="mt-2">
            <LinkBtn href="/invite">초대 링크·코드 보기</LinkBtn>
          </div>
        </Card>
      )}
      <Link href="/onboarding/likes" className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-3 text-sm">
        <span>입맛 다시 고르기</span>
        <span className="text-neutral-400">›</span>
      </Link>
      <p className="text-[11px] text-neutral-400">이미지·호칭 고치기와 탈퇴는 준비 중이에요</p>
      <div className="pt-8 text-center">
        <LogoutButton />
      </div>
    </>
  );
}
