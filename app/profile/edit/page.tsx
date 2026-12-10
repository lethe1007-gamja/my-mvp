// S30 : 이미지·부르는 이름 고르기 (와이어프레임 avatar). 내 것만 고침
import { Suspense } from "react";
import { getMyHousehold } from "@/utils/supabase/household";
import { Header, Screen } from "@/components/ui";
import ProfileForm from "./ProfileForm";

export default function Page() {
  return (
    <Screen>
      <Header title="이미지·부르는 이름" backHref="/profile" />
      <Suspense fallback={<p className="p-4 text-sm text-neutral-500">불러오는 중…</p>}>
        <Form />
      </Suspense>
    </Screen>
  );
}

async function Form() {
  const { user, seats } = await getMyHousehold();
  const me = seats.find((s) => s.user_id === user.id);
  if (!me) return <p className="p-4 text-sm">우리 집 정보를 찾을 수 없어요. 다시 로그인해 주세요</p>;
  return <ProfileForm avatar={me.avatar ?? null} name={me.name ?? ""} />;
}
