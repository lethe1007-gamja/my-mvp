// S7 : 초대 코드 입력 (와이어프레임 code). 6자리를 넣으면 /join/[코드] 확인 화면으로
import { BackHeader, Screen } from "@/components/ui";
import CodeInput from "./CodeInput";

export default function Page() {
  return (
    <Screen>
      <BackHeader title="초대 코드 입력" fallback="/login" />
      <CodeInput />
    </Screen>
  );
}
