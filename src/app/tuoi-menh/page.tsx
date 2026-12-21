import type { Metadata } from "next";
import { Compass } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { DestinyProfileClient } from "@/components/DestinyProfileClient";

export const metadata: Metadata = {
  title: "Tuổi Tác, Năm Sinh & Mệnh Số",
  description:
    "Giải mã bản mệnh Ngũ Hành Nạp Âm, quy đổi Dương lịch – Âm lịch, tính Tuổi Dương & Tuổi Mụ, Tứ Trụ Can Chi, Cung Mệnh Bát Trạch, màu sắc phong thủy, con số và hướng cát tường.",
};

export default function TuoiMenhPage() {
  return (
    <SubpageShell
      eyebrow="Tử Vi & Ngũ Hành Bản Mệnh"
      title="Tuổi Tác, Năm Sinh & Mệnh Số"
      subtitle="Giải mã thiên cơ từ ngày giờ sinh của bạn — khám phá Mệnh Ngũ Hành Nạp Âm, Tứ Trụ Can Chi, Cung Mệnh Bát Trạch cùng sắc màu và phương vị cát tường."
      icon={<Compass className="h-6 w-6" />}
      maxWidth="6xl"
    >
      <DestinyProfileClient />
    </SubpageShell>
  );
}
