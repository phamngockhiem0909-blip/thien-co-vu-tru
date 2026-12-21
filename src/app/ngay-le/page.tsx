import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { HolidaysClient } from "@/components/HolidaysClient";

export const metadata: Metadata = {
  title: "Ngày Lễ & Sự Kiện Việt Nam",
  description:
    "Đếm ngược thời gian thực tới các ngày lễ lớn, Tết cổ truyền Âm lịch và Quốc lễ Dương lịch Việt Nam, kèm ý nghĩa văn hóa và phong tục truyền thống.",
};

export default function NgayLePage() {
  return (
    <SubpageShell
      eyebrow="Dòng Thời Gian Vũ Trụ • Lễ Hội Việt"
      title="Ngày Lễ & Sự Kiện Việt Nam"
      subtitle="Theo dõi đồng hồ đếm ngược thời gian thực tới ngày lễ gần nhất và khám phá dòng thời gian các ngày Tết cổ truyền, Quốc lễ cùng phong tục văn hóa Việt Nam."
      icon={<Sparkles className="h-6 w-6" />}
      maxWidth="6xl"
    >
      <HolidaysClient />
    </SubpageShell>
  );
}
