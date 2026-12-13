// 첫 화면 : 주소창에 사이트 주소만 쳤을 때 홈으로 보냄 (홈이 로그인 안 한 사람도 처리함)
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/home");
}
