"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ZODIAC_SIGNS,
  type NatalChartResult,
  type WesternElement,
  type ZodiacSignInfo,
} from "@/lib/astrology";

const CX = 300;
const CY = 300;
const ROMAN_HOUSES = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
] as const;

function round2(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const r = Math.round(n * 100) / 100;
  return r === 0 ? 0 : r;
}

function normalizeDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

function toTextGlyph(symbol: string): string {
  return `${symbol}\uFE0E`;
}

function formatDegInSign(deg: number): string {
  if (!Number.isFinite(deg)) return "0.0°";
  const inSign = ((deg % 30) + 30) % 30;
  return `${inSign.toFixed(1)}°`;
}

function polar(r: number, svgAngleDeg: number) {
  const rad = (svgAngleDeg * Math.PI) / 180;
  return {
    x: round2(CX + r * Math.cos(rad)),
    y: round2(CY + r * Math.sin(rad)),
  };
}

function annularWedgePath(
  rInner: number,
  rOuter: number,
  svgStartDeg: number,
  svgEndDeg: number
): string {
  const o1 = polar(rOuter, svgStartDeg);
  const o2 = polar(rOuter, svgEndDeg);
  const i2 = polar(rInner, svgEndDeg);
  const i1 = polar(rInner, svgStartDeg);
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${rOuter} ${rOuter} 0 0 0 ${o2.x} ${o2.y}`,
    `L ${i2.x} ${i2.y}`,
    `A ${rInner} ${rInner} 0 0 1 ${i1.x} ${i1.y}`,
    "Z",
  ].join(" ");
}

const ELEMENT_SECTOR_STYLE: Record<
  WesternElement,
  { fill: string; activeFill: string; stroke: string; badge: string }
> = {
  Lửa: {
    fill: "rgba(249, 115, 22, 0.11)",
    activeFill: "rgba(249, 115, 22, 0.28)",
    stroke: "#FB923C",
    badge: "text-amber-300 border-amber-400/40 bg-amber-500/15",
  },
  Đất: {
    fill: "rgba(34, 197, 94, 0.10)",
    activeFill: "rgba(34, 197, 94, 0.26)",
    stroke: "#4ADE80",
    badge: "text-emerald-300 border-emerald-400/40 bg-emerald-500/15",
  },
  Khí: {
    fill: "rgba(56, 189, 248, 0.11)",
    activeFill: "rgba(56, 189, 248, 0.28)",
    stroke: "#38BDF8",
    badge: "text-sky-300 border-sky-400/40 bg-sky-500/15",
  },
  Nước: {
    fill: "rgba(168, 85, 247, 0.13)",
    activeFill: "rgba(168, 85, 247, 0.32)",
    stroke: "#C084FC",
    badge: "text-purple-200 border-purple-400/45 bg-purple-500/18",
  },
};

interface AspectChord {
  id: string;
  label: string;
  angleDiff: number;
  color: string;
  dashed: boolean;
  pathD: string;
}

function classifyAspect(diff: number): {
  label: string;
  color: string;
  dashed: boolean;
} {
  if (diff <= 12) {
    return { label: "Trùng Tụ (0°)", color: "#FFF2C6", dashed: false };
  }
  if (Math.abs(diff - 60) <= 9) {
    return { label: "Lục Hợp (60°)", color: "#2DD4BF", dashed: false };
  }
  if (Math.abs(diff - 90) <= 9) {
    return { label: "Vuông Góc (90°)", color: "#F472B6", dashed: true };
  }
  if (Math.abs(diff - 120) <= 10) {
    return { label: "Tam Hợp (120°)", color: "#E8C574", dashed: false };
  }
  if (Math.abs(diff - 180) <= 10) {
    return { label: "Đối Đỉnh (180°)", color: "#C084FC", dashed: true };
  }
  return { label: `Góc ${Math.round(diff)}°`, color: "#A855F7", dashed: true };
}

function angularSeparation(d1: number, d2: number): number {
  const raw = Math.abs(normalizeDeg(d1) - normalizeDeg(d2));
  return raw > 180 ? 360 - raw : raw;
}

// Precomputed deterministic outer 360° degree ticks (every 5°)
const DEGREE_TICKS = Array.from({ length: 72 }, (_, idx) => {
  const deg = idx * 5;
  const isSignCusp = deg % 30 === 0;
  const isTenDeg = deg % 10 === 0;
  const r1 = isSignCusp ? 265 : isTenDeg ? 270 : 274;
  const r2 = 281;
  const p1 = polar(r1, deg);
  const p2 = polar(r2, deg);
  return {
    id: idx,
    x1: p1.x,
    y1: p1.y,
    x2: p2.x,
    y2: p2.y,
    isSignCusp,
    isTenDeg,
  };
});

// Subtle inner sacred geometry dodecagon inside the core
const CORE_DODECAGON = Array.from({ length: 12 }, (_, idx) => {
  const pt = polar(108, idx * 30);
  return `${pt.x},${pt.y}`;
}).join(" ");

const PLANET_ORBIT_RADII = [128, 98, 68] as const;

export interface NatalChartWheelSVGProps {
  chart: NatalChartResult;
  activeSignIndex: number | null;
  onSelectSign: (signIndex: number | null) => void;
}

export function NatalChartWheelSVG({
  chart,
  activeSignIndex,
  onSelectSign,
}: NatalChartWheelSVGProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const [hoveredSignIndex, setHoveredSignIndex] = useState<number | null>(null);

  // Anchor House I (Rising Sign start degree) at 9 o'clock (180° SVG)
  const anchorDeg = chart.risingSign.degreeStart;
  const eclipticToSvg = (eclipticDeg: number) =>
    normalizeDeg(180 - (eclipticDeg - anchorDeg));

  const inspectedIndex = hoveredSignIndex ?? activeSignIndex;
  const inspectedSign: ZodiacSignInfo | null =
    inspectedIndex !== null && inspectedIndex >= 0 && inspectedIndex < ZODIAC_SIGNS.length
      ? ZODIAC_SIGNS[inspectedIndex]
      : null;
  const inspectedHouseNumber =
    inspectedSign !== null
      ? ((inspectedSign.index - chart.risingSign.index + 12) % 12) + 1
      : null;

  // Build 3 primary celestial markers with guaranteed non-overlapping orbit rings
  const rawPoints = [
    {
      id: "sun",
      glyph: "☉",
      name: "Mặt Trời",
      short: "Mặt Trời",
      degree: chart.sunDegree,
      sign: chart.sunSign,
      color: "#FBBF24",
      glow: "rgba(251, 191, 36, 0.55)",
      svgAngle: eclipticToSvg(chart.sunDegree),
    },
    {
      id: "moon",
      glyph: "☽",
      name: "Mặt Trăng",
      short: "Mặt Trăng",
      degree: chart.moonDegree,
      sign: chart.moonSignApprox,
      color: "#C084FC",
      glow: "rgba(192, 132, 252, 0.55)",
      svgAngle: eclipticToSvg(chart.moonDegree),
    },
    {
      id: "asc",
      glyph: "↑",
      name: "Cung Mọc (ASC)",
      short: "ASC",
      degree: chart.risingDegree,
      sign: chart.risingSign,
      color: "#2DD4BF",
      glow: "rgba(45, 212, 191, 0.55)",
      svgAngle: eclipticToSvg(chart.risingDegree),
    },
  ];

  // Assign each marker to the outermost concentric orbit ring without angular overlap
  const placedMarkers: { degree: number; radius: number }[] = [];
  const planetMarkers = rawPoints.map((pt) => {
    let radius: number = PLANET_ORBIT_RADII[0];
    for (const candidateRadius of PLANET_ORBIT_RADII) {
      const collides = placedMarkers.some(
        (prev) =>
          prev.radius === candidateRadius &&
          angularSeparation(pt.degree, prev.degree) < 20
      );
      if (!collides) {
        radius = candidateRadius;
        break;
      }
    }
    placedMarkers.push({ degree: pt.degree, radius });

    const pos = polar(radius, pt.svgAngle);
    const rimTickInner = polar(149, pt.svgAngle);
    const rimTickOuter = polar(196, pt.svgAngle);
    const degInSign = round2(((pt.degree % 30) + 30) % 30);
    return {
      ...pt,
      radius,
      cx: pos.x,
      cy: pos.y,
      tickX1: rimTickInner.x,
      tickY1: rimTickInner.y,
      tickX2: rimTickOuter.x,
      tickY2: rimTickOuter.y,
      degInSign,
    };
  });

  // Compute luminous celestial aspect chords between Sun, Moon & ASC
  const chordPairs: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ];
  const aspectChords: AspectChord[] = chordPairs.map(([aIdx, bIdx]) => {
    const a = planetMarkers[aIdx];
    const b = planetMarkers[bIdx];
    const diff = angularSeparation(a.degree, b.degree);
    const meta = classifyAspect(diff);
    const p1 = polar(146, a.svgAngle);
    const p2 = polar(146, b.svgAngle);
    // Curve gently toward cosmic center for graceful sacred-geometry chords
    const ctrlX = round2((p1.x + p2.x) * 0.32 + CX * 0.36);
    const ctrlY = round2((p1.y + p2.y) * 0.32 + CY * 0.36);
    return {
      id: `${a.id}-${b.id}`,
      label: `${a.short} – ${b.short}: ${meta.label}`,
      angleDiff: round2(diff),
      color: meta.color,
      dashed: meta.dashed,
      pathD: `M ${p1.x} ${p1.y} Q ${ctrlX} ${ctrlY} ${p2.x} ${p2.y}`,
    };
  });

  // Ascendant Eastern Horizon markers (house ring + outer degree ring; keeps zodiac label clear)
  const ascHouseInner = polar(152, planetMarkers[2].svgAngle);
  const ascHouseOuter = polar(198, planetMarkers[2].svgAngle);
  const ascRingInner = polar(265, planetMarkers[2].svgAngle);
  const ascRingOuter = polar(285, planetMarkers[2].svgAngle);

  const inspectedPlacements =
    inspectedSign !== null
      ? planetMarkers.filter((pm) => pm.sign.index === inspectedSign.index)
      : [];

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <svg
        viewBox="0 0 600 600"
        className="h-auto w-full drop-shadow-[0_0_38px_rgba(168,85,247,0.18)] select-none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`Vòng tròn Bản Đồ Sao với Mặt Trời ${chart.sunSign.nameVi}, Mặt Trăng ${chart.moonSignApprox.nameVi} và Cung Mọc ${chart.risingSign.nameVi}`}
      >
        <defs>
          <radialGradient id={`${uid}-outerGlow`} cx="50%" cy="50%" r="50%">
            <stop offset="68%" stopColor="#1E1B4B" stopOpacity="0.18" />
            <stop offset="88%" stopColor="#E8C574" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#03040A" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${uid}-coreBg`} cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#261757" stopOpacity="0.88" />
            <stop offset="56%" stopColor="#0E1233" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#060818" stopOpacity="0.98" />
          </radialGradient>

          <linearGradient id={`${uid}-goldRing`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2C6" />
            <stop offset="45%" stopColor="#E8C574" />
            <stop offset="80%" stopColor="#A855F7" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F7E3A8" />
          </linearGradient>

          <filter id={`${uid}-softGlow`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id={`${uid}-planetGlow`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Layer 1: Outer Celestial Halo */}
        <circle cx={CX} cy={CY} r="294" fill={`url(#${uid}-outerGlow)`} />
        <circle
          cx={CX}
          cy={CY}
          r="287"
          stroke="#E8C574"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          strokeDasharray="2 6"
        />

        {/* Layer 2: Outer Glowing 360° Degree Ring */}
        <circle
          cx={CX}
          cy={CY}
          r="281"
          fill="#070A1D"
          fillOpacity="0.85"
          stroke={`url(#${uid}-goldRing)`}
          strokeWidth="1.6"
        />
        {DEGREE_TICKS.map((t) => (
          <line
            key={t.id}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isSignCusp ? "#FFF2C6" : "#E8C574"}
            strokeOpacity={t.isSignCusp ? 0.9 : t.isTenDeg ? 0.5 : 0.25}
            strokeWidth={t.isSignCusp ? 1.5 : 0.8}
          />
        ))}

        {/* Layer 3: 12 Interactive Zodiac Sign Sectors (r = 198..265) */}
        {ZODIAC_SIGNS.map((sign) => {
          const svgStart = eclipticToSvg(sign.degreeStart);
          const svgEnd = eclipticToSvg(sign.degreeStart + 30);
          const midSvg = normalizeDeg(svgStart - 15);
          const isHighlighted = inspectedIndex === sign.index;
          const isBigThree =
            sign.index === chart.sunSign.index ||
            sign.index === chart.moonSignApprox.index ||
            sign.index === chart.risingSign.index;

          const style = ELEMENT_SECTOR_STYLE[sign.element];
          const pathD = annularWedgePath(198, 265, svgStart, svgEnd);
          const symbolPos = polar(242, midSvg);
          const labelPos = polar(214, midSvg);

          // Keep tangent text upright on both top and bottom halves of wheel
          const textRot =
            midSvg > 0 && midSvg < 180
              ? round2(midSvg - 90)
              : round2(midSvg + 90);

          return (
            <g
              key={sign.id}
              role="button"
              tabIndex={0}
              aria-label={`Cung ${sign.nameVi} (${sign.nameEn}) — Nguyên tố ${sign.element}, Chủ tinh ${sign.rulingPlanet}`}
              onMouseEnter={() => setHoveredSignIndex(sign.index)}
              onMouseLeave={() => setHoveredSignIndex(null)}
              onFocus={() => setHoveredSignIndex(sign.index)}
              onBlur={() => setHoveredSignIndex(null)}
              onClick={() =>
                onSelectSign(activeSignIndex === sign.index ? null : sign.index)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectSign(activeSignIndex === sign.index ? null : sign.index);
                }
              }}
              className="cursor-pointer outline-none"
            >
              <path
                d={pathD}
                fill={isHighlighted ? style.activeFill : style.fill}
                stroke={isHighlighted ? "#FFF2C6" : "#E8C574"}
                strokeOpacity={isHighlighted ? 0.92 : isBigThree ? 0.52 : 0.28}
                strokeWidth={isHighlighted ? 1.8 : 0.9}
                className="transition-all duration-200"
              />

              {/* Zodiac Glyph (VS15 monochrome vector presentation) */}
              <text
                x={symbolPos.x}
                y={symbolPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="20.5"
                fontFamily="Georgia, 'Segoe UI Symbol', 'Apple Symbols', serif"
                fill={isHighlighted ? "#FFF2C6" : isBigThree ? "#F7E3A8" : style.stroke}
                filter={isHighlighted ? `url(#${uid}-softGlow)` : undefined}
              >
                {toTextGlyph(sign.symbol)}
              </text>

              {/* Vietnamese Sign Name */}
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.2"
                fontWeight={isHighlighted || isBigThree ? "600" : "500"}
                letterSpacing="0.03em"
                fill={isHighlighted ? "#FFFFFF" : "#E2E8F0"}
                fillOpacity={isHighlighted ? 1 : 0.9}
                transform={`rotate(${textRot} ${labelPos.x} ${labelPos.y})`}
              >
                {sign.nameVi}
              </text>
            </g>
          );
        })}

        {/* Layer 4: Inner 12 Houses Ring (I–XII aligned from Ascendant) */}
        <circle
          cx={CX}
          cy={CY}
          r="198"
          stroke={`url(#${uid}-goldRing)`}
          strokeWidth="1.4"
        />
        <circle
          cx={CX}
          cy={CY}
          r="152"
          fill={`url(#${uid}-coreBg)`}
          stroke="#E8C574"
          strokeOpacity="0.6"
          strokeWidth="1.3"
        />

        {chart.houses.map((h, idx) => {
          const cuspSvg = normalizeDeg(180 - idx * 30);
          const midSvg = normalizeDeg(cuspSvg - 15);
          const pInner = polar(152, cuspSvg);
          const pOuter = polar(198, cuspSvg);
          const numPos = polar(175, midSvg);
          const isAngularHouse = idx === 0 || idx === 3 || idx === 6 || idx === 9;
          const isHighlighted = inspectedIndex === h.sign.index;

          return (
            <g key={h.house}>
              <line
                x1={pInner.x}
                y1={pInner.y}
                x2={pOuter.x}
                y2={pOuter.y}
                stroke={isAngularHouse ? "#F7E3A8" : "#E8C574"}
                strokeOpacity={isAngularHouse ? 0.72 : 0.28}
                strokeWidth={isAngularHouse ? 1.4 : 0.8}
              />
              <text
                x={numPos.x}
                y={numPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isAngularHouse ? "11.5" : "10"}
                fontWeight={isAngularHouse || isHighlighted ? "700" : "500"}
                fill={
                  isHighlighted
                    ? "#FFF2C6"
                    : isAngularHouse
                      ? "#E8C574"
                      : "#94A3B8"
                }
              >
                {ROMAN_HOUSES[idx]}
              </text>
            </g>
          );
        })}

        {/* Layer 5: Sacred Geometry Core & Celestial Aspect Chords */}
        <polygon
          points={CORE_DODECAGON}
          stroke="#A855F7"
          strokeOpacity="0.22"
          strokeWidth="0.75"
          fill="none"
        />
        <circle
          cx={CX}
          cy={CY}
          r="102"
          stroke="#E8C574"
          strokeOpacity="0.16"
          strokeWidth="0.8"
          strokeDasharray="2 5"
        />
        <circle
          cx={CX}
          cy={CY}
          r="46"
          stroke="#A855F7"
          strokeOpacity="0.25"
          strokeWidth="0.85"
        />

        {/* Cardinal Horizon & Meridian Hairlines */}
        <line
          x1="152"
          y1={CY}
          x2="448"
          y2={CY}
          stroke="#E8C574"
          strokeOpacity="0.16"
          strokeWidth="0.8"
          strokeDasharray="3 5"
        />
        <line
          x1={CX}
          y1="152"
          x2={CX}
          y2="448"
          stroke="#E8C574"
          strokeOpacity="0.16"
          strokeWidth="0.8"
          strokeDasharray="3 5"
        />

        {/* Exact Ascendant Eastern Horizon Markers (cleanly frames zodiac sector without slicing labels) */}
        <line
          x1={ascHouseInner.x}
          y1={ascHouseInner.y}
          x2={ascHouseOuter.x}
          y2={ascHouseOuter.y}
          stroke="#2DD4BF"
          strokeOpacity="0.82"
          strokeWidth="1.7"
          strokeDasharray="4 3"
          filter={`url(#${uid}-softGlow)`}
        />
        <line
          x1={ascRingInner.x}
          y1={ascRingInner.y}
          x2={ascRingOuter.x}
          y2={ascRingOuter.y}
          stroke="#2DD4BF"
          strokeOpacity="0.95"
          strokeWidth="2.2"
          strokeLinecap="round"
          filter={`url(#${uid}-softGlow)`}
        />

        {/* Luminous Aspect Chords Connecting Sun / Moon / ASC */}
        {aspectChords.map((chord) => (
          <path
            key={chord.id}
            d={chord.pathD}
            stroke={chord.color}
            strokeWidth="1.75"
            strokeOpacity="0.78"
            strokeDasharray={chord.dashed ? "5 4" : undefined}
            filter={`url(#${uid}-softGlow)`}
          />
        ))}

        {/* Center Celestial Star Emblem */}
        <circle
          cx={CX}
          cy={CY}
          r="20"
          fill="#0B0F29"
          stroke="#E8C574"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <circle
          cx={CX}
          cy={CY}
          r="7"
          fill="#E8C574"
          fillOpacity="0.22"
          stroke="#FFF2C6"
          strokeWidth="0.9"
        />
        <circle cx={CX} cy={CY} r="2.6" fill="#FFF2C6" />

        {/* Layer 6: Pulsing Glowing Planet Markers (Sun, Moon, ASC) */}
        {planetMarkers.map((pm) => (
          <g
            key={pm.id}
            role="button"
            tabIndex={0}
            aria-label={`${pm.name} tại ${pm.sign.nameVi} ${formatDegInSign(pm.degree)}`}
            onMouseEnter={() => setHoveredSignIndex(pm.sign.index)}
            onMouseLeave={() => setHoveredSignIndex(null)}
            onFocus={() => setHoveredSignIndex(pm.sign.index)}
            onBlur={() => setHoveredSignIndex(null)}
            onClick={() => onSelectSign(pm.sign.index)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectSign(pm.sign.index);
              }
            }}
            className="cursor-pointer outline-none"
          >
            {/* Radial degree indicator needle */}
            <line
              x1={pm.cx}
              y1={pm.cy}
              x2={pm.tickX2}
              y2={pm.tickY2}
              stroke={pm.color}
              strokeOpacity="0.58"
              strokeWidth="1.2"
              strokeDasharray="2 3"
            />
            <circle cx={pm.tickX1} cy={pm.tickY1} r="2.6" fill={pm.color} />

            {/* Pulsing Outer Aura Ring (concentric SVG r animation) */}
            <motion.circle
              cx={pm.cx}
              cy={pm.cy}
              fill={pm.glow}
              initial={{ r: 17, opacity: 0.38 }}
              animate={
                prefersReducedMotion
                  ? { r: 18, opacity: 0.42 }
                  : {
                      r: [16, 23, 16],
                      opacity: [0.24, 0.58, 0.24],
                    }
              }
              transition={{
                duration: 3.1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Crisp Planet Medallion */}
            <circle
              cx={pm.cx}
              cy={pm.cy}
              r="14.5"
              fill="#090D24"
              stroke={pm.color}
              strokeWidth="1.9"
              filter={`url(#${uid}-planetGlow)`}
            />
            <text
              x={pm.cx}
              y={pm.cy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="14"
              fontWeight="700"
              fill={pm.color}
            >
              {pm.glyph}
            </text>
          </g>
        ))}

        {/* Compact ASC / DSC / MC / IC Cardinal Angle Badges */}
        <g fontSize="9.5" fontWeight="700" letterSpacing="0.08em">
          <rect
            x="3"
            y="290"
            width="30"
            height="19"
            rx="9.5"
            fill="#070A1C"
            stroke="#2DD4BF"
            strokeOpacity="0.65"
            strokeWidth="1"
          />
          <text x="18" y="300" textAnchor="middle" dominantBaseline="central" fill="#2DD4BF">
            ASC
          </text>

          <rect
            x="567"
            y="290"
            width="30"
            height="19"
            rx="9.5"
            fill="#070A1C"
            stroke="#E8C574"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <text x="582" y="300" textAnchor="middle" dominantBaseline="central" fill="#E8C574">
            DSC
          </text>

          <rect
            x="285"
            y="2"
            width="30"
            height="18"
            rx="9"
            fill="#070A1C"
            stroke="#E8C574"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text x="300" y="11.5" textAnchor="middle" dominantBaseline="central" fill="#F7E3A8">
            MC
          </text>

          <rect
            x="285"
            y="580"
            width="30"
            height="18"
            rx="9"
            fill="#070A1C"
            stroke="#E8C574"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          <text x="300" y="589.5" textAnchor="middle" dominantBaseline="central" fill="#94A3B8">
            IC
          </text>
        </g>
      </svg>

      {/* Aspect Chords Readout Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#E8C574]/18 bg-[#090D24]/65 px-3.5 py-2 text-[11px] text-slate-300">
        {aspectChords.map((ch) => (
          <span
            key={ch.id}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B0F29]/85 px-2.5 py-0.5"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: ch.color }}
            />
            <span>{ch.label}</span>
          </span>
        ))}
      </div>

      {/* Fixed-Min-Height Interactive Sector Info Readout (Zero Layout Jump) */}
      <div className="mt-2.5 min-h-[128px]">
        {inspectedSign ? (
          <motion.div
            key={inspectedSign.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.55 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16 }}
            className="rounded-2xl border border-[#E8C574]/35 bg-[#090D24]/90 px-4 py-3 shadow-[0_12px_32px_rgba(3,4,10,0.85)] backdrop-blur-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8C574]/40 bg-[#141942] font-serif text-lg text-[#FFF2C6]">
                  {toTextGlyph(inspectedSign.symbol)}
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-[#FFF2C6]">
                    {inspectedSign.nameVi}{" "}
                    <span className="font-sans text-xs font-normal text-slate-400">
                      ({inspectedSign.nameEn} • Cung {inspectedHouseNumber})
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Chủ tinh:{" "}
                    <span className="text-slate-200">{inspectedSign.rulingPlanet}</span> • Tính
                    chất: <span className="text-slate-200">{inspectedSign.modality}</span>
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${ELEMENT_SECTOR_STYLE[inspectedSign.element].badge}`}
              >
                Nguyên tố {inspectedSign.element}
              </span>
            </div>

            {inspectedPlacements.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {inspectedPlacements.map((pm) => (
                  <span
                    key={pm.id}
                    className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      borderColor: `${pm.color}66`,
                      color: pm.color,
                      backgroundColor: "rgba(11, 15, 41, 0.85)",
                    }}
                  >
                    <span>{pm.glyph}</span>
                    <span>
                      {pm.short} {formatDegInSign(pm.degree)}
                    </span>
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {inspectedSign.traits.map((trait) => (
                <span
                  key={trait}
                  className="rounded-full border border-[#E8C574]/22 bg-[#0B0F29] px-2.5 py-0.5 text-[11px] text-[#F7E3A8]"
                >
                  {trait}
                </span>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="flex min-h-[128px] items-center justify-center rounded-2xl border border-[#E8C574]/18 bg-[#090D24]/70 px-4 py-3 text-center text-xs text-slate-400">
            Chạm hoặc di chuột vào bất kỳ cung hoàng đạo nào trên vòng tròn để xem chi tiết
            nguyên tố, chủ tinh và vị trí hành tinh.
          </div>
        )}
      </div>
    </div>
  );
}

export default NatalChartWheelSVG;
