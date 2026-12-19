import type { Metadata } from "next";
import { Noto_Sans, Noto_Serif } from "next/font/google";
import ScrollToTop from "./components/scroll-to-top";
import SiteHeader from "./components/site-header";
import SiteFooter from "./components/site-footer";
import "./globals.css";

const vietnameseSans = Noto_Sans({
  variable: "--font-vietnamese-sans",
  subsets: ["latin", "vietnamese"],
  weight: "variable",
});

const cultivationSerif = Noto_Serif({
  variable: "--font-cultivation-serif",
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
  weight: "variable",
});

export const metadata: Metadata = {
  title: "KDPHIM - Phim hay mỗi ngày",
  description: "Khám phá phim lẻ và phim bộ hấp dẫn tại KDPHIM.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi" data-scroll-behavior="smooth"
      className={`${vietnameseSans.variable} ${cultivationSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" id="top">
        <SiteHeader />
        {children}
        <SiteFooter />
        <ScrollToTop />
      </body>
    </html>
  );
}
