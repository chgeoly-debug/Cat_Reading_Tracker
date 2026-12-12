import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// 한글 픽셀 폰트 '갈무리' (SIL OFL 1.1, https://github.com/quiple/galmuri)
const galmuri = localFont({
  src: [
    { path: "../../node_modules/galmuri/dist/Galmuri11.woff2", weight: "400" },
    { path: "../../node_modules/galmuri/dist/Galmuri11-Bold.woff2", weight: "700" },
  ],
  variable: "--font-galmuri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "냥이 책방: 잃어버린 색깔을 찾아서",
  description: "책을 읽어 별빛 중앙 도서관의 색을 되찾는 가족 독서 RPG",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#28335C",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={galmuri.variable}>
      <body>{children}</body>
    </html>
  );
}
