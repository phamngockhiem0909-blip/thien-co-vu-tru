import type React from "react";
import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Playfair_Display } from "next/font/google";
import { UniverseBackgroundHost } from "@/components/UniverseBackgroundHost";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Thiên Cơ Vũ Trụ",
    default: "Thiên Cơ Vũ Trụ — Cổng Chiêm Tinh, Tarot & Lịch Vạn Niên",
  },
  description:
    "Khám phá không gian huyền học vũ trụ 3D: Lập Bản Đồ Sao, Trải Bài Tarot Ẩn Chính, Lịch Vạn Niên Việt Nam, Tử Vi Bản Mệnh, Luận Giải Sự Nghiệp & Tình Duyên, Đếm Ngược Ngày Lễ.",
};

export const viewport: Viewport = {
  themeColor: "#03040A",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${playfair.variable} ${beVietnam.variable} dark h-full antialiased`}
    >
      <body className="min-h-full overflow-x-hidden bg-[#03040A] font-sans text-[#F1F5F9] selection:bg-[#E8C574]/30 selection:text-[#FFF2C6]">
        <UniverseBackgroundHost>{children}</UniverseBackgroundHost>
      </body>
    </html>
  );
}
