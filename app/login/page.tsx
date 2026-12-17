// S1 : 로그인 화면 (와이어프레임 login)
import { Suspense } from "react";
import Link from "next/link";
import { Screen } from "@/components/ui";
import { LogoStack, MARK_ORANGE } from "@/components/Logo";
import LoginButton from "./LoginButton";
import GuestButton from "./GuestButton";

export default function LoginPage() {
  return (
    <Screen>
      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="mt-16 space-y-3 text-center">
          {/* 로고 세로형 : 심볼 72px 위 + 글자 로고 32px 아래 (mood.md 7-4). 심볼만 번트 오렌지 (12-16) */}
          <h1 className="pb-6">
            <LogoStack size={32} mark={MARK_ORANGE} />
          </h1>
          <p className="text-lg font-semibold">
            오늘 저녁은 간단하게,
            <br />
            주말엔 넉넉하게
          </p>
          <p className="text-sm text-gray-600">두 사람 입맛에 맞춘 저녁 메뉴</p>
        </div>
        <div className="space-y-2">
          <Suspense>
            <LoginButton />
          </Suspense>
          <GuestButton />
          <p className="text-center text-xs text-gray-500">비회원도 추천·레시피·랜덤 메뉴를 모두 볼 수 있어요</p>
          <p className="text-center text-[11px] leading-[1.45] text-gray-500">
            시작하면 이용약관과{" "}
            <Link href="/privacy" className="underline">
              개인정보 처리방침
            </Link>
            에 동의한 것으로 봐요
          </p>
        </div>
      </div>
    </Screen>
  );
}
