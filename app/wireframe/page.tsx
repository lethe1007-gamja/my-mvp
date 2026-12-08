import type { Metadata } from "next";
import Wireframe from "./Wireframe";
import { getSeason, EMPTY_SEASON, type SeasonData } from "./getSeason";
import "./wireframe.css";

export const metadata: Metadata = {
  title: "와이어프레임 | 오늘 저녁 + 주말 밀프렙",
};

export default async function Page() {
  // 제철 식재료는 Supabase에서 읽음. 못 읽으면 예전 파일로 바꾸지 않고 "불러오지 못했어요"를 보여 줌
  let season: SeasonData;
  try {
    season = await getSeason();
  } catch (e) {
    season = EMPTY_SEASON(e instanceof Error ? e.message : String(e));
  }
  return <Wireframe season={season} />;
}
