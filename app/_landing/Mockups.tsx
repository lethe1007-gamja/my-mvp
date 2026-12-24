// 랜딩 목업 화면 3개 (12-19) : 실제 화면(온보딩 좋아하는 메뉴 · 주말 밀프렙 · 오늘 저녁)과 같은 토큰·모양·사진으로 다시 그림
// 목업은 그림이라 버튼·링크 대신 span만 씀 (누를 수 없음, 화면 읽기에서 빠짐)
// 움직임 구간은 landing.css 키프레임 이름(lp-w-18-92 = 한 바퀴 5초 중 18%~92%에 보임)
import { Check, ChevronLeft, ChevronRight, ShoppingBasket, X } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import type { ReactNode } from "react";
import Phone, { Swap, Tap } from "./Phone";

const sm = (name: string) => `/thumbs/sm/${name}.webp`;
// eslint-disable-next-line @next/next/no-img-element
const Img = ({ src, className = "" }: { src: string; className?: string }) => <img src={src} alt="" loading="lazy" decoding="async" className={"h-full w-full object-cover " + className} />;
const anim = (name: string, rm: "show" | "hide") => ({ "data-rm": rm, className: "lp-anim", style: { animationName: name } });

// 버튼 모양 (components/ui.tsx btnClass와 같은 값, 목업이라 span)
const PRIMARY = "flex items-center justify-center bg-brand bg-cta font-bold text-white";
const TERTIARY_LINE = "flex items-center justify-center border border-gray-300 bg-white font-semibold text-gray-900";

function Toast({ text, undo, name, still = "show" }: { text: string; undo?: boolean; name: string; still?: "show" | "hide" }) {
  // still : 움직임 줄이기일 때 한 장 화면에 보일지
  return (
    <div {...anim(name, still)} className="lp-anim absolute inset-x-0 bottom-6 z-30 flex justify-center">
      <span className="flex items-center gap-3 whitespace-nowrap rounded-cta bg-primary/80 px-4 py-3 text-[13px] text-white shadow-float">
        {text}
        {undo && <span className="font-semibold underline">되돌리기</span>}
      </span>
    </div>
  );
}

// 홈 탭 머리 (오늘 저녁 | 주말 밀프렙)
function Tabs({ on }: { on: "today" | "weekend" }) {
  const t = (label: string, me: boolean) => <span className={me ? "text-gray-900" : "text-gray-300"}>{label}</span>;
  return (
    <div className="flex gap-4 px-6 pb-4 pt-3 text-[24px] font-bold tracking-[-0.02em]">
      {t("오늘 저녁", on === "today")}
      {t("주말 밀프렙", on === "weekend")}
    </div>
  );
}

// ⓪ 처음 한 번 (한 바퀴 6초) : ① 좋아하는 메뉴 사진 2개 고르기 → ② 못 먹는 것·알레르기에서 "새우" 고르기 → ③ 짝꿍 초대 [카카오톡으로 보내기] → 메신저에 초대 메시지
// 실제 화면 : /onboarding/likes · /onboarding/avoid · /invite. 장면 사이 [다음]·갈림길(/onboarding/done)과 초대 화면 안내 한 줄은 2/3 안에 들도록 생략
// 움직임 줄이기 : 마지막 장면(초대 화면)만 한 장
const KINDS = [
  { id: 1, name: "김치찌개", on: true },
  { id: 2, name: "된장찌개", tap: 0.5, show: "lp-on-10", hide: "lp-off-10" },
  { id: 3, name: "카레", on: true },
  { id: 4, name: "제육볶음" },
  { id: 5, name: "비빔밥", tap: 1.2, show: "lp-on-22", hide: "lp-off-22" },
  { id: 6, name: "쌀국수" },
  { id: 7, name: "닭볶음탕" },
  { id: 8, name: "불고기" },
  { id: 9, name: "떡볶이" },
];
const ALLERGENS = ["달걀", "우유", "메밀", "땅콩", "대두", "밀", "고등어", "게", "새우", "돼지고기", "복숭아", "토마토", "호두", "닭고기", "쇠고기", "오징어", "조개류 (굴·전복·홍합)", "잣"];
const chipCls = "rounded-full px-3 py-1.5 text-sm font-semibold ";

export function TasteMock() {
  const scene = (name: string, rm: "show" | "off", child: ReactNode) => (
    <div data-rm={rm} className="lp-anim absolute inset-x-0 top-[54px] bottom-0 bg-gray-100" style={{ animationName: name }}>
      {child}
    </div>
  );
  return (
    <Phone duration={6}>
      {/* ① 좋아하는 메뉴 */}
      {scene(
        "lp-s1",
        "off",
        <>
          <div className="space-y-4 px-4 pt-1">
            <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200">
              <div className="h-full w-1/2 rounded-full bg-warm" />
            </div>
            <div className="px-2 pt-3">
              <p className="text-[20px] font-bold leading-[1.35] tracking-[-0.02em]">나는 어떤 메뉴를 자주 먹나요?</p>
              <p className="mt-1 text-xs text-gray-600">
                5개 안팎으로 골라 주세요 ·{" "}
                <span className="inline-grid font-semibold text-gray-900">
                  <span {...anim("lp-off-10", "hide")} className="lp-anim [grid-area:1/1]">2개</span>
                  <span {...anim("lp-on-10-22", "hide")} className="lp-anim [grid-area:1/1]">3개</span>
                  <span {...anim("lp-on-22", "show")} className="lp-anim [grid-area:1/1]">4개</span>
                </span>{" "}
                골랐어요
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-x-2 gap-y-4 px-6">
            {KINDS.map((k) => (
              <div key={k.id}>
                <div className={"relative aspect-square overflow-hidden rounded-xl bg-white " + (k.on ? "ring-2 ring-gray-900" : "")}>
                  <Img src={sm(`kind-${k.id}`)} className="absolute inset-0" />
                  {k.on && <SelMark />}
                  {k.show && (
                    <span {...anim(k.show, "show")} className="lp-anim absolute inset-0 rounded-xl ring-2 ring-inset ring-gray-900">
                      <SelMark />
                    </span>
                  )}
                  {k.tap !== undefined && <Tap delay={k.tap} />}
                </div>
                <p className={"mt-1.5 text-xs " + (k.on ? "font-semibold text-gray-900" : "text-gray-600")}>
                  {k.show && k.hide ? <Swap before={k.name} after={<b className="font-semibold text-gray-900">{k.name}</b>} hide={k.hide} show={k.show} /> : k.name}
                </p>
              </div>
            ))}
          </div>
        </>,
      )}

      {/* ② 못 먹는 것 · 알레르기 */}
      {scene(
        "lp-s2",
        "off",
        <div className="space-y-6 px-4 pt-1">
          <div className="space-y-4">
            <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200">
              <div className="h-full w-full rounded-full bg-warm" />
            </div>
            <div className="px-2 pt-3">
              <p className="text-[20px] font-bold leading-[1.35] tracking-[-0.02em]">나는 무엇을 못 먹나요?</p>
              <p className="mt-1 text-xs text-gray-600">없으면 고르지 않고 넘어가도 돼요</p>
            </div>
          </div>
          <section className="px-2">
            <div className="flex items-baseline justify-between">
              <span className="text-[15px] font-semibold">알레르기</span>
              <span {...anim("lp-on-45", "show")} className="lp-anim text-xs font-semibold text-gray-900">1개</span>
            </div>
            <p className="mt-1 text-xs text-gray-600">고르면 그 재료가 든 메뉴는 절대 추천하지 않아요 · 식약처 표시 대상 기준</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ALLERGENS.map((a) =>
                a === "새우" ? (
                  <span key={a} className="relative inline-grid">
                    <span className={chipCls + "bg-white text-gray-900 [grid-area:1/1]"}>{a}</span>
                    <span {...anim("lp-on-45", "show")} className={"lp-anim " + chipCls + "bg-primary text-white [grid-area:1/1]"}>{a}</span>
                    <Tap delay={2.55} />
                  </span>
                ) : (
                  <span key={a} className={chipCls + "bg-white text-gray-900"}>{a}</span>
                ),
              )}
            </div>
          </section>
          <p className="px-2 text-xs text-gray-500">확인용 안내이며 최종 확인은 직접 해 주세요</p>
        </div>,
      )}

      {/* ③ 짝꿍 초대 */}
      {scene(
        "lp-s3",
        "show",
        <>
          <div className="flex h-14 items-center px-4">
            <ChevronLeft size={24} />
            <span className="flex-1 pr-6 text-center text-[17px] font-semibold">짝꿍 초대</span>
          </div>
          <div className="space-y-3 px-4 pt-2">
            <div>
              <p className="text-[20px] font-bold leading-[1.35] tracking-[-0.02em]">짝꿍을 초대해요</p>
              <p className="mt-1 text-xs text-gray-600">짝꿍은 저녁을 같이 먹는 한 사람이에요</p>
            </div>
            <div className="rounded-card bg-white px-5 py-4">
              <p className="text-xs text-gray-500">초대 링크</p>
              <p className="truncate text-sm">my-mvp.vercel.app/join/482913</p> {/* 주소·코드·날짜는 보기용 (가정) */}
            </div>
            <div className="rounded-card bg-white px-5 py-4">
              <p className="text-xs text-gray-500">초대 코드</p>
              <p className="text-2xl font-semibold tracking-[0.3em]">482913</p>
              <p className="mt-1 text-xs text-gray-600">12월 26일(토)까지 쓸 수 있어요</p>
            </div>
            <span className={PRIMARY + " h-[50px] rounded-cta text-[15px]"}>링크 복사</span>
            <span className="relative flex h-[50px] items-center justify-center rounded-cta border border-gray-300 bg-white text-[15px] font-semibold">
              카카오톡으로 보내기
              <Tap delay={4.6} />
            </span>
          </div>
        </>,
      )}

      <Messenger name="lp-s4" bubble="lp-s4" text="밥해먹자에서 우리 집에 같이 들어와요 · 초대 코드 482913">
        <span className="flex items-center gap-3 px-4 py-3">
          <LogoMark size={40} />
          <span>
            <span className="block text-[14px] font-semibold">밥해먹자 · 우리 집 초대</span>
            <span className="mt-0.5 block text-[12px] text-gray-500">눌러서 같이 들어와요</span>
          </span>
        </span>
      </Messenger>
    </Phone>
  );
}
function SelMark() {
  return (
    <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
      <Check size={14} />
    </span>
  );
}

// ② 주말 밀프렙 (한 바퀴 6초) : 후보 카드 고르기 → [바로 정하기] → 정한 메뉴 검은 카드 + "이번 주말 메뉴를 정했어요" → [장보기] → 장보기 시트에서 재료 하나 체크
// 실제 화면 : 홈 주말 탭(CandidateList) · 장보기 시트(components/ShoppingSheet). 재료는 간장찜닭 실제 재료 17개 중 앞 6줄 (양은 fmtAmount 표기). 메뉴는 12-25 지금 공개 중인 것으로 바꿈
// 움직임 줄이기 : 장보기 시트가 열린 한 장
const WEEKEND = [
  { img: "prep-soy-chicken", name: "간장찜닭", meta: "45분 · 3번 분량" },
  { img: "prep-meat-sauce", name: "미트소스 스파게티", meta: "50분 · 3번 분량" },
  { img: "recipe-641", name: "돼지갈비찜", meta: "75분 · 3번 분량" },
  { img: "prep-butter-chicken", name: "버터치킨커리", meta: "50분 · 3번 분량" },
];
const SHOP = [
  { name: "닭다리살", amount: "900g" },
  { name: "감자", sub: "중간 크기", amount: "2개" },
  { name: "당근", amount: "1개" },
  { name: "양파", amount: "1개" },
  { name: "표고버섯", amount: "4개" },
  { name: "대파", amount: "1대" },
];
const VISIBLE_H = 541; // 812의 2/3 : 이 아래는 잘려서 안 보임. 떠 있는 것은 이 선 위에 둠

export function WeekendMock() {
  const ring = (k: string) => <span {...anim(k, "hide")} className="lp-anim pointer-events-none absolute inset-0 rounded-card ring-2 ring-inset ring-primary" />;
  return (
    <Phone duration={6}>
      <Tabs on="weekend" />
      <div className="relative px-4">
        {/* ① 후보 고르기 */}
        <div {...anim("lp-sa", "hide")} className="lp-anim">
          <div className="flex items-baseline justify-between px-1">
            <span className="text-[17px] font-semibold tracking-[-0.02em]">이번 주말에 넉넉히 만들 메뉴</span>
            <span className="text-[13px] text-gray-500">20개</span>
          </div>
          <p className="mt-0.5 px-1 text-[13px] text-gray-600">1시간 남짓이면 만들고, 소분해 얼려 두면 평일 저녁 해결</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {WEEKEND.map((r, i) => (
              <div key={r.img} className="relative overflow-hidden rounded-card bg-white">
                <div className="relative aspect-square bg-gray-200">
                  <Img src={sm(r.img)} />
                  <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-300">
                    <Check size={16} />
                    {i === 0 && (
                      <span {...anim("lp-k-9-36", "hide")} className="lp-anim absolute -inset-px flex items-center justify-center rounded-full bg-primary text-white">
                        <Check size={16} />
                      </span>
                    )}
                    {i === 0 && <Tap delay={0.4} />}
                  </span>
                </div>
                <div className="px-3 pb-3">
                  <p className="truncate text-sm font-semibold">{r.name}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{r.meta}</p>
                </div>
                {i === 0 && ring("lp-k-9-36")}
              </div>
            ))}
          </div>
        </div>

        {/* ② 정한 메뉴 카드 (실제 : 주말 탭 맨 위 검은 카드) */}
        <div {...anim("lp-sb", "show")} className="lp-anim absolute inset-x-4 top-0">
          <div className="rounded-card bg-primary px-5 pb-4 pt-4 text-white">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] text-white/60">이번 주말 밀프렙 · 0/1 완료</p>
                <p className="text-[17px] font-bold tracking-[-0.02em]">만들 메뉴 1개</p>
              </div>
              <span className="relative flex h-9 items-center gap-1.5 rounded-full bg-white pl-3 pr-3.5 text-[13px] font-semibold text-gray-900">
                <ShoppingBasket size={16} strokeWidth={2} />
                장보기
                <Tap delay={3.3} />
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-white py-3 pl-3 pr-2 text-gray-900">
              <span className="h-12 w-12 overflow-hidden rounded-mid bg-gray-200">
                <Img src={sm("prep-soy-chicken")} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">간장찜닭</span>
                <span className="block text-[13px] text-gray-500">45분 · 냄비 1개</span>
              </span>
              <span className="flex items-center text-[13px] text-gray-500">
                레시피
                <ChevronRight size={16} className="text-gray-400" />
              </span>
            </div>
          </div>
          <div className="mt-7 flex items-baseline justify-between px-1">
            <span className="text-[17px] font-semibold tracking-[-0.02em]">이번 주말에 넉넉히 만들 메뉴</span>
            <span className="text-[13px] text-gray-500">19개</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {WEEKEND.slice(1, 3).map((r) => (
              <div key={r.img} className="overflow-hidden rounded-card bg-white">
                <div className="aspect-square bg-gray-200">
                  <Img src={sm(r.img)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 top-0" style={{ height: VISIBLE_H }}>
        {/* [바로 정하기 | 1개 짝꿍에게 물어보기] */}
        <div {...anim("lp-up-12-36", "hide")} className="lp-anim absolute inset-x-0 bottom-4 mx-auto grid w-full max-w-[320px] grid-cols-[auto_1fr] gap-2">
          <span className="relative flex h-11 items-center justify-center rounded-full bg-primary px-7 text-[13px] font-bold text-white">
            바로 정하기
            <Tap delay={1.3} />
          </span>
          <span className={PRIMARY + " h-11 rounded-full text-[13px]"}>1개 짝꿍에게 물어보기</span>
        </div>
        <Toast name="lp-up-38-56" still="hide" text="이번 주말 메뉴를 정했어요" />

        {/* 장보기 시트 */}
        <div {...anim("lp-dim-60-95", "show")} className="lp-anim absolute inset-0 z-10 bg-black/40" />
        <div className="absolute inset-0 z-20 overflow-hidden">
          <div {...anim("lp-sheet-60-95", "show")} className="lp-anim absolute inset-x-0 bottom-0 top-16 rounded-t-card bg-white px-5 pt-2">
            <span className="mx-auto block h-[5px] w-9 rounded-full bg-gray-300" />
            <div className="mt-4 flex items-start justify-between">
              <span>
                <span className="block text-[18px] font-bold tracking-[-0.02em]">장보기</span>
                <span className="mt-1 block text-[13px] text-gray-600">주말 밀프렙 · 간장찜닭</span>
              </span>
              <X size={24} strokeWidth={1.75} />
            </div>
            <div className="mt-5 flex items-baseline justify-between">
              <span className="text-[15px] font-semibold">
                <Swap before="17개" after="16개" hide="lp-off-82" show="lp-on-82" /> 남았어요
              </span>
              <span className="text-[13px] text-gray-500">
                <Swap before="0" after="1" hide="lp-off-82" show="lp-on-82" /> / 17
              </span>
            </div>
            <div className="relative mt-2 h-1 w-full overflow-hidden rounded-full bg-gray-200">
              <div {...anim("lp-on-82", "show")} className="lp-anim h-full w-[6%] rounded-full bg-warm" />
            </div>
            <div className="mt-4 flex gap-2">
              <span className={chipCls + "bg-primary text-white"}>재료별</span>
              <span className={chipCls + "bg-gray-50 text-gray-900"}>메뉴별</span>
            </div>
            <ul className="mt-2 divide-y divide-gray-200">
              {SHOP.map((l, i) => (
                <li key={l.name} className="relative flex min-h-[52px] items-center gap-3 py-2.5">
                  <span className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-gray-300 bg-white">
                    {i === 0 && (
                      <span {...anim("lp-on-82", "show")} className="lp-anim absolute -inset-[1.5px] flex items-center justify-center rounded-full bg-gray-200 text-gray-600">
                        <Check size={14} />
                      </span>
                    )}
                    {i === 0 && <Tap delay={4.8} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    {i === 0 ? (
                      <Swap before={<span className="text-[15px] font-semibold">{l.name}</span>} after={<span className="text-[15px] text-gray-500 line-through">{l.name}</span>} hide="lp-off-82" show="lp-on-82" />
                    ) : (
                      <span className="block text-[15px] font-semibold">{l.name}</span>
                    )}
                    {l.sub && <span className="block text-[13px] text-gray-500">{l.sub}</span>}
                  </span>
                  <span className="text-[13px] text-gray-600">{l.amount}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Phone>
  );
}

// 가상 메신저 화면 (상태 표시줄까지 덮음) : 특정 메신저의 색·로고를 쓰지 않은 일반 채팅. children = 링크 미리보기 카드
function Messenger({ name, text, children, bubble = "lp-up-62-92" }: { name: string; text: string; children: ReactNode; bubble?: string }) {
  return (
    <div {...anim(name, "show")} className="lp-anim absolute inset-x-0 top-0 z-40 h-[812px] bg-gray-200">
      <div className="flex h-[54px] items-center px-8 text-[16px] font-semibold">9:41</div>
      <div className="flex items-center gap-2 px-4 pb-3 pt-1">
        <ChevronLeft size={24} />
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[13px] font-semibold text-gray-600">짝</span>
        <span className="text-[17px] font-semibold">짝꿍</span>
      </div>
      <div className="flex flex-col items-end gap-2 px-4 pt-4">
        <span className="text-[11px] text-gray-500">오후 6:12</span>
        <div {...anim(bubble, "show")} className="lp-anim flex max-w-[260px] flex-col items-end gap-2">
          <span className="break-keep rounded-[18px] rounded-tr-md bg-white px-4 py-2.5 text-[15px] leading-[1.45]">{text}</span>
          <span className="w-[240px] overflow-hidden rounded-[18px] bg-white">{children}</span>
        </div>
      </div>
    </div>
  );
}

// ① 오늘 저녁 후보 (퇴근길) : 카드 2개 고르기 → [2개 짝꿍에게 물어보기] → 시트 [카카오톡·메신저로 물어보기] → 메신저에 보낸 말풍선
// 메신저 화면은 가상 : 특정 메신저의 색·로고를 쓰지 않은 일반 채팅 화면. 보내는 글은 실제 앱 공유 문구와 같음 (CandidateList : "오늘 저녁 뭐 먹을까? … 중에 골라 줘")
const TODAY = [
  { id: 636, name: "불고기덮밥", meta: ["20분", "팬 1개"], tap: 0.3, show: "lp-w-9-92" },
  { id: 639, name: "버섯순두부찌개", meta: ["20분", "냄비 1개"], tap: 0.75, show: "lp-w-18-92" },
  { id: 229, name: "차돌박이미나리덮밥", meta: ["15분", "팬 1개"] },
];

export function TodayPickMock() {
  return (
    <Phone>
      <Tabs on="today" />
      <div className="space-y-3 px-4">
        <div className="px-1">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold">오늘은 간단하게</span>
            <span className="text-xs text-gray-500">25개</span>
          </div>
          <span className="mt-0.5 block text-xs text-gray-500">퇴근하고도 부담 없이, 간편하게 해 먹어요</span>
        </div>
        {TODAY.map((r) => (
          <div key={r.id} className="relative rounded-card bg-white px-5 py-3">
            {r.show && <span {...anim(r.show, "show")} className="lp-anim pointer-events-none absolute inset-0 rounded-card ring-2 ring-primary" />}
            <div className="flex items-center gap-3">
              <span className="h-[120px] w-[120px] shrink-0 overflow-hidden rounded-mid bg-gray-200">
                <Img src={sm(`recipe-${r.id}`)} />
              </span>
              <div className="min-w-0 flex-1 pt-3">
                <p className="text-[16px] font-semibold">{r.name}</p>
                <div className="mt-1 flex flex-wrap gap-1 text-[12px] text-gray-600">
                  {r.meta.map((t) => (
                    <span key={t} className="rounded-full bg-gray-50 px-2 py-0.5">{t}</span>
                  ))}
                </div>
              </div>
              <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-300">
                <Check size={16} />
                {r.show && (
                  <span {...anim(r.show, "show")} className="lp-anim absolute -inset-px flex items-center justify-center rounded-full bg-primary text-white">
                    <Check size={16} />
                  </span>
                )}
              </span>
            </div>
            {r.tap !== undefined && <Tap delay={r.tap} />}
          </div>
        ))}
      </div>

      <div className="absolute inset-x-0 top-0" style={{ height: VISIBLE_H }}>
        {/* [바로 정하기 | 2개 짝꿍에게 물어보기] */}
        <div {...anim("lp-up-20-40", "hide")} className="lp-anim absolute inset-x-0 bottom-4 mx-auto grid w-full max-w-[320px] grid-cols-[auto_1fr] gap-2">
          <span className="flex h-11 items-center justify-center rounded-full bg-primary px-7 text-[13px] font-bold text-white">바로 정하기</span>
          <span className={PRIMARY + " relative h-11 rounded-full text-[13px]"}>
            2개 짝꿍에게 물어보기
            <Tap delay={1.45} />
          </span>
        </div>
        {/* 물어보기 시트 */}
        <div {...anim("lp-dim-36-58", "hide")} className="lp-anim absolute inset-0 z-10 bg-black/40" />
        <div className="absolute inset-0 z-20 overflow-hidden">
          <div {...anim("lp-sheet-36-58", "hide")} className="lp-anim absolute inset-x-0 bottom-0 rounded-t-card bg-white px-5 pb-6 pt-2">
            <span className="mx-auto block h-[5px] w-9 rounded-full bg-gray-300" />
            <div className="mt-4 flex items-start justify-between">
              <span className="text-[18px] font-bold tracking-[-0.02em]">오늘 저녁 후보 2개 물어보기</span>
              <X size={24} strokeWidth={1.75} />
            </div>
            <div className="mt-4 flex gap-2">
              {["recipe-636", "recipe-639"].map((t) => (
                <span key={t} className="h-14 w-14 overflow-hidden rounded-mid bg-gray-200">
                  <Img src={sm(t)} />
                </span>
              ))}
            </div>
            <span className={PRIMARY + " relative mt-5 h-[50px] rounded-cta text-[15px]"}>
              카카오톡·메신저로 물어보기
              <Tap delay={2.3} />
            </span>
            <span className={TERTIARY_LINE + " mt-3 h-[50px] rounded-cta text-[15px]"}>링크 복사</span>
          </div>
        </div>
      </div>

      <Messenger name="lp-in-55-92" text="오늘 저녁 뭐 먹을까? 불고기덮밥, 버섯순두부찌개 중에 골라 줘">
        <span className="flex h-[110px]">
          <Img src={sm("recipe-636")} className="w-1/2" />
          <Img src={sm("recipe-639")} className="w-1/2" />
        </span>
        <span className="block px-4 py-3">
          <span className="block text-[14px] font-semibold">오늘 저녁 뭐 먹을까?</span>
          <span className="mt-0.5 block text-[12px] text-gray-500">밥해먹자 · 눌러서 골라 주세요</span>
        </span>
      </Messenger>
    </Phone>
  );
}

// ① 오늘 저녁 : 보관 중인 주말 메뉴 [꺼내 먹었어요] → 오른쪽부터 칸 하나가 연회색(먹은 칸), 남은 번 수가 줄어듦 → 토스트
export function TodayMock() {
  const seg = (gray: boolean, anim2?: boolean) => (
    <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-primary">
      {gray && <span className="absolute inset-0 bg-gray-200" />}
      {anim2 && <span {...anim("lp-w-20-92", "show")} className="lp-anim absolute inset-0 bg-gray-200" />}
    </span>
  );
  return (
    <Phone>
      <Tabs on="today" />
      <div className="px-4">
        <div className="rounded-card bg-white px-5 pb-1 pt-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-bold tracking-[-0.02em]">
              보관 중인 주말 메뉴{" "}
              <span className="ml-1 font-semibold text-gray-500">
                남은 <Swap before="5" after="4" hide="lp-x-20-92" show="lp-w-20-92" />번
              </span>
            </span>
            <span className="text-[13px] font-semibold text-gray-600">편집</span>
          </div>
          <div className="mt-1 divide-y divide-gray-100">
            <div className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center text-[15px] font-semibold">
                  간장찜닭
                  <ChevronRight size={16} className="text-gray-400" />
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <span className="flex w-24 gap-0.5">
                    {seg(false)}
                    {seg(false)}
                    {seg(false, true)}
                  </span>
                  <span className="text-[12px] text-gray-500">
                    <b className="font-semibold text-gray-900">
                      남은 <Swap before="3" after="2" hide="lp-x-20-92" show="lp-w-20-92" />
                    </b>
                    /3번
                  </span>
                </div>
              </div>
              <span className="relative flex h-8 items-center rounded-full bg-primary px-3 text-[13px] font-semibold text-white">
                꺼내 먹었어요
                <Tap delay={0.7} />
              </span>
            </div>
            <div className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center text-[15px] font-semibold">
                  미트소스 스파게티
                  <ChevronRight size={16} className="text-gray-400" />
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <span className="flex w-24 gap-0.5">
                    {seg(false)}
                    {seg(false)}
                    {seg(true)}
                  </span>
                  <span className="text-[12px] text-gray-500">
                    <b className="font-semibold text-gray-900">남은 2</b>/3번
                  </span>
                </div>
              </div>
              <span className="flex h-8 items-center rounded-full bg-primary px-3 text-[13px] font-semibold text-white">꺼내 먹었어요</span>
            </div>
          </div>
        </div>

        <div className="mt-7 px-1">
          <span className="block text-[17px] font-semibold tracking-[-0.02em]">오늘은 간단하게</span>
          <span className="mt-0.5 block text-[13px] text-gray-600">퇴근하고도 부담 없이, 간편하게 해 먹어요</span>
        </div>
        <div className="mt-3 flex gap-4 rounded-card bg-white p-4">
          <span className="h-24 w-24 shrink-0 overflow-hidden rounded-mid">
            <Img src={sm("recipe-495")} />
          </span>
          <span className="min-w-0 pt-1">
            <span className="block truncate text-[12px] text-gray-600">찬 바람 부는 날 몸을 녹여 줄</span>
            <span className="block text-[16px] font-semibold">황태콩나물국</span>
            <span className="mt-1 flex gap-1 text-[12px] text-gray-600">
              <span className="rounded-full bg-gray-50 px-2 py-0.5">25분</span>
              <span className="rounded-full bg-gray-50 px-2 py-0.5">냄비 1개</span>
            </span>
          </span>
        </div>
      </div>
      <div className="absolute inset-x-0 top-0" style={{ height: VISIBLE_H }}>
        <Toast name="lp-up-22-86" undo text="간장찜닭 1번 꺼내 먹었어요" />
      </div>
    </Phone>
  );
}
