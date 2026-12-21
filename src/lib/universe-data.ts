export type CelestialBodyId =
  | "boi-toan"
  | "ban-do-sao"
  | "tuoi-menh"
  | "su-nghiep-tinh-duyen"
  | "ngay-dep"
  | "ngay-le";

export type CelestialBodyKind =
  | "saturn-violet"
  | "star-globe"
  | "jade-meteorite"
  | "venus-rose"
  | "sun-moon-gold"
  | "ice-comet";

export interface CelestialBodyConfig {
  id: CelestialBodyId;
  kind: CelestialBodyKind;
  href: string;
  title: string;
  shortTag: string;
  description: string;
  accentHex: string;
  glowHex: string;
  orbitRadiusX: number;
  orbitRadiusZ: number;
  orbitInclinationX: number;
  orbitInclinationZ: number;
  initialAngle: number;
  orbitSpeed: number;
  selfSpinSpeed: number;
  bodyRadius: number;
  hitRadius: number;
}

export interface UniverseSceneModeProps {
  mode: "portal" | "ambient";
}

/**
 * The 6 interactive 3D celestial bodies orbiting the central Cosmic Core / Black Hole.
 * Initial angles and 3D orbital inclinations are mathematically staggered so all 6 bodies
 * project cleanly across every quadrant from the default portal camera (0, 12.5, 25)
 * with generous screen-space separation and zero overlapping labels.
 */
export const CELESTIAL_BODIES: readonly CelestialBodyConfig[] = [
  {
    id: "boi-toan",
    kind: "saturn-violet",
    href: "/boi-toan",
    title: "Xem Bói Toán",
    shortTag: "Tarot Ẩn Chính",
    description:
      "Rút bài Tarot 3 lá Ẩn Chính giải mã Quá Khứ – Hiện Tại – Tương Lai",
    accentHex: "#A855F7",
    glowHex: "#E8C574",
    orbitRadiusX: 7.8,
    orbitRadiusZ: 6.8,
    orbitInclinationX: 0.14,
    orbitInclinationZ: -0.12,
    initialAngle: 2.95,
    orbitSpeed: 0.095,
    selfSpinSpeed: 0.34,
    bodyRadius: 1.12,
    hitRadius: 2.2,
  },
  {
    id: "ban-do-sao",
    kind: "star-globe",
    href: "/ban-do-sao",
    title: "Bản Đồ Sao",
    shortTag: "12 Cung Hoàng Đạo",
    description:
      "Vòng tròn 12 cung hoàng đạo, Cung Mặt Trời, Cung Mọc & Tứ Nguyên Tố",
    accentHex: "#38BDF8",
    glowHex: "#60A5FA",
    orbitRadiusX: 10.2,
    orbitRadiusZ: 8.9,
    orbitInclinationX: 0.18,
    orbitInclinationZ: -0.16,
    initialAngle: 4.12,
    orbitSpeed: 0.076,
    selfSpinSpeed: 0.28,
    bodyRadius: 1.14,
    hitRadius: 2.15,
  },
  {
    id: "tuoi-menh",
    kind: "jade-meteorite",
    href: "/tuoi-menh",
    title: "Tuổi Tác & Mệnh Số",
    shortTag: "Can Chi • Ngũ Hành",
    description:
      "Can Chi, Ngũ Hành Nạp Âm, Cung Mệnh, màu hợp kỵ & con số may mắn",
    accentHex: "#10B981",
    glowHex: "#34D399",
    orbitRadiusX: 12.6,
    orbitRadiusZ: 10.8,
    orbitInclinationX: -0.14,
    orbitInclinationZ: 0.16,
    initialAngle: 2.02,
    orbitSpeed: 0.064,
    selfSpinSpeed: 0.22,
    bodyRadius: 1.16,
    hitRadius: 2.2,
  },
  {
    id: "su-nghiep-tinh-duyen",
    kind: "venus-rose",
    href: "/su-nghiep-tinh-duyen",
    title: "Sự Nghiệp & Tình Duyên",
    shortTag: "Công Danh • Hợp Đôi",
    description:
      "Định hướng công danh theo bản mệnh & chấm điểm độ hợp đôi",
    accentHex: "#F472B6",
    glowHex: "#F7E3A8",
    orbitRadiusX: 6.0,
    orbitRadiusZ: 5.3,
    orbitInclinationX: -0.12,
    orbitInclinationZ: -0.18,
    initialAngle: 0.72,
    orbitSpeed: 0.118,
    selfSpinSpeed: 0.36,
    bodyRadius: 0.96,
    hitRadius: 1.95,
  },
  {
    id: "ngay-dep",
    kind: "sun-moon-gold",
    href: "/ngay-dep",
    title: "Ngày Giờ & Ngày Đẹp",
    shortTag: "Lịch Vạn Niên",
    description:
      "Lịch Vạn Niên tương tác, giờ Hoàng Đạo & lọc nhanh ngày cát lành",
    accentHex: "#E8C574",
    glowHex: "#FFF2C6",
    orbitRadiusX: 9.0,
    orbitRadiusZ: 7.9,
    orbitInclinationX: 0.2,
    orbitInclinationZ: 0.18,
    initialAngle: 5.26,
    orbitSpeed: 0.086,
    selfSpinSpeed: 0.26,
    bodyRadius: 1.18,
    hitRadius: 2.25,
  },
  {
    id: "ngay-le",
    kind: "ice-comet",
    href: "/ngay-le",
    title: "Ngày Lễ & Sự Kiện",
    shortTag: "Đại Lễ Việt Nam",
    description:
      "Dòng thời gian đại lễ Dương – Âm lịch Việt Nam & đếm ngược trực tiếp",
    accentHex: "#7DD3FC",
    glowHex: "#E0F2FE",
    orbitRadiusX: 14.5,
    orbitRadiusZ: 12.2,
    orbitInclinationX: -0.18,
    orbitInclinationZ: 0.14,
    initialAngle: 0.08,
    orbitSpeed: 0.056,
    selfSpinSpeed: 0.42,
    bodyRadius: 0.94,
    hitRadius: 2.05,
  },
] as const;

export const CELESTIAL_BODY_BY_ID: Readonly<
  Record<CelestialBodyId, CelestialBodyConfig>
> = Object.freeze(
  CELESTIAL_BODIES.reduce(
    (acc, body) => {
      acc[body.id] = body;
      return acc;
    },
    {} as Record<CelestialBodyId, CelestialBodyConfig>,
  ),
);
