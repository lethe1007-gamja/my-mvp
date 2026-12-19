// 서비스 주소 (/) : 주소창에 사이트 주소만 쳤을 때 홈으로 보냄 (홈이 로그인 안 한 사람도 처리함)
// 랜딩은 따로 /landing (12-19 작성자 : 서비스 주소와 랜딩 주소를 나눔. 로그인하면 랜딩을 다시 못 봐서)
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/home");
}
