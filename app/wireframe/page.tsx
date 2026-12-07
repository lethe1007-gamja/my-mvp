import type { Metadata } from "next";
import Wireframe from "./Wireframe";
import "./wireframe.css";

export const metadata: Metadata = {
  title: "와이어프레임 | 오늘 저녁 + 주말 밀프렙",
};

export default function Page() {
  return <Wireframe />;
}
