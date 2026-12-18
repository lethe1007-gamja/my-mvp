// S1 : 로그인 화면 (와이어프레임 login)
import { Suspense } from "react";
import Link from "next/link";
import { Screen } from "@/components/ui";
import LoginDishes from "@/components/LoginDishes";
import { Wordmark } from "@/components/Logo";
import LoginButton from "./LoginButton";
import GuestButton from "./GuestButton";

export default function LoginPage() {
  return (
    <Screen>
      <div className="flex flex-1 flex-col p-6">
        {/* 위쪽 묶음(타이틀·그림·문구 두 줄)은 화면 위 끝과 버튼 사이 남는 공간의 세로 가운데 (12-18) */}
        <div className="flex flex-1 items-center justify-center">
          <div className="space-y-3 text-center">
            {/* 12-18 글자 로고(밥해먹자 + BABMADE)가 타이틀, 그 아래 로고 심볼 대신 음식 그림 5장 반복 (작성자 요청) */}
            <h1>
              <Wordmark size={32} center />
            </h1>
            {/* 그림 안 위쪽 여백이 커서 글자 로고 쪽으로 24px 당김 (12-18) */}
            <div className="-mt-6 pb-4">
              <LoginDishes />
            </div>
            <p className="text-lg font-semibold">
              오늘 저녁은 간단하게,
              <br />
              주말엔 넉넉하게
            </p>
            <p className="text-sm text-gray-600">
              두 사람 입맛에 맞춘 저녁 메뉴
            </p>
          </div>
        </div>
        <div className="space-y-2">
          <Suspense>
            <LoginButton />
          </Suspense>
          <GuestButton />
          <p className="text-center text-xs text-gray-500">
            비회원도 추천·레시피·랜덤 메뉴를 모두 볼 수 있어요
          </p>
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
