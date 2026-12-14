// S6 : 상대 초대 (와이어프레임 invite). 링크·6자리 코드, 만료 날짜, [링크 복사] [카카오톡으로 보내기] [새 코드 만들기]
import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { getMyHousehold } from "@/utils/supabase/household";
import { BackHeader, Screen } from "@/components/ui";
import InviteCard from "./InviteCard";
import LoadingList from "@/components/Loading";

export default function Page() {
  return (
    <Screen>
      <BackHeader title="상대 초대" />
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">
        <Suspense fallback={<LoadingList />}>
          <Invite />
        </Suspense>
      </div>
    </Screen>
  );
}

async function Invite() {
  const { seats } = await getMyHousehold();
  const supabase = await createClient();
  const { data: hh } = await supabase.from("households").select("invite_code, invite_expires_at").maybeSingle();
  const full = seats.filter((s) => s.user_id).length >= 2;
  return <InviteCard full={full} code={hh?.invite_code ?? null} expiresAt={hh?.invite_expires_at ?? null} />;
}
