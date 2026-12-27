import type { Metadata } from "next";
import { Noto_Sans } from "next/font/google";
import { Suspense } from "react";
import ScrollToTop from "./components/scroll-to-top";
import SiteHeader from "./components/site-header";
import SiteFooter from "./components/site-footer";
import "./globals.css";

const vietnameseSans = Noto_Sans({
  variable: "--font-vietnamese-sans",
  subsets: ["latin", "vietnamese"],
  weight: "variable",
});

export const metadata: Metadata = {
  title: "KDPHIM - Phim hay mỗi ngày",
  description: "Khám phá phim lẻ và phim bộ hấp dẫn tại KDPHIM.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      data-theme="dark"
      data-scroll-behavior="smooth"
      className={`${vietnameseSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" id="top">
        <SiteHeader />
        {children}
        <SiteFooter />
        <Suspense fallback={null}>
          <ScrollToTop />
        </Suspense>
      </body>
    </html>
  );
}
