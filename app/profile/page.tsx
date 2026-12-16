// S30 : 프로필 (와이어프레임 profile). 내 이미지·부르는 이름, 내 입맛, 우리 집, 로그아웃
// S31 : 맨 아래 [탈퇴하기]. S22 : 스크랩한 레시피 (내 것만)
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { avatarLabel, partnerName } from "@/utils/profile";
import { Arrow, Avatar, BottomNav, Card, Header, LinkBtn, Screen, Thumb } from "@/components/ui";
import LogoutButton from "../LogoutButton";
import LeaveButton from "./LeaveButton";
import LoadingList from "@/components/Loading";
import { ChevronRight, Star } from "lucide-react";

export default function Page() {
  return (
    <Screen>
      <Header title="프로필" />
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <Suspense fallback={<LoadingList />}>
          <Body />
        </Suspense>
      </div>
      <BottomNav />
    </Screen>
  );
}

function Row({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <Link href={href} className="block rounded-xl border border-gray-200 bg-white p-3">
      <p className="text-sm font-semibold">{title}<Arrow /></p>
      <p className="text-xs text-gray-600">{sub}</p>
    </Link>
  );
}

async function Body() {
  const { user, guest, seats, mySlot } = await getViewer();
  if (guest)
    return (
      <Card>
        <p className="text-sm font-semibold">비회원으로 쓰는 중이에요</p>
        <p className="mt-1 text-xs text-gray-600">입맛은 이 기기에만 저장돼요. 로그인하면 그대로 가져가요</p>
        <div className="mt-3">
          <LinkBtn href="/login">로그인·회원가입</LinkBtn>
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
      <Link href="/profile/edit" className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
        <Avatar label={avatarLabel(me?.avatar)} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{me?.name || "부르는 이름 없음"}</p>
          <p className="text-xs text-gray-600">이미지·부르는 이름 고르기<Arrow /></p>
        </div>
      </Link>

      <Scraps />

      <Row href="/onboarding/likes?from=profile" title="내 입맛" sub={`나 : ${count(me)}`} />
      <p className="-mt-1 px-1 text-[11px] text-gray-500">
        {youName} : {count(you)} · {youName} 칸도 고칠 수 있지만, 본인이 직접 고친 칸은 보기만 돼요
      </p>

      <Card>
        <p className="text-sm font-semibold">우리 집</p>
        {joined ? (
          <div className="mt-2 flex items-center gap-2">
            <Avatar label={avatarLabel(you?.avatar)} size="h-9 w-9" />
            <p className="text-xs text-gray-600">상대와 연결됨 (2/2)</p>
          </div>
        ) : (
          <div className="mt-2 space-y-2">
            <p className="text-xs text-gray-600">아직 혼자예요 (1/2)</p>
            <LinkBtn href="/invite">초대 링크·코드 보기</LinkBtn>
            <LinkBtn href="/join" ghost>
              받은 초대 코드 입력
            </LinkBtn>
          </div>
        )}
        <p className="mt-2 text-[11px] text-gray-500">연결 끊기는 다음 단계</p>
      </Card>

      <div className="space-y-1 pt-6 text-center">
        {user?.isAnon ? (
          <p className="text-[11px] text-gray-500">비회원으로 쓰는 중 · 기록은 이 기기(브라우저)에서만 열려요. 상대를 초대할 때 가입하면 그대로 이어져요</p>
        ) : (
          <p className="text-[11px] text-gray-500">{user?.email}</p>
        )}
        <div className="flex justify-center gap-4">
          {/* 비회원(익명 계정)은 로그아웃하면 기록을 다시 열 수 없어서 숨김 (2026-12-16) */}
          {!user?.isAnon && <LogoutButton />}
          <LeaveButton partner={joined ? youName : null} />
        </div>
        <p className="text-[11px] text-gray-500">탈퇴하면 내 입맛·스크랩이 지워져요 · 우리 집 기록은 “떠난 사람”으로 상대에게 남아요</p>
      </div>
    </>
  );
}

// S22 : 스크랩한 레시피 (최근 것이 위). 스크랩은 개인 것이라 내 것만 읽힘 (A8)
async function Scraps() {
  const supabase = await createClient();
  const { data } = await supabase.from("scraps").select("recipe_id, recipes(name, image_url)").order("created_at", { ascending: false });
  const list = ((data ?? []) as unknown as { recipe_id: number; recipes: { name: string; image_url: string | null } | null }[]).filter((s) => s.recipes);
  return (
    <Card>
      <p className="text-sm font-semibold">스크랩한 레시피 ({list.length})</p>
      {list.length === 0 ? (
        <p className="mt-1 text-xs text-gray-600">레시피 화면이나 랜덤 메뉴에서 <Star size="1em" aria-label="별" className="inline-block align-[-0.15em]" />를 누르면 여기에 쌓여요</p>
      ) : (
        <div className="mt-2 space-y-1.5">
          {list.map((s) => (
            <Link key={s.recipe_id} href={`/recipes/${s.recipe_id}`} className="flex items-center gap-2 rounded-lg bg-gray-200 p-2 text-xs">
              <Thumb src={s.recipes?.image_url} name="" size="h-8 w-8" />
              <span className="flex-1">{s.recipes?.name}</span>
              <ChevronRight size={16} className="text-gray-500" aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}
