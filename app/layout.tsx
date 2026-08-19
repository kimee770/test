import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ColorScale — OKLCH Tailwind palette generator",
  description:
    "기준 색 하나로 Tailwind 스타일 11단계(50–950) 색 스케일을 OKLCH 기반으로 생성하고 내보내세요.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
