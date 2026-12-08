import type { Metadata, Viewport } from "next";
import { Jua, Gowun_Dodum } from "next/font/google";
import "./globals.css";

const display = Jua({ weight: "400", subsets: ["latin"], variable: "--font-jua" });
const body = Gowun_Dodum({ weight: "400", subsets: ["latin"], variable: "--font-gowun" });

export const metadata: Metadata = {
  title: "냥이 책방",
  description: "책을 읽고 고양이를 꾸미는 어린이 독서 기록장",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFF8EF",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
