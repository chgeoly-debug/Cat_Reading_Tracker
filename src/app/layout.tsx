import type { Metadata, Viewport } from "next";
import { Gowun_Dodum, Jua } from "next/font/google";
import "./globals.css";

// 처음 버전의 글꼴: 제목·버튼은 둥근 '주아', 본문은 '고운돋움' (globals.css 의 --font-display / --font-sans)
const display = Jua({ weight: "400", subsets: ["latin"], variable: "--font-jua" });
const body = Gowun_Dodum({ weight: "400", subsets: ["latin"], variable: "--font-gowun" });

export const metadata: Metadata = {
  title: "냥이 책방: 잃어버린 색깔을 찾아서",
  description: "책을 읽어 별빛 중앙 도서관의 색을 되찾는 가족 독서 RPG",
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
