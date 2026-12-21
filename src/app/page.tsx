import type { Metadata } from "next";
import { HomePortalView } from "@/components/HomePortalView";

export const metadata: Metadata = {
  title: {
    absolute: "Thiên Cơ Vũ Trụ — Cổng Huyền Học, Tarot & Lịch Vạn Niên",
  },
  description:
    "Cổng huyền học vũ trụ 3D bằng tiếng Việt: Xem Bói Tarot 3 Lá Ẩn Chính, Lập Bản Đồ Sao Hoàng Đạo, Tuổi Tác & Mệnh Số, Sự Nghiệp & Tình Duyên, Lịch Vạn Niên Ngày Đẹp và Đếm Ngược Ngày Lễ.",
  keywords: [
    "Thiên Cơ Vũ Trụ",
    "Xem bói Tarot",
    "Bản đồ sao",
    "Lịch vạn niên",
    "Giờ Hoàng Đạo",
    "Tuổi tác và mệnh số",
    "Ngũ hành nạp âm",
    "Ngày lễ Việt Nam",
  ],
};

export default function HomePage() {
  return <HomePortalView />;
}
