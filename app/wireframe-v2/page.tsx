import type { Metadata } from "next";
import WireframeV2 from "./WireframeV2";
import "./v2.css";

export const metadata: Metadata = {
  title: "와이어프레임 v2 | 실제 화면 기준",
  robots: { index: false },
};

export default function Page() {
  return <WireframeV2 />;
}
