import type { Metadata, Viewport } from "next";
import "@fontsource/gasoek-one/400.css";
import "@fontsource/ibm-plex-sans-kr/400.css";
import "@fontsource/ibm-plex-sans-kr/500.css";
import "@fontsource/ibm-plex-sans-kr/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "작업실 기상도 2026",
  description: "창작 현장 여섯 분야의 AI 사용을 열두 달의 날씨로 읽는 인터랙티브 리포트. 예시 데이터로 만들었습니다.",
};

export const viewport: Viewport = { themeColor: "#E3E8EB" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
