import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { CalendarClient } from "@/components/CalendarClient";

export const metadata: Metadata = {
  title: "Ngày Giờ & Ngày Đẹp — Lịch Vạn Niên",
  description:
    "Tra cứu Lịch Vạn Niên Âm Dương Việt Nam, lọc nhanh ngày Hoàng Đạo đẹp cho cưới hỏi, khai trương, xuất hành, động thổ, ký kết cùng khung giờ Hoàng Đạo và Tiết Khí chi tiết.",
};

export default function NgayDepPage() {
  return (
    <SubpageShell
      eyebrow="Lịch Vạn Niên • Hoàng Đạo"
      title="Ngày Giờ & Ngày Đẹp"
      subtitle="Tra cứu lịch Âm Dương Việt Nam chuẩn xác, tìm nhanh ngày lành tháng tốt theo từng đại sự và xem chi tiết khung giờ Hoàng Đạo, Tiết Khí trong ngày."
      icon={<CalendarDays className="h-6 w-6" />}
      maxWidth="7xl"
    >
      <CalendarClient />
    </SubpageShell>
  );
}
