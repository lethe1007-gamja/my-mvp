// 입맛 4단계를 마친 뒤 "상대도 초대할까요?" (예전 AvoidPicker 끝 화면을 떼어 냄, 2026-12-16)
// 상대가 이미 들어와 있거나 프로필에서 왔으면 여기 오지 않음 (app/onboarding/steps.ts finishUrl)
import { Box, LinkBtn, Screen } from "@/components/ui";

export default function Page() {
  return (
    <Screen>
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 text-center">
        <Box label="두 사람 일러스트" h="h-28" />
        <p className="font-semibold">상대도 초대할까요?</p>
        <p className="text-xs text-gray-600">
          같이 쓰면 두 사람 입맛을 함께 거르고, 같은 기록을 봐요.
          <br />
          혼자서도 다 쓸 수 있어요
        </p>
        <LinkBtn href="/invite">초대하기</LinkBtn>
        <LinkBtn href="/home" ghost>
          나중에
        </LinkBtn>
      </div>
    </Screen>
  );
}
