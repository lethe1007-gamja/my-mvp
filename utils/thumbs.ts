// 썸네일 (12-17) : 작성자가 Figma "my mvp - 썸네일"에서 그린 그림을 600px WebP로 줄여 public/thumbs에 둠
// 레시피·메뉴는 DB image_url에 경로가 들어가고(supabase/seed/thumbs_image_url.sql), 재료는 DB 칸이 없어서 여기 목록으로 찾음
const ING = new Set([2, 3, 5, 6, 9, 10, 11, 15, 16, 17, 18, 20, 22, 24, 26, 27, 30, 32, 34, 35, 38, 40, 43, 44, 45, 49, 50, 52, 54, 55, 62, 63, 64, 66, 68, 69, 70, 73, 74, 75, 77, 78, 79, 81, 82, 85, 86, 88, 90, 91, 92, 93, 94, 95, 96, 97, 98, 100, 102, 103, 104, 106, 108, 113, 114, 115, 117, 118, 120, 121, 122, 125, 126, 127, 128, 129, 130, 131, 132, 133, 135, 136, 137, 138, 139, 140, 141, 142, 146, 147, 148, 149]);
// 작은 썸네일 (12-18 속도) : 120px 이하로 보이는 칸은 public/thumbs/sm(320px, 평균 약 8KB)을 씀. 원본 600px은 레시피 사진·랜덤 카드처럼 크게 보일 때만
export const smallImg = (url: string | null | undefined) =>
  url && url.startsWith("/thumbs/") && !url.startsWith("/thumbs/sm/") ? url.replace("/thumbs/", "/thumbs/sm/") : url;

export const ingredientImg = (id: number | null | undefined) => (id != null && ING.has(id) ? `/thumbs/ing-${id}.webp` : null);
