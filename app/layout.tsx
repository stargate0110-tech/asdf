import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "스마트온실 농업 서비스 과제 공유",
  description:
    "학생들이 만든 스마트온실 모델링 이론과 농업 서비스 개발 과제를 공유하는 플랫폼"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
