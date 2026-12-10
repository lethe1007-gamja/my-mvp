// S11·S12 : 절기 (PRD 점수표 "절기 당일 +3", 멘트 1순위). 해마다 날짜가 달라서 확인한 날짜만 넣음
// 확인 출처 (2026-12-10 확인, 2차 자료) : 한국천문연구원 월별 천문현상을 옮긴 자료(yugacrew.com), dallyeok.com, month2k.com, datedb.net
// 새 해 날짜는 한국천문연구원 천문우주지식정보(astro.kasi.re.kr)에서 확인해 추가
// match : 레시피 재료 이름이나 주재료에 이 말이 들어가면 그 절기 메뉴로 봄
export type SpecialDay = { day: string; name: string; match: string[]; ment: string };

const NAMUL = ["나물", "시래기", "고사리", "취", "도라지", "콩나물", "시금치"]; // 대보름 묵은 나물·부럼 (나물 반찬)
const BOK = ["닭고기", "닭", "삼계"];

export const SPECIAL_DAYS: SpecialDay[] = [
  { day: "2026-12-22", name: "동지", match: ["팥"], ment: "동짓날 꼭 먹는" },
  { day: "2027-02-21", name: "정월대보름", match: NAMUL, ment: "대보름에 먹는" },
  { day: "2027-07-20", name: "초복", match: BOK, ment: "복날 든든하게 챙겨 먹는" },
  { day: "2027-07-30", name: "중복", match: BOK, ment: "복날 든든하게 챙겨 먹는" },
  { day: "2027-08-09", name: "말복", match: BOK, ment: "복날 든든하게 챙겨 먹는" },
];

export const specialDayOf = (day: string) => SPECIAL_DAYS.find((s) => s.day === day) ?? null;
