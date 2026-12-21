import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { SubpageShell } from "@/components/SubpageShell";
import { TarotReaderClient } from "@/components/TarotReaderClient";

export const metadata: Metadata = {
  title: "Xem Bói Toán — Rút Bài Tarot 3 Lá Ẩn Chính",
  description:
    "Trải bài Tarot 3 lá Ẩn Chính (Quá Khứ — Hiện Tại — Tương Lai) với hiệu ứng lật bài 3D huyền bí, luận giải tổng quan, tình duyên, sự nghiệp và thông điệp vũ trụ.",
};

export default function BoiToanPage() {
  return (
    <SubpageShell
      eyebrow="Huyền Học Ẩn Chính • Major Arcana"
      title="Xem Bói Toán & Trải Bài Tarot 3 Lá"
      subtitle="Lắng nghe trực giác, xáo bộ bài 22 lá Ẩn Chính và khai mở thông điệp Quá Khứ — Hiện Tại — Tương Lai dành riêng cho hành trình của bạn."
      icon={<Sparkles className="h-6 w-6" />}
      maxWidth="6xl"
    >
      <TarotReaderClient />
    </SubpageShell>
  );
}
