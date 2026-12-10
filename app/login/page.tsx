// S1 : 로그인 화면 (기능 확인용 아주 간단한 UI)
import { Suspense } from "react";
import LoginButton from "./LoginButton";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-xl font-semibold">오늘 저녁 + 주말 밀프렙</h1>
      <Suspense>
        <LoginButton />
      </Suspense>
      <p className="text-xs text-neutral-500">시작하면 이용약관과 개인정보 처리방침에 동의한 것으로 봐요</p>
    </main>
  );
}
