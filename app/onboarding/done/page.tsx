// 입맛 4단계를 마친 뒤 "상대도 초대할까요?" (예전 AvoidPicker 끝 화면을 떼어 냄, 2026-12-16)
// 상대가 이미 들어와 있거나 프로필에서 왔으면 여기 오지 않음 (app/onboarding/steps.ts finishUrl)
// 12-17 : 일러스트 자리 뺌. 입맛 화면과 같은 틀(다 찬 진행 막대 → 왼쪽 정렬 제목 20px·설명 13px)에
// 같이 쓰면 좋은 점 3줄(흰 동그라미 아이콘 + 15px), 아래에 초대하기 + "나중에 할게요" 글자 링크
import Link from "next/link";
import { ClipboardList, UserRound, UsersRound } from "lucide-react";
import { LinkBtn, Progress, Screen } from "@/components/ui";
import { STEP_TOTAL } from "../steps";

const POINTS = [
  { icon: UsersRound, text: "두 사람 입맛을 함께 걸러요" },
  { icon: ClipboardList, text: "같은 기록을 같이 봐요" },
  { icon: UserRound, text: "혼자서도 다 쓸 수 있어요" },
];

export default function Page() {
  return (
    <Screen>
      <div className="h-[62px] shrink-0" />
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-1">
        <Progress step={STEP_TOTAL} total={STEP_TOTAL} />
        <div className="px-2 pt-3">
          <h2 className="text-[20px] font-bold leading-[1.35] tracking-[-0.02em]">상대도 초대할까요?</h2>
          <p className="mt-1 text-xs text-gray-600">입맛은 다 골랐어요. 같이 쓰면 이런 게 좋아요</p>
        </div>
        <ul className="space-y-3 px-2 pt-4">
          {POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white">
                <Icon size={20} strokeWidth={2} aria-hidden />
              </span>
              <span className="text-[15px] font-semibold">{text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-3 p-4 pt-2">
        <LinkBtn href="/invite">초대하기</LinkBtn>
        <Link href="/home" className="block w-full text-center text-xs text-gray-600 underline">
          나중에 할게요
        </Link>
      </div>
    </Screen>
  );
}
