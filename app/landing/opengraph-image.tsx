// 랜딩(/landing) 링크 미리보기 그림 : 사이트 공통 그림(app/opengraph-image.tsx)을 그대로 씀
// 랜딩 페이지가 공유 제목·설명(openGraph)을 따로 정하면 위 폴더의 그림이 빠져서, 여기에도 둠 (12-19)
import Image from "../opengraph-image";

export const alt = "밥해먹자 · 내 입맛에 맞춘 저녁 메뉴 추천";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default Image;
