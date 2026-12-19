// 내 입맛 2단계를 마친 뒤 갈림길 "짝꿍 입맛은 어떻게 할까요?" (2026-12-18 작성자 결정, 예전 "상대도 초대할까요?")
// [초대하기] 짝꿍이 들어와서 직접 고름 / [내가 대신 고를게요] 짝꿍 칸 2단계 / "나중에 할게요" 홈
// 짝꿍이 이미 들어와 있거나 프로필에서 왔으면 여기 오지 않음 (app/onboarding/steps.ts finishUrl)
// 12-17 : 일러스트 자리 뺌. 입맛 화면과 같은 틀(왼쪽 정렬 제목 20px·설명 13px, 12-18 진행 막대 뺌)에
// 같이 쓰면 좋은 점 3줄(흰 동그라미 아이콘 + 15px), 아래에 버튼 두 개 + "나중에 할게요" 글자 링크
// 설명 "짝꿍은 저녁을 같이 먹는 한 사람이에요" : "짝꿍"이 처음 나오는 두 곳(여기·초대 화면)에만 (12-18 A안)
// 12-19 작성자 요청 : 참고 이미지(Joi 구독 화면)처럼 좋은 점 3줄을 낱말 사이에 아이콘이 낀 큰 문장 하나로 바꿈.
// 글 묶음은 위쪽과 버튼 사이 세로 가운데 (12-19) : 머리말 15px → 큰 문장 26px Bold 줄간격 1.6 (12-19 작성자 : 28 → 26, 1.4 → 1.6)(아이콘은 글자 높이, 굵기 2.5) → 설명 13px → 버튼
import Link from "next/link";
import { ClipboardList, CookingPot, ShoppingBasket, UsersRound, type LucideIcon } from "lucide-react";
import { LinkBtn, Screen } from "@/components/ui";
import { stepUrl } from "../steps";

// 문장 사이에 끼는 아이콘 : 글자와 같은 높이·굵기로 보이게
function Inline({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <Icon
      aria-hidden
      strokeWidth={2.5}
      className="mx-[0.12em] inline-block h-[0.95em] w-[0.95em] -translate-y-[0.08em] align-middle"
    />
  );
}

// 한 줄에 한 장면씩 4줄 (12-19 작성자 요청) : 입맛 → 오늘 저녁 → 장보기 → 기록
const LINES = [
  <>짝꿍과 <Inline icon={UsersRound} /> 입맛을 맞추고,</>,
  <><Inline icon={CookingPot} /> 오늘 저녁을 같이 정하고,</>,
  <>장보기 <Inline icon={ShoppingBasket} /> 목록을 나눠 보고,</>,
  <>먹은 <Inline icon={ClipboardList} /> 기록도 함께 봐요.</>,
];

export default function Page() {
  return (
    <Screen>
      <div className="h-[62px] shrink-0" />
      <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-6 py-6">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em]">짝꿍 입맛은 어떻게 할까요?</h2>
        <p className="mt-3 text-[min(26px,7vw)] font-bold leading-[1.6] tracking-[-0.03em] break-keep">
          {LINES.map((line, i) => (
            <span key={i} className="block whitespace-nowrap">
              {line}
            </span>
          ))}
        </p>
        <p className="mt-4 text-[13px] leading-[1.5] text-gray-600">
          짝꿍은 저녁을 같이 먹는 한 사람이에요
          <br />
          혼자서도 다 쓸 수 있어요
        </p>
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
