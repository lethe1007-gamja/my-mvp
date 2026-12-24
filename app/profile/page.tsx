// S30 : 프로필 (와이어프레임 profile). 내 이미지·부르는 이름, 우리 집 입맛(나·상대), 상대 초대, 스크랩, 로그아웃
// [정리 12-17] 순서 : 내 이름(카드 없음) → 우리 집 입맛 → 상대 초대(혼자일 때만) → 스크랩 → 화면 테마(12-20) → 계정. "연결 끊기는 다음 단계" 개발 메모 뺌
// S31 : 맨 아래 [탈퇴하기]. S22 : 스크랩한 레시피 (내 것만)
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getViewer } from "@/utils/supabase/household";
import { avatarLabel, partnerName } from "@/utils/profile";
import { Arrow, Avatar, BottomNav, Card, LinkBtn, Screen, Thumb } from "@/components/ui";
import LogoutButton from "../LogoutButton";
import FeedbackButton from "./FeedbackButton";
import LeaveButton from "./LeaveButton";
import InviteCopyRow from "./InviteCopyRow";
import ThemePicker from "./ThemePicker";
import LoadingList from "@/components/Loading";
import { ChevronRight, KeyRound, Star, UserPlus } from "lucide-react";

export default function Page() {
  return (
    <Screen>
      {/* 머리말 없음 (12-17 작성자 : 제목 "프로필"·알림 종 빼기, 랜덤·제철·기록과 같음) */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-6">
        <Suspense fallback={<LoadingList />}>
          <Body />
        </Suspense>
      </div>
      <BottomNav />
    </Screen>
  );
}

// [정리 12-17] 섹션 제목(13px SemiBold gray-600)은 카드 밖, 카드 안은 줄 목록. 줄 사이 1px gray-200 구분선, 좌우 20px 들여서 (12-17 작성자)
// 줄 : 왼쪽 그림 + 제목 15px SemiBold + 설명 13px gray-600 + 오른쪽 ›. 줄 전체를 누름
function Section({ title, right, children }: { title: string; right?: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <div className="flex items-baseline justify-between px-1">
        <p className="text-xs font-semibold text-gray-600">{title}</p>
        {right && <p className="text-xs text-gray-500">{right}</p>}
      </div>
      <div className="rounded-card bg-white py-1.5 [&>*+*]:relative [&>*+*]:before:absolute [&>*+*]:before:inset-x-5 [&>*+*]:before:top-0 [&>*+*]:before:h-px [&>*+*]:before:bg-gray-200">{children}</div>
    </section>
  );
}

function Row({ href, lead, title, sub }: { href: string; lead?: ReactNode; title: string; sub?: string }) {
  return (
    <Link href={href} className="press flex items-center gap-3 px-5 py-3">
      {lead}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{title}</p>
        {sub && <p className="truncate text-xs text-gray-600">{sub}</p>}
      </div>
      <ChevronRight size={18} className="shrink-0 text-gray-500" aria-hidden />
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
    <div className="space-y-6">
      {/* 내 이름 : 카드 없이 바탕 위에. 누르면 이미지·부르는 이름 고르기 */}
      <Link href="/profile/edit" className="press flex items-center gap-4 px-1 pt-1">
        {/* 연한 테두리 1px gray-200 (12-17 작성자) */}
        <Avatar id={me?.avatar} label={avatarLabel(me?.avatar)} size="h-16 w-16 border border-gray-200" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[20px] font-bold tracking-[-0.02em]">{me?.name || "부르는 이름 없음"}</p>
          <p className="text-xs text-gray-600">이미지·부르는 이름 바꾸기<Arrow /></p>
        </div>
      </Link>

      {/* 우리 집 : 두 사람 입맛을 한 카드에. 상대 칸도 고칠 수 있음 (본인이 직접 고친 칸은 보기만) */}
      <div className="space-y-2">
        <Section title="우리 집 입맛" right={joined ? "짝꿍과 함께 (2/2)" : "혼자 (1/2)"}>
          <Row href="/onboarding/likes?from=profile" lead={<Avatar id={me?.avatar} label={avatarLabel(me?.avatar)} size="h-10 w-10" />} title={`나${me?.name ? ` · ${me.name}` : ""}`} sub={count(me)} />
          <Row href="/onboarding/likes?from=profile&who=you" lead={<Avatar id={you?.avatar} label={avatarLabel(you?.avatar)} size="h-10 w-10" empty={!joined} />} title={youName} sub={count(you)} />
        </Section>
        <p className="px-1 text-xs text-gray-500">{youName} 칸도 고칠 수 있어요 · 본인이 직접 고친 칸은 보기만 돼요</p>
      </div>

      {!joined && (
        <Section title="짝꿍 초대">
          {/* 가입한 사람 : 누르면 바로 링크 복사. 비회원(익명)은 가입부터라 초대 화면으로 (12-17) */}
          {user?.isAnon ? (
            <Row href="/invite" lead={<IconDot><UserPlus size={18} /></IconDot>} title="가입하고 짝꿍 초대하기" sub="짝꿍이 들어오면 두 사람 입맛으로 추천해요" />
          ) : (
            <InviteCopy />
          )}
          <Row href="/join" lead={<IconDot><KeyRound size={18} /></IconDot>} title="받은 초대 코드 입력" />
        </Section>
      )}

      <Scraps />

      {/* 화면 테마 : 시스템 기본 · 라이트 · 다크 (12-20 작성자) */}
      <Section title="화면 테마">
        <ThemePicker />
      </Section>

      {/* 사용 후기 : 부탁 글 + [후기 쓰기] 카드 (2026-12-25 작성자) */}
      <Section title="사용 후기">
        <div className="flex flex-col items-center px-5 py-6 text-center">
          <p className="text-[15px] font-semibold text-gray-900">사용후기 부탁드립니다</p>
          <p className="mb-4 mt-1.5 text-[13px] leading-[1.6] text-gray-600">
            좋았던 점, 불편했던 점, 먹고 싶은 메뉴까지
            <br />
            한 줄만 남겨 주셔도 큰 힘이 돼요
          </p>
          <FeedbackButton />
        </div>
      </Section>

      {/* 계정 줄 : 이메일 · [로그아웃 · 탈퇴하기] · 탈퇴 안내 사이 12px (12-19 작성자 : 8 → 12) */}
      <div className="space-y-3 pt-2 text-center">
        {user?.isAnon ? (
          <p className="text-xs text-gray-500">비회원으로 쓰는 중이에요 · 기록은 이 기기(브라우저)에서만 열려요. 짝꿍을 초대할 때 가입하면 그대로 이어져요</p>
        ) : (
          <p className="text-xs text-gray-500">{user?.email}</p>
        )}
        <div className="flex items-center justify-center gap-4">
          {/* 비회원(익명 계정)은 로그아웃하면 기록을 다시 열 수 없어서 숨김 (2026-12-16) */}
          {!user?.isAnon && <LogoutButton />}
          <LeaveButton partner={joined ? youName : null} />
        </div>
        {/* 12-19 작성자 : 한 줄로 길게 넘치던 걸 두 줄로 */}
        <p className="text-xs leading-[1.5] text-gray-500">
          탈퇴하면 내 입맛·스크랩이 지워져요
          <br />
          우리 집 기록은 “떠난 사람”으로 짝꿍에게 남아요
        </p>
      </div>
    </div>
  );
}

// 초대 코드 읽어서 복사 줄로 넘김 (코드가 없으면 줄이 열릴 때 만듦)
async function InviteCopy() {
  const supabase = await createClient();
  const { data: hh } = await supabase.from("households").select("invite_code, invite_expires_at").maybeSingle();
  return <InviteCopyRow code={hh?.invite_code ?? null} expiresAt={hh?.invite_expires_at ?? null} />;
}

// 줄 왼쪽 아이콘 자리 : 40px gray-100 동그라미
function IconDot({ children }: { children: ReactNode }) {
  return <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-900" aria-hidden>{children}</span>;
}

// S22 : 스크랩한 레시피 (최근 것이 위). 스크랩은 개인 것이라 내 것만 읽힘 (A8)
async function Scraps() {
  const supabase = await createClient();
  const { data } = await supabase.from("scraps").select("recipe_id, recipes(name, image_url)").order("created_at", { ascending: false });
  const list = ((data ?? []) as unknown as { recipe_id: number; recipes: { name: string; image_url: string | null } | null }[]).filter((s) => s.recipes);
  return (
    <Section title="스크랩한 레시피" right={list.length ? `${list.length}개` : undefined}>
      {list.length === 0 ? (
        // 빈 안내 : 두 줄로 끊고 위아래 여백 키움 (12-17 작성자). 12-19 작성자 : 가운데 정렬, 위아래 20 → 32
        <p className="px-5 py-8 text-center text-xs leading-[1.6] text-gray-600">
          레시피 화면이나 랜덤 메뉴에서
          <br />
          <Star size="1em" aria-label="별" className="inline-block align-[-0.15em]" />를 누르면 여기에 쌓여요
        </p>
      ) : (
        list.map((s) => <Row key={s.recipe_id} href={`/recipes/${s.recipe_id}`} lead={<Thumb src={s.recipes?.image_url} name="" size="h-10 w-10" />} title={s.recipes?.name ?? ""} />)
      )}
    </Section>
  );
}
