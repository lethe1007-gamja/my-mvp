// S30 : 프로필 (와이어프레임 profile). 내 이미지·부르는 이름, 내 입맛, 우리 집, 로그아웃
// S31 : 맨 아래 [탈퇴하기]. 스크랩(S22)은 다음 슬라이스
import { Suspense } from "react";
import Link from "next/link";
import { getViewer } from "@/utils/supabase/household";
import { avatarLabel, josa, partnerName } from "@/utils/profile";
import { Avatar, BottomNav, Card, Header, LinkBtn, Screen } from "@/components/ui";
import LogoutButton from "../LogoutButton";
import LeaveButton from "./LeaveButton";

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

function Row({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <Link href={href} className="block rounded-xl border border-neutral-200 bg-white p-3">
      <p className="text-sm font-semibold">{title} ›</p>
      <p className="text-xs text-neutral-500">{sub}</p>
    </Link>
  );
}

async function Body() {
  const { user, guest, seats, mySlot } = await getViewer();
  if (guest)
    return (
      <Card>
        <p className="text-sm font-semibold">비회원으로 둘러보는 중이에요</p>
        <p className="mt-1 text-xs text-neutral-500">입맛은 이 기기에만 저장돼요. 로그인하면 그대로 가져가요</p>
        <div className="mt-3">
          <LinkBtn href="/login">로그인하기</LinkBtn>
        </div>
      </Card>
    );

  const me = seats.find((s) => s.slot === mySlot);
  const you = seats.find((s) => s.slot !== mySlot);
  const joined = Boolean(you?.user_id);
  const youName = partnerName(seats, mySlot);
  const count = (s: typeof me) => `좋아하는 메뉴 ${s?.liked_kinds?.length ?? 0}개 · 못 먹는 것 ${(s?.avoid_ids?.length ?? 0) + (s?.allergen_names?.length ?? 0)}개`;

  return (
    <>
      <Link href="/profile/edit" className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3">
        <Avatar label={avatarLabel(me?.avatar)} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{me?.name || "부르는 이름 없음"}</p>
          <p className="text-xs text-neutral-500">이미지·부르는 이름 고르기 ›</p>
        </div>
      </Link>

      <Row href="/onboarding/likes?from=profile" title="입맛 고치기" sub={`나 : ${count(me)}`} />
      <p className="-mt-1 px-1 text-[11px] text-neutral-400">
        {youName} : {count(you)} · {youName} 칸도 고칠 수 있지만, 본인이 직접 고친 칸은 보기만 돼요
      </p>

      <Card>
        <p className="text-sm font-semibold">우리 집</p>
        {joined ? (
          <div className="mt-2 flex items-center gap-2">
            <Avatar label={avatarLabel(you?.avatar)} size="h-9 w-9" />
            <p className="text-xs text-neutral-500">{josa(youName, "과", "와")} 함께 쓰는 중 (2/2)</p>
          </div>
        ) : (
          <div className="mt-2 space-y-2">
            <p className="text-xs text-neutral-500">아직 혼자예요 (1/2)</p>
            <LinkBtn href="/invite">초대 링크·코드 보기</LinkBtn>
          </div>
        )}
      </Card>

      <div className="space-y-1 pt-6 text-center">
        <p className="text-[11px] text-neutral-400">{user?.email}</p>
        <div className="flex justify-center gap-4">
          <LogoutButton />
          <LeaveButton partner={joined ? youName : null} />
        </div>
        <p className="text-[11px] text-neutral-400">탈퇴하면 내 입맛이 지워져요 · 우리 집 기록은 “떠난 사람”으로 상대에게 남아요</p>
      </div>
    </>
  );
}
