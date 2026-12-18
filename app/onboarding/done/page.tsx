// 내 입맛 2단계를 마친 뒤 갈림길 "짝꿍 입맛은 어떻게 할까요?" (2026-12-18 작성자 결정, 예전 "상대도 초대할까요?")
// [초대하기] 짝꿍이 들어와서 직접 고름 / [내가 대신 고를게요] 짝꿍 칸 2단계 / "나중에 할게요" 홈
// 짝꿍이 이미 들어와 있거나 프로필에서 왔으면 여기 오지 않음 (app/onboarding/steps.ts finishUrl)
// 12-17 : 일러스트 자리 뺌. 입맛 화면과 같은 틀(왼쪽 정렬 제목 20px·설명 13px, 12-18 진행 막대 뺌)에
// 같이 쓰면 좋은 점 3줄(흰 동그라미 아이콘 + 15px), 아래에 버튼 두 개 + "나중에 할게요" 글자 링크
// 설명 "짝꿍은 저녁을 같이 먹는 한 사람이에요" : "짝꿍"이 처음 나오는 두 곳(여기·초대 화면)에만 (12-18 A안)
import Link from "next/link";
import { ClipboardList, UserRound, UsersRound } from "lucide-react";
import { LinkBtn, Screen } from "@/components/ui";
import { stepUrl } from "../steps";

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
        <div className="px-2 pt-3">
          <h2 className="text-[20px] font-bold leading-[1.35] tracking-[-0.02em]">짝꿍 입맛은 어떻게 할까요?</h2>
          <p className="mt-1 text-xs text-gray-600">짝꿍은 저녁을 같이 먹는 한 사람이에요</p>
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
        <LinkBtn href={stepUrl("likes", "you", { joined: false, fromProfile: false })} ghost>
          내가 대신 고를게요
        </LinkBtn>
        <Link href="/home" className="block w-full text-center text-xs text-gray-600 underline">
          나중에 할게요
        </Link>
      </div>
    </Screen>
  );
}
