import type { Metadata } from "next";
import { HeartHandshake } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { CareerLoveClient } from "@/components/CareerLoveClient";

export const metadata: Metadata = {
  title: "Sự Nghiệp & Tình Duyên",
  description:
    "Luận giải định hướng sự nghiệp theo Ngũ Hành Bản Mệnh, khám phá đường tình duyên và chấm điểm độ hợp đôi Đông Phương theo Tam Hợp, Nhị Hợp, Tứ Hành Xung, Ngũ Hành & Thiên Can.",
};

export default function SuNghiepTinhDuyenPage() {
  return (
    <SubpageShell
      eyebrow="Công Danh & Nhân Duyên"
      title="Sự Nghiệp & Tình Duyên"
      subtitle="Soi chiếu năng lượng Ngũ Hành để định hướng công danh rực rỡ, thấu hiểu đường tình duyên và chấm điểm độ hợp đôi theo Tam Hợp, Nhị Hợp, Tứ Hành Xung & Thiên Can."
      icon={<HeartHandshake className="h-6 w-6" />}
      maxWidth="6xl"
    >
      <CareerLoveClient />
    </SubpageShell>
  );
}
