// S1 : 로그인 화면 (와이어프레임 login)
import { Suspense } from "react";
import Link from "next/link";
import { Screen } from "@/components/ui";
import LoginButton from "./LoginButton";
import GuestButton from "./GuestButton";

export default function LoginPage() {
  return (
    <Screen>
      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="mt-16 space-y-3 text-center">
          {/* 서비스 이름 (로고 이미지는 아직 없어서 글자로 표시) */}
          <div className="pb-4">
            <h1 className="text-[32px] font-bold tracking-[-0.02em]">밥해먹자</h1>
            <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400">BABMADE</p>
          </div>
          <p className="text-lg font-semibold">
            오늘 저녁은 간단하게,
            <br />
            주말엔 넉넉하게
          </p>
          <p className="text-sm text-neutral-500">두 사람 입맛에 맞춘 저녁 메뉴</p>
        </div>
        <div className="space-y-2">
          <Suspense>
            <LoginButton />
          </Suspense>
          <GuestButton />
          <p className="text-center text-[11px] text-neutral-400">비회원도 추천·레시피·랜덤 메뉴를 모두 볼 수 있어요</p>
          <p className="text-center text-[11px] text-neutral-400">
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
