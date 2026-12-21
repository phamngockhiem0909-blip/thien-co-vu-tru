import type { Metadata } from "next";
import { Orbit } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { NatalChartClient } from "@/components/NatalChartClient";

export const metadata: Metadata = {
  title: "Bản Đồ Sao — Lập Lá Số Hoàng Đạo Cá Nhân",
  description:
    "Lập Bản Đồ Sao cá nhân theo ngày, giờ và nơi sinh: Giải mã bộ ba Cung Mặt Trời, Cung Mặt Trăng, Cung Mọc (ASC), vòng tròn 12 cung địa bàn tương tác và cân bằng Tứ Nguyên Tố.",
};

export default function BanDoSaoPage() {
  return (
    <SubpageShell
      eyebrow="Chiêm Tinh Học Tây Phương • Natal Chart"
      title="Bản Đồ Sao Cá Nhân"
      subtitle="Khám phá vị trí Mặt Trời, Mặt Trăng, Cung Mọc (ASC), tỷ trọng Tứ Nguyên Tố và vòng tròn 12 cung hoàng đạo tương tác theo thời khắc bạn chào đời."
      icon={<Orbit className="h-6 w-6" />}
      maxWidth="6xl"
    >
      <NatalChartClient />
    </SubpageShell>
  );
}
