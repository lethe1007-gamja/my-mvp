// 개인정보처리방침 (초안). 구글 로그인 앱 게시에 필요한 공개 주소. 정식 출시 전에 다시 씀
import { BackHeader, Screen } from "@/components/ui";

export const metadata = { title: "개인정보처리방침" };

export default function Page() {
  return (
    <Screen>
      <BackHeader title="개인정보 처리방침" />
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 pb-10 pt-2 text-sm leading-relaxed">
      <p className="text-gray-600">시행일 : 2026년 12월 25일</p>
      <p>밥해먹자(이하 “서비스”)는 입맛에 맞는 저녁 메뉴를 쉽게 정하도록 돕는 서비스예요. 혼자서도, 같이 사는 사람과 함께도 쓸 수 있어요. 서비스는 아래처럼 개인정보를 다뤄요.</p>

      <section className="space-y-2">
        <h2 className="font-semibold">1. 모으는 정보</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>구글로 로그인할 때 : 이메일 주소, 이름, 프로필 사진</li>
          <li>카카오로 로그인할 때 : 닉네임, 프로필 사진 (이메일은 받지 않아요)</li>
          <li>서비스를 쓰면서 남기는 정보 : 좋아하는 메뉴·피하는 재료·알레르기 설정, 메뉴 기록, 별점, 스크랩</li>
          <li>사용 후기를 보낼 때 : 직접 쓴 내용 (이름과 이메일은 함께 보내지 않아요)</li>
          <li>로그인 유지를 위한 쿠키</li>
          <li>방문 기록 : 본 화면, 들어온 경로, 누른 버튼, 가입 여부와 방법(구글·카카오), 기기와 브라우저 종류, 대략적인 지역 (Google 애널리틱스 쿠키 사용)</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">2. 쓰는 곳</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>로그인과 계정 확인</li>
          <li>우리 집(혼자 또는 두 사람) 메뉴 추천과 기록 보여 주기</li>
          <li>방문자 수와 많이 쓰는 화면, 보내 준 후기를 보고 서비스 고치기</li>
        </ul>
        <p>광고나 판매에는 쓰지 않아요.</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">3. 맡기는 곳</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Supabase : 데이터 저장과 로그인 처리</li>
          <li>Vercel : 사이트 운영</li>
          <li>Google : 구글 계정 로그인, 방문 기록 분석(Google 애널리틱스)</li>
          <li>카카오 : 카카오 계정 로그인</li>
          <li>Resend : 사용 후기를 운영자 메일로 보내기</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">4. 보관과 삭제</h2>
        <p>방문 기록은 이름이나 이메일과 연결하지 않아요. 브라우저에서 쿠키를 지우거나 막으면 방문 기록용 쿠키도 남지 않아요.</p>
        <p>탈퇴할 때까지 보관하고, 탈퇴하면 지워요. 함께 쓰던 짝꿍이 있으면 함께 남긴 기록은 “떠난 사람”으로 표시되어 남아요.</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">5. 문의</h2>
        <p>개인정보 확인·수정·삭제 요청은 아래 이메일로 보내 주세요.</p>
        <p>lethe1007@gmail.com</p>
      </section>
      </div>
    </Screen>
  );
}
