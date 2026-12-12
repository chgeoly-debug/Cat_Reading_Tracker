import type { Metadata, Viewport } from "next";
import "./globals.css";

// 글꼴: 기기에 기본으로 들어 있는 한글 고딕(산세리프) 폰트를 씁니다 (globals.css 의 --font-sans).

export const metadata: Metadata = {
  title: "냥이 책방: 잃어버린 색깔을 찾아서",
  description: "책을 읽어 별빛 중앙 도서관의 색을 되찾는 가족 독서 RPG",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3B4BA8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
