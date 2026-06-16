import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AquaGrow Control",
  description: "Aquaponics crop growth monitoring and automated control platform"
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
