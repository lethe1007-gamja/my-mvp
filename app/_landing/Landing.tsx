// 랜딩 본문 (12-19) : 사진 첫 화면 → 대상·한 문장 → 핵심 기능 4개 → 맨 아래 [시작하기]
// 기능 순서 : 입맛 → 오늘 저녁 후보 → 주말 밀프렙 → 평일 꺼내 먹기 (12-19 작성자 : 처음 한 번과 주말 사이에 오늘 저녁 추가). 라벨은 언제 쓰는지 (12-19 대상을 1인 가구까지 넓혀서 둘을 전제한 역할 이름은 뺌)
// 토큰·부품은 docs/design.md : 바탕 gray-100, 글자 #161616, 보조 글 gray-600, 라벨은 흰 알약, 주색은 [시작하기] 버튼과 목업 안 버튼·선택에만
// PC(md 이상)는 기능마다 글 왼쪽 · 목업 오른쪽, 휴대폰은 위아래
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark, Wordmark } from "@/components/Logo";
import MenuMarquee from "./MenuMarquee";
import { TasteMock, TodayMock, TodayPickMock, WeekendMock } from "./Mockups";

// 랜딩 [시작하기] : 글자 길이에 맞춘 주황 캡슐 (12-19 작성자, 맨 위·맨 아래 같이)
const START_PILL = "inline-flex h-12 items-center rounded-full bg-brand bg-cta px-7 text-[16px] font-bold text-white transition-transform active:scale-[0.97]";
// 첫 화면 사진 위 [시작하기] : 투명 바탕 + 흰 라인 (12-21 작성자). 크기는 START_PILL과 같음
const HERO_START = "inline-flex h-12 items-center rounded-full border border-white bg-transparent px-7 text-[16px] font-bold text-white transition-[transform,background-color] hover:bg-white/10 active:scale-[0.97]";

const FEATURES: { who: string; title: string; desc: [string, string]; mock: ReactNode }[] = [
  {
    who: "처음 한 번",
    title: "소중한 당신과 짝꿍의 입맛은\n지켜드릴게요",
    desc: ["못 먹는 재료를 골라 두면 그 재료가 든 메뉴는 늘 빠져요.", "같이 사는 짝꿍이 있으면 초대 메시지를 보내 두 사람 입맛을 함께 맞춰요."],
    mock: <TasteMock />,
  },
  {
    who: "퇴근길",
    title: "오늘 저녁은\n간편한 메뉴로 바로 정해요", // \n = 줄바꿈 (12-19 작성자). 12-24 작성자 : "30분" 뺌
    desc: ["퇴근하고도 부담 없이 해 먹을 수 있는 메뉴를 보여 줘요.", "고른 후보는 카카오톡·메신저로 짝꿍에게 바로 물어봐요."],
    mock: <TodayPickMock />,
  },
  {
    who: "주말",
    title: "주말 메뉴를 정하면\n장보기 목록이 바로 나와요",
    desc: ["1시간 남짓이면 만들고, 나눠 얼려 두면 평일 저녁이 해결돼요.", "메뉴를 정하면 살 재료가 장보기 목록에 모이고, 산 건 체크해요."],
    mock: <WeekendMock />,
  },
  {
    who: "평일 저녁",
    title: "밀프렙을 주말에 만들어 두었다면\n평일엔 꺼내 먹어요",
    desc: ["주말에 넉넉히 만든 메뉴를 꺼내 먹으면 남은 번 수가 줄어요.", "보관 중인 메뉴가 몇 번 남았는지 한눈에 보여요."],
    mock: <TodayMock />,
  },
];

export default function Landing() {
  return (
    <main data-no-frame className="w-full bg-gray-100 text-gray-900">
      {/* 첫 화면 : 화면을 꽉 채운 음식 사진 위에 핵심 문장과 [시작하기]만 (12-19 작성자, 레퍼런스 "사진 위 큰 글자")
          사진은 public/landing/hero.webp (12-19 작성자가 준 두 사람 식탁 사진 원본). 글자가 잘 읽히게 아래쪽을 어둡게 덮음 */}
      <section className="relative h-[45svh] min-h-[380px] overflow-hidden bg-gray-900 text-white"> {/* 높이 : 화면의 절반 (12-19 작성자, 86% → 50% → 45%) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/landing/hero.webp" alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[50%_45%]" /> {/* 식탁과 두 사람 손이 가운데 오게 */}
        {/* 덮개 : 휴대폰은 사진 위 글자가 차지하는 자리가 넓어서 더 진하게 (12-19 작성자), PC는 그대로 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/30 md:from-black/75 md:via-black/35 md:to-black/20" />
        <div className="relative mx-auto flex h-full max-w-[1040px] flex-col px-6 pb-10 pt-7 md:pb-14 md:pt-10">
          {/* 로고 : PC는 맨 위, 휴대폰은 문장 위 68px (12-21 작성자가 표시한 자리)에 두고 PC보다 약 5% 작게 (12-21 작성자 : 10% 줄였다가 5% 다시 키움, 26 → 23.4 → 24.6) */}
          <h1 className="hidden md:block">
            <Wordmark size={26} ink="#FFFFFF" />
          </h1>
          <div className="mt-auto">
            <h1 className="mb-[68px] md:hidden">
              <Wordmark size={24.6} ink="#FFFFFF" />
            </h1>
            <p className="break-keep text-[30px] font-bold leading-[1.25] tracking-[-0.03em] [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] md:text-[48px]">
              퇴근길 &ldquo;오늘 뭐 먹지?&rdquo;
              <br />
              복잡한 고민은
              <br />
              밥해먹자가 대신해요
            </p>
            {/* 사진 위 [시작하기] : 투명 바탕 + 흰 라인 캡슐 (HERO_START) */}
            <Link
              href="/login"
              data-ga="start_click"
              data-ga-place="hero"
              className={"mt-6 " + HERO_START}
            >
              시작하기
            </Link>
          </div>
        </div>
      </section>

      {/* 사진 아래 : 누구를 위한 건지 + 한 문장 */}
      <section className="mx-auto flex max-w-[1040px] flex-col items-center px-6 pb-20 pt-16 text-center md:pb-28 md:pt-24">
        {/* 앱 아이콘 (12-19 작성자 요청) */}
        <div className="mb-4 overflow-hidden rounded-[22px] shadow-[0_8px_24px_rgba(235,67,54,0.25)]" aria-hidden="true">
          <LogoMark size={80} />
        </div>
        {/* 앱 아이콘 아래 글자 로고 (12-19 작성자 요청) */}
        <div className="mb-6" aria-hidden="true">
          <Wordmark size={28} center />
        </div>
        <p className="text-[15px] font-semibold text-gray-600">맞벌이 부부와 혼자 사는 사람을 위한 저녁 메뉴 추천</p>
        <p className="mt-3 break-keep text-[20px] font-bold leading-[1.45] tracking-[-0.02em] md:text-[26px]">입맛, 못 먹는 재료, 걸리는 시간까지 따져서
          <br />
          오늘 저녁 메뉴를 골라 드려요</p>
      </section>

      {/* 핵심 기능 4개 */}
      <div className="mx-auto max-w-[1040px] space-y-16 px-6 md:space-y-24">
        {FEATURES.map((f) => (
          <section key={f.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
            <div>
              <span className="inline-flex rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-gray-600">{f.who}</span>
              <h2 className="mt-4 whitespace-pre-line break-keep text-[24px] font-bold leading-[1.3] tracking-[-0.02em] md:text-[30px]">{f.title}</h2>
              <p className="mt-3 break-keep text-[15px] leading-[1.6] text-gray-600 md:text-[17px]">
                <span className="block">{f.desc[0]}</span>
                <span className="block">{f.desc[1]}</span>
              </p>
            </div>
            {/* 목업 : 흰 판 아래쪽에 붙여서, 잘린 아래 1/3이 판 끝에서 끊기게 */}
            <div className="flex justify-center overflow-hidden rounded-card bg-white px-6 pt-10">{f.mock}</div>
          </section>
        ))}
      </div>

      {/* 맨 아래 : 화면 폭 꽉 찬 흰 바탕 (12-21 작성자) */}
      <div className="mt-16 bg-white">
      <section className="mx-auto flex max-w-[1040px] flex-col items-center px-6 pt-20 text-center md:pt-24">
        <h2 className="break-keep text-[24px] font-bold leading-[1.3] tracking-[-0.02em] md:text-[30px]">오늘 뭐 먹을지,{" "}<br className="md:hidden" />이제 고민 덜고 정해요</h2>{/* 휴대폰은 쉼표 뒤 줄바꿈 (12-21 작성자) */}
        {/* 서브 문구 (12-19 작성자 요청 "고민하던 저녁 메뉴를 대신 추천" 느낌) */}
        <p className="mt-3 break-keep text-[15px] leading-[1.6] text-gray-600 md:text-[17px]">매일 하던 저녁 메뉴 고민은 밥해먹자에게 맡기고,{" "}<br className="md:hidden" />맛있게 해 먹기만 하세요</p>
      </section>
      {/* 좋아하는 메뉴 사진 띠 : 한 칸씩 왼쪽 → 오른쪽 (12-21 작성자, MenuMarquee.tsx) */}
      <div className="mt-10 md:mt-12">
        <MenuMarquee />
      </div>
      <div className="flex justify-center px-6 pb-24 pt-10 md:pb-32 md:pt-12">
        <Link href="/login" data-ga="start_click" data-ga-place="bottom" className={START_PILL}>
          시작하기
        </Link>
      </div>
      </div>
    </main>
  );
}
