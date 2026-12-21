"use client";

import { useId } from "react";
import type { TarotCard } from "@/lib/tarot";

function round2(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const r = Math.round(n * 100) / 100;
  return r === 0 ? 0 : r;
}

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: round2(cx + r * Math.cos(rad)),
    y: round2(cy + r * Math.sin(rad)),
  };
}

function starPolygon(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  offsetDeg = -90
): string {
  const coords: string[] = [];
  const step = 180 / points;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const pt = polar(cx, cy, r, offsetDeg + i * step);
    coords.push(`${pt.x},${pt.y}`);
  }
  return coords.join(" ");
}

// Deterministic decorative geometry for card back (zero SSR/CSR drift)
const BACK_OUTER_DOTS = Array.from({ length: 24 }, (_, idx) => {
  const pt = polar(120, 200, 74, idx * 15);
  return { id: idx, cx: pt.x, cy: pt.y, major: idx % 3 === 0 };
});

const BACK_INNER_RAYS = Array.from({ length: 12 }, (_, idx) => {
  const p1 = polar(120, 200, 22, idx * 30);
  const p2 = polar(120, 200, 62, idx * 30);
  return { id: idx, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, major: idx % 2 === 0 };
});

const BACK_SEED_PETALS = Array.from({ length: 6 }, (_, idx) => {
  const pt = polar(120, 200, 26, idx * 60 - 90);
  return { id: idx, cx: pt.x, cy: pt.y };
});

const BACK_DIAMOND_STAR = starPolygon(120, 200, 52, 16, 8, -90);
const BACK_MINI_STAR_TOP = starPolygon(120, 78, 9, 3.2, 4, -90);
const BACK_MINI_STAR_BOTTOM = starPolygon(120, 322, 9, 3.2, 4, -90);

export interface TarotCardBackSVGProps {
  className?: string;
}

export function TarotCardBackSVG({ className = "h-full w-full" }: TarotCardBackSVGProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 240 400"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Mặt sau lá bài Tarot Ẩn Chính"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="50%" r="72%">
          <stop offset="0%" stopColor="#1B1648" />
          <stop offset="48%" stopColor="#0D1030" />
          <stop offset="100%" stopColor="#050716" />
        </radialGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF2C6" />
          <stop offset="45%" stopColor="#E8C574" />
          <stop offset="100%" stopColor="#B8903D" />
        </linearGradient>
        <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E8C574" stopOpacity="0.34" />
          <stop offset="50%" stopColor="#A855F7" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Deep Indigo Base Card */}
      <rect x="2" y="2" width="236" height="396" rx="18" fill={`url(#${uid}-bg)`} />

      {/* Ambient Mystical Core Glow */}
      <circle cx="120" cy="200" r="96" fill={`url(#${uid}-halo)`} />

      {/* Outer Ornate Gold-Foil Borders */}
      <rect
        x="4"
        y="4"
        width="232"
        height="392"
        rx="16"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.6"
        strokeOpacity="0.82"
      />
      <rect
        x="12"
        y="12"
        width="216"
        height="376"
        rx="11"
        stroke="#E8C574"
        strokeWidth="0.9"
        strokeOpacity="0.48"
      />
      <rect
        x="18"
        y="18"
        width="204"
        height="364"
        rx="8"
        stroke="#A855F7"
        strokeWidth="0.65"
        strokeOpacity="0.35"
        strokeDasharray="3 5"
      />

      {/* Corner Celestial Filigree Arcs & Diamonds */}
      {[
        { cx: 24, cy: 24, d: "M18 42 Q22 22 42 18" },
        { cx: 216, cy: 24, d: "M222 42 Q218 22 198 18" },
        { cx: 24, cy: 376, d: "M18 358 Q22 378 42 382" },
        { cx: 216, cy: 376, d: "M222 358 Q218 378 198 382" },
      ].map((c, idx) => (
        <g key={idx}>
          <path d={c.d} stroke="#E8C574" strokeWidth="1" strokeOpacity="0.7" />
          <circle cx={c.cx} cy={c.cy} r="2.2" fill="#F7E3A8" fillOpacity="0.85" />
        </g>
      ))}

      {/* Vertical Celestial Axis Line */}
      <line
        x1="120"
        y1="30"
        x2="120"
        y2="370"
        stroke="#E8C574"
        strokeWidth="0.65"
        strokeOpacity="0.28"
        strokeDasharray="2 5"
      />
      <line
        x1="34"
        y1="200"
        x2="206"
        y2="200"
        stroke="#E8C574"
        strokeWidth="0.65"
        strokeOpacity="0.28"
        strokeDasharray="2 5"
      />

      {/* Mirrored Top & Bottom Sacred Crescent Moons */}
      <path
        d="M104 54 A20 20 0 0 0 136 54 A15 15 0 0 1 104 54 Z"
        fill="#E8C574"
        fillOpacity="0.85"
      />
      <path
        d="M104 346 A20 20 0 0 1 136 346 A15 15 0 0 0 104 346 Z"
        fill="#E8C574"
        fillOpacity="0.85"
      />

      {/* Top & Bottom 4-Point Guiding Stars */}
      <polygon points={BACK_MINI_STAR_TOP} fill="#F7E3A8" fillOpacity="0.9" />
      <polygon points={BACK_MINI_STAR_BOTTOM} fill="#F7E3A8" fillOpacity="0.9" />

      {/* Arched Inner Cathedral Pillars */}
      <path
        d="M36 98 C36 48 80 34 120 34 C160 34 204 48 204 98 L204 302 C204 352 160 366 120 366 C80 366 36 352 36 302 Z"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1"
        strokeOpacity="0.45"
      />

      {/* Central Astrolabe & Seed of Life Medallion */}
      <circle
        cx="120"
        cy="200"
        r="82"
        stroke="#E8C574"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <circle
        cx="120"
        cy="200"
        r="66"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.2"
        strokeOpacity="0.72"
      />
      <circle
        cx="120"
        cy="200"
        r="52"
        stroke="#A855F7"
        strokeWidth="0.9"
        strokeOpacity="0.52"
        strokeDasharray="4 4"
      />

      {BACK_OUTER_DOTS.map((d) => (
        <circle
          key={d.id}
          cx={d.cx}
          cy={d.cy}
          r={d.major ? 2.1 : 1.1}
          fill={d.major ? "#FFF2C6" : "#E8C574"}
          fillOpacity={d.major ? 0.9 : 0.55}
        />
      ))}

      {BACK_INNER_RAYS.map((r) => (
        <line
          key={r.id}
          x1={r.x1}
          y1={r.y1}
          x2={r.x2}
          y2={r.y2}
          stroke={r.major ? "#F7E3A8" : "#A855F7"}
          strokeWidth={r.major ? 0.9 : 0.65}
          strokeOpacity={r.major ? 0.52 : 0.36}
        />
      ))}

      {/* Seed of Life Sacred Geometry Rings */}
      {BACK_SEED_PETALS.map((p) => (
        <circle
          key={p.id}
          cx={p.cx}
          cy={p.cy}
          r="26"
          stroke="#E8C574"
          strokeWidth="0.75"
          strokeOpacity="0.42"
        />
      ))}

      {/* 8-Point Celestial Starburst */}
      <polygon
        points={BACK_DIAMOND_STAR}
        fill="#E8C574"
        fillOpacity="0.12"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.15"
      />

      {/* Luminous Eye / Core Star */}
      <circle
        cx="120"
        cy="200"
        r="16"
        fill="#0B0F29"
        stroke="#F7E3A8"
        strokeWidth="1.2"
      />
      <circle cx="120" cy="200" r="8" fill="#E8C574" fillOpacity="0.22" stroke="#F7E3A8" strokeWidth="0.9" />
      <circle cx="120" cy="200" r="3" fill="#FFF2C6" />

      {/* Symmetrical Constellation Accents */}
      {[
        { x: 56, y: 120 },
        { x: 184, y: 120 },
        { x: 56, y: 280 },
        { x: 184, y: 280 },
        { x: 76, y: 66 },
        { x: 164, y: 66 },
        { x: 76, y: 334 },
        { x: 164, y: 334 },
      ].map((s, idx) => (
        <circle key={idx} cx={s.x} cy={s.y} r="1.4" fill="#F7E3A8" fillOpacity="0.72" />
      ))}
    </svg>
  );
}

// ============================================================================
// 22 Bespoke Major Arcana Celestial Line-Art Illustrations
// ============================================================================

const WHEEL_SPOKES_8 = Array.from({ length: 8 }, (_, idx) => {
  const p1 = polar(100, 120, 18, idx * 45);
  const p2 = polar(100, 120, 62, idx * 45);
  const dot = polar(100, 120, 62, idx * 45);
  return { id: idx, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, cx: dot.x, cy: dot.y };
});

const SUN_RAYS_16 = Array.from({ length: 16 }, (_, idx) => {
  const angle = idx * 22.5 - 90;
  const isLong = idx % 2 === 0;
  const p1 = polar(100, 108, 34, angle);
  const p2 = polar(100, 108, isLong ? 68 : 54, angle);
  return { id: idx, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, isLong };
});

const CROWN_STARS_12 = Array.from({ length: 12 }, (_, idx) => {
  const angle = -165 + idx * (150 / 11);
  const pt = polar(100, 118, 66, angle);
  return { id: idx, cx: pt.x, cy: pt.y, big: idx === 5 || idx === 6 };
});

function regularPolygon(
  cx: number,
  cy: number,
  r: number,
  sides: number,
  offsetDeg = -90
): string {
  const step = 360 / sides;
  return Array.from({ length: sides }, (_, i) => {
    const pt = polar(cx, cy, r, offsetDeg + i * step);
    return `${pt.x},${pt.y}`;
  }).join(" ");
}

const STAR_8_POINTS = starPolygon(100, 96, 46, 13, 8, -90);
const STAR_8_INNER = starPolygon(100, 96, 26, 9, 8, -67.5);
const HERMIT_HEX_A = regularPolygon(100, 122, 17, 3, -90);
const HERMIT_HEX_B = regularPolygon(100, 122, 17, 3, 90);
const PENTAGRAM_INV = [0, 2, 4, 1, 3]
  .map((k) => {
    const pt = polar(100, 104, 34, 90 + k * 72);
    return `${pt.x},${pt.y}`;
  })
  .join(" ");

function renderSymbolArtwork(symbolType: string, accent: string, goldId: string) {
  const goldStroke = `url(#${goldId})`;

  switch (symbolType) {
    case "cliff-star": // 0 - The Fool
      return (
        <g>
          {/* Radiant Rising Sun */}
          <circle cx="144" cy="64" r="18" stroke={goldStroke} strokeWidth="1.5" fill={accent} fillOpacity="0.14" />
          <circle cx="144" cy="64" r="9" fill="#FFF2C6" fillOpacity="0.8" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
            const p1 = polar(144, 64, 22, a);
            const p2 = polar(144, 64, 30, a);
            return (
              <line key={a} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#F7E3A8" strokeWidth="1" strokeOpacity="0.7" />
            );
          })}
          {/* Guiding Star & Leap Arc */}
          <polygon points={starPolygon(66, 72, 14, 4.5, 4, -90)} fill="#FFF2C6" stroke={goldStroke} strokeWidth="0.8" />
          <path d="M58 148 Q98 68 156 122" stroke="#A855F7" strokeWidth="1.3" strokeDasharray="4 4" />
          <circle cx="105" cy="96" r="4" fill="#FFF2C6" />
          {/* Cliff Precipice & Stylized Feather/Rose */}
          <path d="M24 218 L48 164 L76 154 L94 176 L108 218 Z" stroke={goldStroke} strokeWidth="1.4" fill="#13173D" fillOpacity="0.8" />
          <path d="M114 218 L142 182 L176 218" stroke="#A855F7" strokeWidth="1" strokeOpacity="0.55" />
          <path d="M68 152 C74 134 86 126 98 122 C94 134 84 146 68 152 Z" fill={accent} fillOpacity="0.25" stroke={goldStroke} strokeWidth="1.2" />
          {/* Celestial Horizons */}
          <path d="M36 196 Q100 184 168 198" stroke="#E8C574" strokeWidth="0.75" strokeOpacity="0.35" />
        </g>
      );

    case "infinity-wand": // I - The Magician
      return (
        <g>
          {/* Glowing Lemniscate Infinity Halo */}
          <path
            d="M100 66 C86 50 64 52 64 66 C64 80 86 82 100 66 C114 50 136 52 136 66 C136 80 114 82 100 66 Z"
            stroke={goldStroke}
            strokeWidth="2"
            fill={accent}
            fillOpacity="0.1"
          />
          {/* Double-ended Celestial Wand */}
          <line x1="100" y1="86" x2="100" y2="196" stroke={goldStroke} strokeWidth="2.4" strokeLinecap="round" />
          <polygon points={starPolygon(100, 86, 13, 4.5, 4, -90)} fill="#FFF2C6" />
          <polygon points={starPolygon(100, 196, 10, 3.5, 4, -90)} fill="#E8C574" />
          {/* Concentric Spell Rings */}
          <circle cx="100" cy="140" r="46" stroke="#A855F7" strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.7" />
          <circle cx="100" cy="140" r="30" stroke={goldStroke} strokeWidth="0.9" strokeOpacity="0.65" />
          {/* Four Alchemical Elemental Symbols */}
          <polygon points="50,118 58,104 66,118" stroke="#F7E3A8" strokeWidth="1.2" fill="none" />
          <polygon points="134,104 142,118 150,104" stroke="#67E8F9" strokeWidth="1.2" fill="none" />
          <circle cx="58" cy="170" r="8" stroke="#E8C574" strokeWidth="1.2" />
          <polygon points={starPolygon(58, 170, 7, 2.8, 5, -90)} stroke="#E8C574" strokeWidth="0.8" fill="none" />
          <path d="M134 166 L150 166 M142 158 L142 178" stroke="#C084FC" strokeWidth="1.3" />
        </g>
      );

    case "crescent-veil": // II - The High Priestess
      return (
        <g>
          {/* Twin Temple Pillars */}
          <rect x="34" y="64" width="18" height="142" rx="3" stroke={goldStroke} strokeWidth="1.3" fill="#0B0F29" fillOpacity="0.8" />
          <rect x="148" y="64" width="18" height="142" rx="3" stroke={goldStroke} strokeWidth="1.3" fill="#1C194B" fillOpacity="0.75" />
          <line x1="30" y1="64" x2="56" y2="64" stroke="#F7E3A8" strokeWidth="1.8" />
          <line x1="144" y1="64" x2="170" y2="64" stroke="#F7E3A8" strokeWidth="1.8" />
          {/* Triple Moon Crown */}
          <circle cx="100" cy="80" r="14" stroke={goldStroke} strokeWidth="1.6" fill={accent} fillOpacity="0.18" />
          <path d="M80 68 A13 13 0 0 0 80 92 A9 9 0 0 1 80 68 Z" fill="#F7E3A8" fillOpacity="0.88" />
          <path d="M120 68 A13 13 0 0 1 120 92 A9 9 0 0 0 120 68 Z" fill="#F7E3A8" fillOpacity="0.88" />
          {/* Sacred Veil & Mystical Eye */}
          <path d="M52 106 Q100 128 148 106" stroke="#A855F7" strokeWidth="1.1" strokeOpacity="0.7" />
          <path d="M52 106 L52 184 Q100 168 148 184 L148 106" stroke={goldStroke} strokeWidth="0.9" strokeDasharray="3 4" fill="#A855F7" fillOpacity="0.06" />
          <path d="M74 142 Q100 122 126 142 Q100 162 74 142 Z" stroke={goldStroke} strokeWidth="1.4" fill="#0B0F29" />
          <circle cx="100" cy="142" r="6" fill="#818CF8" fillOpacity="0.75" stroke="#FFF2C6" strokeWidth="1" />
          {/* Bottom Crescent Boat & Water Ripples */}
          <path d="M76 184 A26 26 0 0 0 124 184 A21 21 0 0 1 76 184 Z" fill={goldStroke} />
          <path d="M44 206 Q72 200 100 206 T156 206" stroke="#818CF8" strokeWidth="1" strokeOpacity="0.65" />
        </g>
      );

    case "venus-crown": // III - The Empress
      return (
        <g>
          {/* 12-Star Celestial Crown Arc */}
          <path d="M38 108 A66 66 0 0 1 162 108" stroke={goldStroke} strokeWidth="1" strokeDasharray="2 4" strokeOpacity="0.65" />
          {CROWN_STARS_12.map((s) => (
            <circle
              key={s.id}
              cx={s.cx}
              cy={s.cy}
              r={s.big ? 3.2 : 2}
              fill={s.big ? "#FFF2C6" : "#E8C574"}
              fillOpacity={s.big ? 0.95 : 0.78}
            />
          ))}
          {/* Radiant Venus Emblem */}
          <circle cx="100" cy="116" r="28" stroke={goldStroke} strokeWidth="2.2" fill={accent} fillOpacity="0.14" />
          <circle cx="100" cy="116" r="19" stroke="#F7E3A8" strokeWidth="0.9" strokeOpacity="0.55" />
          <line x1="100" y1="144" x2="100" y2="196" stroke={goldStroke} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="80" y1="172" x2="120" y2="172" stroke={goldStroke} strokeWidth="2.2" strokeLinecap="round" />
          {/* Botanical Laurel & Abundance Petals */}
          <path d="M52 166 C42 132 54 102 72 86" stroke="#34D399" strokeWidth="1.3" strokeOpacity="0.75" />
          <path d="M148 166 C158 132 146 102 128 86" stroke="#34D399" strokeWidth="1.3" strokeOpacity="0.75" />
          <path d="M62 184 Q100 198 138 184" stroke={goldStroke} strokeWidth="1.1" strokeOpacity="0.7" />
          <polygon points={starPolygon(100, 116, 12, 4.5, 6, -90)} fill="#FFF2C6" fillOpacity="0.85" />
        </g>
      );

    case "solar-throne": // IV - The Emperor
      return (
        <g>
          {/* Solar Crown & Aries Ram Horns */}
          <path d="M68 92 C52 72 72 52 88 70 C94 76 96 86 100 96 C104 86 106 76 112 70 C128 52 148 72 132 92" stroke={goldStroke} strokeWidth="2" strokeLinecap="round" fill="none" />
          <polygon points="82,56 92,70 100,50 108,70 118,56 114,76 86,76" stroke={goldStroke} strokeWidth="1.3" fill={accent} fillOpacity="0.2" />
          {/* Geometric Imperial Throne Structure */}
          <rect x="52" y="106" width="96" height="90" rx="4" stroke={goldStroke} strokeWidth="1.6" fill="#13163A" fillOpacity="0.7" />
          <rect x="64" y="118" width="72" height="66" rx="2" stroke="#F7E3A8" strokeWidth="0.9" strokeOpacity="0.5" />
          {/* Ankh Scepter & Imperial Orb */}
          <circle cx="100" cy="136" r="12" stroke={goldStroke} strokeWidth="2" fill={accent} fillOpacity="0.2" />
          <line x1="100" y1="148" x2="100" y2="180" stroke={goldStroke} strokeWidth="2.2" />
          <line x1="86" y1="160" x2="114" y2="160" stroke={goldStroke} strokeWidth="2.2" />
          {/* Corner Power Pillars */}
          <line x1="40" y1="196" x2="160" y2="196" stroke={goldStroke} strokeWidth="2.2" />
          <line x1="48" y1="204" x2="152" y2="204" stroke="#F7E3A8" strokeWidth="1" strokeOpacity="0.6" />
        </g>
      );

    case "sacred-keys": // V - The Hierophant
      return (
        <g>
          {/* Triple Sacred Crown / Tiara */}
          <path d="M100 44 L126 88 L74 88 Z" stroke={goldStroke} strokeWidth="1.4" fill={accent} fillOpacity="0.16" />
          <line x1="80" y1="74" x2="120" y2="74" stroke={goldStroke} strokeWidth="1.6" />
          <line x1="86" y1="62" x2="114" y2="62" stroke={goldStroke} strokeWidth="1.4" />
          <circle cx="100" cy="40" r="4" fill="#FFF2C6" />
          {/* Crossed Sacred Keys of Knowledge */}
          <g transform="rotate(36 100 144)">
            <circle cx="100" cy="100" r="14" stroke={goldStroke} strokeWidth="2" fill="#0B0F29" />
            <circle cx="100" cy="100" r="6" stroke="#F7E3A8" strokeWidth="1" />
            <line x1="100" y1="114" x2="100" y2="192" stroke={goldStroke} strokeWidth="2.2" />
            <path d="M100 176 L112 176 M100 186 L110 186" stroke={goldStroke} strokeWidth="2" strokeLinecap="round" />
          </g>
          <g transform="rotate(-36 100 144)">
            <circle cx="100" cy="100" r="14" stroke="#C084FC" strokeWidth="1.8" fill="#0B0F29" />
            <circle cx="100" cy="100" r="6" stroke="#E8C574" strokeWidth="1" />
            <line x1="100" y1="114" x2="100" y2="192" stroke="#C084FC" strokeWidth="2" />
            <path d="M100 176 L88 176 M100 186 L90 186" stroke="#C084FC" strokeWidth="1.8" strokeLinecap="round" />
          </g>
          {/* Central Halo Ring */}
          <circle cx="100" cy="144" r="44" stroke={goldStroke} strokeWidth="0.9" strokeDasharray="3 5" strokeOpacity="0.6" />
        </g>
      );

    case "twin-stars": // VI - The Lovers
      return (
        <g>
          {/* Radiant Angelic Sunburst Overhead */}
          <circle cx="100" cy="64" r="18" fill={accent} fillOpacity="0.18" stroke={goldStroke} strokeWidth="1.5" />
          <polygon points={starPolygon(100, 64, 24, 9, 8, -90)} stroke={goldStroke} strokeWidth="0.9" fill="none" />
          {/* Twin Orbiting Celestial Spheres (Vesica Piscis Union) */}
          <circle cx="76" cy="134" r="34" stroke={goldStroke} strokeWidth="1.6" fill="#F7E3A8" fillOpacity="0.06" />
          <circle cx="124" cy="134" r="34" stroke="#EC4899" strokeWidth="1.6" fill="#EC4899" fillOpacity="0.08" />
          <polygon points={starPolygon(66, 134, 11, 3.8, 4, -90)} fill="#FFF2C6" />
          <polygon points={starPolygon(134, 134, 11, 3.8, 4, -90)} fill="#F472B6" />
          {/* Heart Diamond Union Center */}
          <polygon points="100,118 110,134 100,150 90,134" fill={accent} fillOpacity="0.35" stroke="#FFF2C6" strokeWidth="1.2" />
          {/* Harmonic Ribbon Arcs */}
          <path d="M48 188 Q100 162 152 188" stroke={goldStroke} strokeWidth="1.4" />
          <path d="M62 198 Q100 178 138 198" stroke="#EC4899" strokeWidth="1" strokeOpacity="0.7" />
        </g>
      );

    case "chariot-crescent": // VII - The Chariot
      return (
        <g>
          {/* Starry Canopy */}
          <path d="M44 82 Q100 46 156 82" stroke={goldStroke} strokeWidth="1.6" fill="#1E1B4B" fillOpacity="0.55" />
          <line x1="50" y1="82" x2="50" y2="152" stroke={goldStroke} strokeWidth="1.2" />
          <line x1="150" y1="82" x2="150" y2="152" stroke={goldStroke} strokeWidth="1.2" />
          <polygon points={starPolygon(100, 62, 10, 3.5, 8, -90)} fill="#FFF2C6" />
          {/* Armored Crest & Winged Solar Disk */}
          <polygon points="100,92 132,108 124,154 100,168 76,154 68,108" stroke={goldStroke} strokeWidth="1.6" fill={accent} fillOpacity="0.14" />
          <path d="M62 118 Q100 104 138 118" stroke="#38BDF8" strokeWidth="1.4" />
          <circle cx="100" cy="126" r="10" stroke="#FFF2C6" strokeWidth="1.3" />
          {/* Twin Opposing Crescent Wheels */}
          <circle cx="52" cy="180" r="18" stroke={goldStroke} strokeWidth="1.8" fill="#0B0F29" />
          <circle cx="52" cy="180" r="6" fill="#E8C574" />
          <circle cx="148" cy="180" r="18" stroke="#38BDF8" strokeWidth="1.8" fill="#0B0F29" />
          <circle cx="148" cy="180" r="6" fill="#38BDF8" />
          <line x1="70" y1="180" x2="130" y2="180" stroke={goldStroke} strokeWidth="1.8" />
        </g>
      );

    case "lion-infinity": // VIII - Strength
      return (
        <g>
          {/* Crowned Infinity Lemniscate */}
          <path
            d="M100 62 C86 48 66 50 66 62 C66 74 86 76 100 62 C114 48 134 50 134 62 C134 74 114 76 100 62 Z"
            stroke={goldStroke}
            strokeWidth="2"
            fill={accent}
            fillOpacity="0.14"
          />
          {/* Geometric Solar Lion Mane Starburst */}
          <polygon points={starPolygon(100, 136, 56, 38, 12, -90)} stroke={goldStroke} strokeWidth="1.4" fill={accent} fillOpacity="0.12" />
          <circle cx="100" cy="136" r="34" stroke="#F7E3A8" strokeWidth="1.2" fill="#0B0F29" fillOpacity="0.82" />
          {/* Stylized Geometric Lion Visage */}
          <polygon points="100,114 122,130 114,158 100,166 86,158 78,130" stroke={goldStroke} strokeWidth="1.5" fill="#1C194B" fillOpacity="0.6" />
          <line x1="88" y1="132" x2="96" y2="136" stroke="#FFF2C6" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="112" y1="132" x2="104" y2="136" stroke="#FFF2C6" strokeWidth="1.6" strokeLinecap="round" />
          <polygon points="95,146 105,146 100,153" fill="#E8C574" />
          <path d="M74 196 Q100 184 126 196" stroke={goldStroke} strokeWidth="1.1" strokeOpacity="0.65" />
        </g>
      );

    case "lantern-star": // IX - The Hermit
      return (
        <g>
          {/* Hanging Hook & Chain */}
          <line x1="100" y1="40" x2="100" y2="74" stroke={goldStroke} strokeWidth="1.6" />
          <circle cx="100" cy="74" r="5" stroke={goldStroke} strokeWidth="1.4" />
          {/* Gothic Hexagonal Lantern Frame */}
          <path d="M76 86 L100 74 L124 86 L132 152 L100 168 L68 152 Z" stroke={goldStroke} strokeWidth="1.8" fill="#0B0F29" fillOpacity="0.85" />
          <line x1="76" y1="86" x2="124" y2="86" stroke="#F7E3A8" strokeWidth="1.2" />
          <line x1="68" y1="152" x2="132" y2="152" stroke="#F7E3A8" strokeWidth="1.2" />
          {/* Blazing 6-Point Star Inside Lantern */}
          <circle cx="100" cy="122" r="26" fill="#F7E3A8" fillOpacity="0.16" />
          <polygon points={HERMIT_HEX_A} stroke="#FFF2C6" strokeWidth="1.4" fill="#E8C574" fillOpacity="0.24" />
          <polygon points={HERMIT_HEX_B} stroke="#FFF2C6" strokeWidth="1.4" fill="#E8C574" fillOpacity="0.24" />
          <circle cx="100" cy="122" r="4" fill="#FFF2C6" />
          {/* Radiating Light Beams & Mountain Ridge */}
          {[20, 45, 135, 160, 200, 340].map((a) => {
            const p1 = polar(100, 122, 34, a);
            const p2 = polar(100, 122, 58, a);
            return (
              <line key={a} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#F7E3A8" strokeWidth="0.9" strokeOpacity="0.48" strokeDasharray="3 4" />
            );
          })}
          <path d="M26 212 L64 176 L92 198 L128 172 L174 212" stroke="#94A3B8" strokeWidth="1.4" strokeOpacity="0.7" fill="none" />
        </g>
      );

    case "wheel-destiny": // X - Wheel of Fortune
      return (
        <g>
          {/* Grand Astrolabe Wheel */}
          <circle cx="100" cy="120" r="64" stroke={goldStroke} strokeWidth="2" fill={accent} fillOpacity="0.08" />
          <circle cx="100" cy="120" r="50" stroke="#F7E3A8" strokeWidth="1.1" strokeOpacity="0.7" />
          <circle cx="100" cy="120" r="18" stroke={goldStroke} strokeWidth="1.6" fill="#0B0F29" />
          <circle cx="100" cy="120" r="6" fill="#FFF2C6" />
          {WHEEL_SPOKES_8.map((sp) => (
            <g key={sp.id}>
              <line x1={sp.x1} y1={sp.y1} x2={sp.x2} y2={sp.y2} stroke={goldStroke} strokeWidth="1.2" />
              <circle cx={sp.cx} cy={sp.cy} r="3" fill="#FFF2C6" />
            </g>
          ))}
          {/* Corner Cardinal Star Emblems */}
          {[
            { x: 42, y: 54 },
            { x: 158, y: 54 },
            { x: 42, y: 186 },
            { x: 158, y: 186 },
          ].map((c, idx) => (
            <polygon
              key={idx}
              points={starPolygon(c.x, c.y, 9, 3, 4, -90)}
              fill="#C084FC"
              fillOpacity="0.8"
              stroke="#FFF2C6"
              strokeWidth="0.7"
            />
          ))}
        </g>
      );

    case "scales-sword": // XI - Justice
      return (
        <g>
          {/* Upright Double-Edged Sword of Truth */}
          <line x1="100" y1="42" x2="100" y2="198" stroke={goldStroke} strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="100,38 106,56 100,152 94,56" fill="#F7E3A8" fillOpacity="0.18" stroke={goldStroke} strokeWidth="1.2" />
          <line x1="76" y1="164" x2="124" y2="164" stroke={goldStroke} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="100" cy="200" r="5" fill="#E8C574" />
          {/* Balanced Beam & Scales */}
          <line x1="42" y1="92" x2="158" y2="92" stroke={goldStroke} strokeWidth="2" strokeLinecap="round" />
          <circle cx="100" cy="92" r="6" fill="#0B0F29" stroke="#FFF2C6" strokeWidth="1.5" />
          {/* Left Pan */}
          <line x1="46" y1="92" x2="34" y2="132" stroke="#60A5FA" strokeWidth="1.1" />
          <line x1="46" y1="92" x2="58" y2="132" stroke="#60A5FA" strokeWidth="1.1" />
          <path d="M28 132 A18 14 0 0 0 64 132 Z" stroke={goldStroke} strokeWidth="1.5" fill={accent} fillOpacity="0.18" />
          {/* Right Pan */}
          <line x1="154" y1="92" x2="142" y2="132" stroke="#60A5FA" strokeWidth="1.1" />
          <line x1="154" y1="92" x2="166" y2="132" stroke="#60A5FA" strokeWidth="1.1" />
          <path d="M136 132 A18 14 0 0 0 172 132 Z" stroke={goldStroke} strokeWidth="1.5" fill={accent} fillOpacity="0.18" />
        </g>
      );

    case "halo-tree": // XII - The Hanged Man
      return (
        <g>
          {/* Living Tau Cross Tree */}
          <line x1="38" y1="68" x2="162" y2="68" stroke={goldStroke} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="100" y1="68" x2="100" y2="158" stroke={goldStroke} strokeWidth="1.8" strokeDasharray="3 3" />
          {/* Delicate Sprouting Branches */}
          <path d="M48 68 C40 54 32 52 28 46 M60 68 C58 54 66 48 72 44" stroke="#2DD4BF" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M152 68 C160 54 168 52 172 46 M140 68 C142 54 134 48 128 44" stroke="#2DD4BF" strokeWidth="1.3" strokeLinecap="round" />
          {/* Suspended Inverted Triangle & Illuminated Halo */}
          <polygon points="74,98 126,98 100,152" stroke={goldStroke} strokeWidth="1.5" fill={accent} fillOpacity="0.12" />
          <circle cx="100" cy="172" r="24" stroke={goldStroke} strokeWidth="1.6" fill="#2DD4BF" fillOpacity="0.14" />
          <polygon points={starPolygon(100, 172, 20, 6, 8, -90)} stroke="#FFF2C6" strokeWidth="1" fill="#F7E3A8" fillOpacity="0.3" />
          <circle cx="100" cy="172" r="5" fill="#FFF2C6" />
        </g>
      );

    case "eclipse-rose": // XIII - Death
      return (
        <g>
          {/* Total Solar Eclipse Corona */}
          <circle cx="100" cy="86" r="38" fill="#C084FC" fillOpacity="0.16" />
          <circle cx="100" cy="86" r="28" stroke={goldStroke} strokeWidth="1.8" fill="#050716" />
          <path d="M100 58 A28 28 0 0 1 128 86" stroke="#FFF2C6" strokeWidth="2.4" strokeLinecap="round" />
          {/* Mystic Five-Petal White-Gold Rose of Rebirth */}
          {[0, 72, 144, 216, 288].map((a) => {
            const pt = polar(100, 152, 15, a - 90);
            return (
              <circle key={a} cx={pt.x} cy={pt.y} r="13" stroke={goldStroke} strokeWidth="1.3" fill={accent} fillOpacity="0.12" />
            );
          })}
          <circle cx="100" cy="152" r="8" fill="#0B0F29" stroke="#FFF2C6" strokeWidth="1.4" />
          <circle cx="100" cy="152" r="3" fill="#FFF2C6" />
          {/* Rising Dawn Horizon Lines */}
          <line x1="36" y1="196" x2="164" y2="196" stroke={goldStroke} strokeWidth="1.2" strokeOpacity="0.7" />
          <line x1="56" y1="205" x2="144" y2="205" stroke="#C084FC" strokeWidth="0.9" strokeOpacity="0.55" />
        </g>
      );

    case "chalice-flow": // XIV - Temperance
      return (
        <g>
          {/* Alchemical Triangle-in-Sun Crest */}
          <circle cx="100" cy="64" r="18" stroke={goldStroke} strokeWidth="1.2" fill={accent} fillOpacity="0.14" />
          <polygon points="100,50 113,73 87,73" stroke="#FFF2C6" strokeWidth="1.2" fill="none" />
          {/* Upper Left Golden Chalice */}
          <path d="M46 92 L76 92 C74 112 66 118 61 118 C56 118 48 112 46 92 Z" stroke={goldStroke} strokeWidth="1.6" fill="#E8C574" fillOpacity="0.18" />
          <line x1="61" y1="118" x2="61" y2="132" stroke={goldStroke} strokeWidth="1.6" />
          <line x1="52" y1="132" x2="70" y2="132" stroke={goldStroke} strokeWidth="1.6" />
          {/* Lower Right Golden Chalice */}
          <path d="M124 156 L154 156 C152 176 144 182 139 182 C134 182 126 176 124 156 Z" stroke={goldStroke} strokeWidth="1.6" fill="#38BDF8" fillOpacity="0.18" />
          <line x1="139" y1="182" x2="139" y2="196" stroke={goldStroke} strokeWidth="1.6" />
          <line x1="130" y1="196" x2="148" y2="196" stroke={goldStroke} strokeWidth="1.6" />
          {/* Flowing Luminous Starlight Stream Between Chalices */}
          <path d="M74 96 C112 96 86 156 126 158" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M76 102 C110 104 90 152 124 162" stroke="#FFF2C6" strokeWidth="1.2" strokeDasharray="3 4" fill="none" />
          <circle cx="100" cy="128" r="4" fill="#FFF2C6" />
        </g>
      );

    case "obsidian-chain": // XV - The Devil
      return (
        <g>
          {/* Obsidian Horned Crescent Crown */}
          <path d="M62 66 A42 36 0 0 0 138 66 A34 26 0 0 1 62 66 Z" fill={accent} fillOpacity="0.3" stroke={goldStroke} strokeWidth="1.4" />
          {/* Inverted Star Pentagram */}
          <circle cx="100" cy="108" r="38" stroke={goldStroke} strokeWidth="1.4" fill="#180D2B" fillOpacity="0.72" />
          <polygon points={PENTAGRAM_INV} stroke="#F43F5E" strokeWidth="1.5" fill={accent} fillOpacity="0.12" />
          <circle cx="100" cy="108" r="5" fill="#FFF2C6" />
          {/* Opening / Loosening Golden Chains (Freedom Within Reach) */}
          <rect x="44" y="168" width="26" height="14" rx="7" stroke={goldStroke} strokeWidth="1.8" />
          <rect x="66" y="174" width="26" height="14" rx="7" stroke="#F43F5E" strokeWidth="1.6" strokeDasharray="24 8" />
          <rect x="108" y="174" width="26" height="14" rx="7" stroke="#F43F5E" strokeWidth="1.6" strokeDasharray="24 8" />
          <rect x="130" y="168" width="26" height="14" rx="7" stroke={goldStroke} strokeWidth="1.8" />
          {/* Awakening Spark in Center Gap */}
          <polygon points={starPolygon(100, 180, 10, 3.2, 4, -90)} fill="#FFF2C6" />
        </g>
      );

    case "lightning-spire": // XVI - The Tower
      return (
        <g>
          {/* Crackling Celestial Lightning Bolt */}
          <polyline
            points="158,42 118,76 134,82 96,118"
            stroke="#FFF2C6"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <polyline
            points="158,42 118,76 134,82 96,118"
            stroke={accent}
            strokeWidth="5"
            strokeOpacity="0.28"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Dislodged Tilted Golden Crown */}
          <g transform="rotate(-22 86 78)">
            <polygon points="70,84 74,68 84,78 90,64 96,78 106,68 110,84" stroke={goldStroke} strokeWidth="1.4" fill="#E8C574" fillOpacity="0.24" />
          </g>
          {/* Gothic Stone Spire */}
          <path d="M76 206 L82 104 L118 104 L124 206 Z" stroke={goldStroke} strokeWidth="1.7" fill="#13163A" fillOpacity="0.8" />
          <rect x="94" y="128" width="12" height="22" rx="6" stroke="#F7E3A8" strokeWidth="1.2" fill="#EF4444" fillOpacity="0.25" />
          <line x1="70" y1="206" x2="130" y2="206" stroke={goldStroke} strokeWidth="2" />
          {/* Falling Awakening Sparks */}
          {[
            { x: 52, y: 122 },
            { x: 146, y: 128 },
            { x: 46, y: 162 },
            { x: 154, y: 168 },
          ].map((p, idx) => (
            <polygon key={idx} points={starPolygon(p.x, p.y, 6, 2, 4, -90)} fill="#F7E3A8" />
          ))}
        </g>
      );

    case "eight-star": // XVII - The Star
      return (
        <g>
          {/* Grand 8-Pointed Guiding Star */}
          <circle cx="100" cy="96" r="46" fill={accent} fillOpacity="0.12" />
          <polygon points={STAR_8_POINTS} stroke={goldStroke} strokeWidth="1.6" fill="#F7E3A8" fillOpacity="0.2" />
          <polygon points={STAR_8_INNER} stroke="#67E8F9" strokeWidth="1" fill="#FFF2C6" fillOpacity="0.45" />
          <circle cx="100" cy="96" r="5" fill="#FFF2C6" />
          {/* 7 Smaller Constellation Stars */}
          {[
            { x: 44, y: 66 },
            { x: 156, y: 66 },
            { x: 36, y: 112 },
            { x: 164, y: 112 },
            { x: 56, y: 148 },
            { x: 144, y: 148 },
            { x: 100, y: 154 },
          ].map((s, idx) => (
            <polygon key={idx} points={starPolygon(s.x, s.y, 7, 2.2, 4, -90)} fill="#67E8F9" fillOpacity="0.88" />
          ))}
          {/* Tranquil Celestial Water Ripples */}
          <path d="M36 184 Q68 176 100 184 T164 184" stroke="#67E8F9" strokeWidth="1.4" strokeOpacity="0.8" />
          <path d="M50 198 Q75 192 100 198 T150 198" stroke={goldStroke} strokeWidth="1.1" strokeOpacity="0.65" />
        </g>
      );

    case "twin-towers": // XVIII - The Moon
      return (
        <g>
          {/* Luminous Full & Crescent Moon */}
          <circle cx="100" cy="76" r="28" fill={accent} fillOpacity="0.16" stroke={goldStroke} strokeWidth="1.5" />
          <path d="M92 52 A24 24 0 1 0 92 100 A18 22 0 1 1 92 52 Z" fill="#FFF2C6" fillOpacity="0.86" />
          {/* Falling Silver Dew Drops */}
          {[76, 100, 124].map((x, idx) => (
            <circle key={idx} cx={x} cy={116 + (idx === 1 ? 6 : 0)} r="2.2" fill="#A78BFA" />
          ))}
          {/* Twin Sentinel Towers */}
          <rect x="34" y="132" width="24" height="72" stroke={goldStroke} strokeWidth="1.5" fill="#13163A" fillOpacity="0.8" />
          <path d="M32 132 L38 124 L46 132 L54 124 L60 132" stroke={goldStroke} strokeWidth="1.3" />
          <rect x="142" y="132" width="24" height="72" stroke={goldStroke} strokeWidth="1.5" fill="#13163A" fillOpacity="0.8" />
          <path d="M140 132 L146 124 L154 132 L162 124 L168 132" stroke={goldStroke} strokeWidth="1.3" />
          {/* Winding Starlit Path to Horizon */}
          <path d="M88 206 C82 184 114 176 106 154 C102 142 96 136 100 128" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M112 206 C106 188 126 176 112 152" stroke={goldStroke} strokeWidth="1" strokeOpacity="0.6" strokeDasharray="3 4" fill="none" />
        </g>
      );

    case "radiant-sun": // XIX - The Sun
      return (
        <g>
          {/* Radiant 16-Ray Sunburst */}
          <circle cx="100" cy="108" r="56" fill={accent} fillOpacity="0.14" />
          {SUN_RAYS_16.map((ray) => (
            <line
              key={ray.id}
              x1={ray.x1}
              y1={ray.y1}
              x2={ray.x2}
              y2={ray.y2}
              stroke={ray.isLong ? goldStroke : "#FBBF24"}
              strokeWidth={ray.isLong ? 1.8 : 1.1}
              strokeLinecap="round"
            />
          ))}
          {/* Solar Core Disc */}
          <circle cx="100" cy="108" r="30" stroke={goldStroke} strokeWidth="2.2" fill="#19163A" />
          <circle cx="100" cy="108" r="21" stroke="#FFF2C6" strokeWidth="1" fill="#FBBF24" fillOpacity="0.26" />
          <circle cx="100" cy="108" r="8" fill="#FFF2C6" />
          {/* Golden Sunflowers Along Bottom Horizon */}
          <line x1="38" y1="196" x2="162" y2="196" stroke={goldStroke} strokeWidth="1.2" strokeOpacity="0.65" />
          {[62, 100, 138].map((x, idx) => (
            <g key={idx}>
              <line x1={x} y1="196" x2={x} y2="180" stroke="#E8C574" strokeWidth="1.2" />
              <circle cx={x} cy="176" r="6" stroke="#FBBF24" strokeWidth="1.3" fill="#FFF2C6" fillOpacity="0.35" />
            </g>
          ))}
        </g>
      );

    case "awakening-horn": // XX - Judgement
      return (
        <g>
          {/* Celestial Trumpet Descending from Light */}
          <polygon points="100,46 108,108 128,132 72,132 92,108" stroke={goldStroke} strokeWidth="1.6" fill={accent} fillOpacity="0.16" />
          <ellipse cx="100" cy="132" rx="28" ry="7" stroke={goldStroke} strokeWidth="1.5" fill="#0B0F29" />
          {/* Harmonic Sound Wave Arcs */}
          <path d="M64 150 Q100 170 136 150" stroke="#E879F9" strokeWidth="1.4" fill="none" />
          <path d="M50 166 Q100 192 150 166" stroke={goldStroke} strokeWidth="1.3" strokeOpacity="0.8" fill="none" />
          <path d="M38 182 Q100 212 162 182" stroke="#E879F9" strokeWidth="1" strokeDasharray="3 4" fill="none" />
          {/* Rising Wings of Renewal */}
          <path d="M90 100 C66 90 48 76 38 60 C52 84 64 102 86 112" stroke={goldStroke} strokeWidth="1.4" fill="#E8C574" fillOpacity="0.1" />
          <path d="M110 100 C134 90 152 76 162 60 C148 84 136 102 114 112" stroke={goldStroke} strokeWidth="1.4" fill="#E8C574" fillOpacity="0.1" />
          <polygon points={starPolygon(100, 186, 11, 3.8, 4, -90)} fill="#FFF2C6" />
        </g>
      );

    case "cosmic-wreath": // XXI - The World
    default:
      return (
        <g>
          {/* Grand Elliptical Golden Laurel Wreath */}
          <ellipse cx="100" cy="122" rx="52" ry="72" stroke={goldStroke} strokeWidth="2.2" fill={accent} fillOpacity="0.08" />
          <ellipse cx="100" cy="122" rx="44" ry="64" stroke="#F7E3A8" strokeWidth="0.9" strokeDasharray="4 4" strokeOpacity="0.7" />
          {/* Top & Bottom Infinity Ribbons */}
          <path d="M100 50 C92 42 82 44 82 50 C82 56 92 58 100 50 C108 42 118 44 118 50 C118 56 108 58 100 50 Z" stroke="#C084FC" strokeWidth="1.5" fill="none" />
          <path d="M100 194 C92 186 82 188 82 194 C82 200 92 202 100 194 C108 186 118 188 118 194 C118 200 108 202 100 194 Z" stroke="#C084FC" strokeWidth="1.5" fill="none" />
          {/* Inner Celestial Globe & Portal Star */}
          <circle cx="100" cy="122" r="24" stroke={goldStroke} strokeWidth="1.5" fill="#13163A" fillOpacity="0.8" />
          <ellipse cx="100" cy="122" rx="24" ry="9" stroke="#F7E3A8" strokeWidth="0.9" strokeOpacity="0.65" />
          <ellipse cx="100" cy="122" rx="9" ry="24" stroke="#A855F7" strokeWidth="0.9" strokeOpacity="0.65" />
          <polygon points={starPolygon(100, 122, 12, 4, 4, -90)} fill="#FFF2C6" />
          {/* Four Corner Celestial Elements */}
          {[
            { x: 40, y: 54 },
            { x: 160, y: 54 },
            { x: 40, y: 190 },
            { x: 160, y: 190 },
          ].map((c, idx) => (
            <g key={idx}>
              <circle cx={c.x} cy={c.y} r="7" stroke={goldStroke} strokeWidth="1" fill="#0B0F29" />
              <circle cx={c.x} cy={c.y} r="2.2" fill="#FFF2C6" />
            </g>
          ))}
        </g>
      );
  }
}

export interface TarotCardFrontArtworkProps {
  card: TarotCard;
  isReversed?: boolean;
  showOrientation?: boolean;
  compact?: boolean;
  className?: string;
}

export function TarotCardFrontArtwork({
  card,
  isReversed = false,
  showOrientation = true,
  compact = false,
  className = "",
}: TarotCardFrontArtworkProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const goldId = `${uid}-gold`;

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden rounded-[18px] border bg-gradient-to-b from-[#131842] via-[#0B0F29] to-[#060818] select-none ${
        isReversed
          ? "border-[#A855F7]/65 shadow-[inset_0_0_24px_rgba(168,85,247,0.22)]"
          : "border-[#E8C574]/65 shadow-[inset_0_0_24px_rgba(232,197,116,0.18)]"
      } ${className}`}
    >
      {/* Inner Ornate Gold-Foil Hairline Frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-1.5 rounded-[13px] border ${
          isReversed ? "border-[#C084FC]/35" : "border-[#E8C574]/35"
        }`}
      />

      {/* Ambient Archetype Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 h-44 opacity-30 blur-3xl"
        style={{
          background: `radial-gradient(circle, ${isReversed ? "#A855F7" : card.accentColor} 0%, transparent 72%)`,
        }}
      />

      {/* Top Crest: Roman Numeral & Orientation Pill */}
      <div
        className={`relative z-10 flex items-center justify-between ${
          compact ? "px-2.5 pt-2.5" : "px-3.5 pt-3"
        }`}
      >
        <span
          className={`font-display tracking-[0.16em] font-semibold text-[#F7E3A8] ${
            compact ? "text-[11px]" : "text-xs"
          }`}
        >
          {card.numeral}
        </span>

        {showOrientation ? (
          <span
            className={`inline-flex items-center rounded-full border font-medium tracking-wider uppercase ${
              compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]"
            } ${
              isReversed
                ? "border-[#A855F7]/55 bg-[#3B0764]/75 text-[#E9D5FF]"
                : "border-[#E8C574]/55 bg-[#E8C574]/15 text-[#FFF2C6]"
            }`}
          >
            {isReversed ? "Ngược" : "Xuôi"}
          </span>
        ) : (
          <span className="text-[10px] tracking-[0.14em] text-[#E8C574]/75 uppercase">
            {card.element}
          </span>
        )}
      </div>

      {/* Central Arched Mystical Illustration Window */}
      <div className={`relative z-10 flex min-h-0 flex-1 items-center justify-center ${compact ? "px-2 py-1" : "px-3 py-1.5"}`}>
        <svg
          viewBox="0 0 200 240"
          className={`h-full w-full transition-transform duration-500 ${
            isReversed ? "rotate-180" : ""
          }`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`Minh họa lá bài ${card.nameVi} (${card.nameEn})${isReversed ? " — ngược" : ""}`}
        >
          <defs>
            <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF2C6" />
              <stop offset="50%" stopColor="#E8C574" />
              <stop offset="100%" stopColor="#B8903D" />
            </linearGradient>
            <radialGradient id={`${uid}-portal`} cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor={card.accentColor} stopOpacity="0.2" />
              <stop offset="55%" stopColor="#3B0764" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#070A1C" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Arched Sanctuary Border */}
          <path
            d="M16 92 A84 82 0 0 1 184 92 L184 226 L16 226 Z"
            fill={`url(#${uid}-portal)`}
            stroke={`url(#${goldId})`}
            strokeWidth="1.2"
            strokeOpacity="0.58"
          />
          <path
            d="M23 94 A77 75 0 0 1 177 94 L177 219 L23 219 Z"
            stroke="#A855F7"
            strokeWidth="0.65"
            strokeOpacity="0.32"
            strokeDasharray="3 5"
          />

          {/* Subtle Celestial Background Star Dots */}
          {[
            { x: 38, y: 48 },
            { x: 162, y: 48 },
            { x: 28, y: 146 },
            { x: 172, y: 146 },
            { x: 46, y: 204 },
            { x: 154, y: 204 },
          ].map((dot, idx) => (
            <circle key={idx} cx={dot.x} cy={dot.y} r="1.3" fill="#F7E3A8" fillOpacity="0.55" />
          ))}

          {/* Unique Card Archetype Line Art */}
          {renderSymbolArtwork(card.symbolType, card.accentColor, goldId)}
        </svg>
      </div>

      {/* Bottom Title Cartouche (Always Upright & Legible) */}
      <div
        className={`relative z-10 border-t border-[#E8C574]/22 bg-[#070A1C]/95 text-center ${
          compact ? "px-2 py-2" : "px-3 py-2.5"
        }`}
      >
        <p
          className={`font-display truncate font-semibold tracking-tight text-[#FFF2C6] ${
            compact ? "text-xs" : "text-[15px]"
          }`}
        >
          {card.nameVi}
        </p>
        <p
          className={`truncate tracking-[0.14em] text-[#E8C574]/75 uppercase ${
            compact ? "mt-0.5 text-[9px]" : "mt-0.5 text-[10px]"
          }`}
        >
          {card.nameEn}
        </p>
      </div>
    </div>
  );
}
