"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type SpriteKey = "gold" | "starlight" | "violet" | "cyan" | "roseGold";

interface SpriteBank {
  glow: Record<SpriteKey, HTMLCanvasElement>;
  glint: Record<SpriteKey, HTMLCanvasElement>;
  knot: readonly HTMLCanvasElement[];
  nebulaCore: HTMLCanvasElement;
  meteorHead: HTMLCanvasElement;
}

interface FieldStar {
  x: number;
  y: number;
  radius: number;
  depth: 0 | 1 | 2;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  driftX: number;
  driftY: number;
  colorIdx: number;
  spriteKey: SpriteKey;
  useSprite: boolean;
  hasGlint: boolean;
}

interface SpiralStar {
  radius: number;
  cosA: number;
  sinA: number;
  zHeight: number;
  size: number;
  baseAlpha: number;
  colorIdx: number;
  spriteKey: SpriteKey;
  useSprite: boolean;
  twinkleSpeed: number;
  twinklePhase: number;
}

interface SpiralKnot {
  radius: number;
  cosA: number;
  sinA: number;
  zHeight: number;
  size: number;
  alpha: number;
  knotIdx: number;
}

interface DistantPlanetSprite {
  canvas: HTMLCanvasElement;
  anchorX: number;
  anchorY: number;
  drawWidth: number;
  drawHeight: number;
  parallax: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

const STAR_HEX: readonly string[] = [
  "#E2E8F0", // 0: cool silver-white
  "#C7D2FE", // 1: faint indigo-white
  "#F8FAFC", // 2: pure starlight white
  "#D8B4FE", // 3: cosmic lavender
  "#F7E3A8", // 4: pale champagne gold
  "#BAE6FD", // 5: icy sky cyan
  "#FFF2C6", // 6: warm sunlit ivory
  "#E8C574", // 7: antique gold
  "#C084FC", // 8: luminous mystic violet
  "#5EEAD4", // 9: ethereal aurora teal
];

const STAR_SPRITE_MAP: readonly SpriteKey[] = [
  "starlight",
  "starlight",
  "starlight",
  "violet",
  "gold",
  "cyan",
  "gold",
  "gold",
  "violet",
  "cyan",
];

const DEPTH_PARALLAX = [14, 30, 54] as const;
const BACKDROP_PARALLAX = 6;
const BACKDROP_PAD = 44;
const GALAXY_PARALLAX = 10;
const GALAXY_ROTATION_SPEED = 0.014; // rad/s — majestic, slow cosmic spin
const GALAXY_COS_TILT = 0.43; // ~64.5° inclination for authentic 3D foreshortening
const GALAXY_SIN_TILT = Math.sqrt(1 - GALAXY_COS_TILT * GALAXY_COS_TILT);
const GALAXY_ROLL = -0.44; // ~-25° screen-plane roll harmonizing with Milky Way
const GALAXY_COS_ROLL = Math.cos(GALAXY_ROLL);
const GALAXY_SIN_ROLL = Math.sin(GALAXY_ROLL);

// Deterministic PRNG (Mulberry32) used strictly inside client useEffect so resize layouts stay art-directed & cohesive
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianLike(rng: () => number): number {
  return (rng() + rng() + rng() - 1.5) * 0.667;
}

function createRadialSprite(
  size: number,
  stops: ReadonlyArray<readonly [number, string]>
): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const g = off.getContext("2d");
  if (!g) return off;

  const half = size / 2;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return off;
}

function createGlintSprite(coreRgb: string, rimRgb: string): HTMLCanvasElement {
  const size = 64;
  const half = size / 2;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const g = off.getContext("2d");
  if (!g) return off;

  // Soft central halo
  const halo = g.createRadialGradient(half, half, 0, half, half, half * 0.56);
  halo.addColorStop(0, "rgba(255, 255, 255, 0.96)");
  halo.addColorStop(0.24, `rgba(${coreRgb}, 0.68)`);
  halo.addColorStop(0.58, `rgba(${rimRgb}, 0.20)`);
  halo.addColorStop(1, `rgba(${rimRgb}, 0)`);
  g.fillStyle = halo;
  g.fillRect(0, 0, size, size);

  // Tapered 4-point optical diffraction spikes
  const drawSpike = (angle: number, length: number, thickness: number, alpha: number) => {
    g.save();
    g.translate(half, half);
    g.rotate(angle);
    g.scale(1, thickness);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, length);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    grad.addColorStop(0.32, `rgba(${coreRgb}, ${(alpha * 0.72).toFixed(3)})`);
    grad.addColorStop(0.75, `rgba(${rimRgb}, ${(alpha * 0.18).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${rimRgb}, 0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, length, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };

  drawSpike(0, half * 0.96, 0.065, 0.9);
  drawSpike(Math.PI / 2, half * 0.96, 0.065, 0.9);
  drawSpike(Math.PI / 4, half * 0.44, 0.06, 0.34);
  drawSpike((3 * Math.PI) / 4, half * 0.44, 0.06, 0.34);

  return off;
}

function createSpriteBank(): SpriteBank {
  const glow: Record<SpriteKey, HTMLCanvasElement> = {
    gold: createRadialSprite(48, [
      [0, "rgba(255, 250, 232, 0.98)"],
      [0.2, "rgba(247, 227, 168, 0.78)"],
      [0.48, "rgba(232, 197, 116, 0.26)"],
      [0.8, "rgba(232, 197, 116, 0.05)"],
      [1, "rgba(232, 197, 116, 0)"],
    ]),
    starlight: createRadialSprite(48, [
      [0, "rgba(255, 255, 255, 0.98)"],
      [0.2, "rgba(226, 232, 240, 0.76)"],
      [0.48, "rgba(199, 210, 254, 0.24)"],
      [0.8, "rgba(199, 210, 254, 0.05)"],
      [1, "rgba(199, 210, 254, 0)"],
    ]),
    violet: createRadialSprite(48, [
      [0, "rgba(250, 245, 255, 0.96)"],
      [0.2, "rgba(216, 180, 254, 0.78)"],
      [0.48, "rgba(168, 85, 247, 0.28)"],
      [0.8, "rgba(126, 34, 206, 0.06)"],
      [1, "rgba(126, 34, 206, 0)"],
    ]),
    cyan: createRadialSprite(48, [
      [0, "rgba(240, 253, 250, 0.96)"],
      [0.2, "rgba(186, 230, 253, 0.76)"],
      [0.48, "rgba(45, 212, 191, 0.26)"],
      [0.8, "rgba(20, 184, 166, 0.05)"],
      [1, "rgba(20, 184, 166, 0)"],
    ]),
    roseGold: createRadialSprite(48, [
      [0, "rgba(255, 251, 235, 0.96)"],
      [0.22, "rgba(253, 230, 138, 0.72)"],
      [0.5, "rgba(244, 164, 130, 0.22)"],
      [0.82, "rgba(168, 85, 247, 0.05)"],
      [1, "rgba(168, 85, 247, 0)"],
    ]),
  };

  const glint: Record<SpriteKey, HTMLCanvasElement> = {
    gold: createGlintSprite("247, 227, 168", "232, 197, 116"),
    starlight: createGlintSprite("241, 245, 249", "199, 210, 254"),
    violet: createGlintSprite("233, 213, 255", "168, 85, 247"),
    cyan: createGlintSprite("204, 251, 241", "56, 189, 248"),
    roseGold: createGlintSprite("254, 243, 199", "244, 114, 182"),
  };

  // Soft diffuse nebula cloud sprites stamped along rotating Spiral Galaxy arms
  const knot: readonly HTMLCanvasElement[] = [
    createRadialSprite(96, [
      [0, "rgba(168, 85, 247, 0.32)"],
      [0.42, "rgba(107, 33, 168, 0.14)"],
      [0.78, "rgba(46, 16, 101, 0.03)"],
      [1, "rgba(46, 16, 101, 0)"],
    ]),
    createRadialSprite(96, [
      [0, "rgba(232, 197, 116, 0.28)"],
      [0.42, "rgba(247, 227, 168, 0.12)"],
      [0.78, "rgba(168, 85, 247, 0.03)"],
      [1, "rgba(168, 85, 247, 0)"],
    ]),
    createRadialSprite(96, [
      [0, "rgba(56, 189, 248, 0.26)"],
      [0.42, "rgba(20, 184, 166, 0.12)"],
      [0.78, "rgba(15, 23, 42, 0.03)"],
      [1, "rgba(15, 23, 42, 0)"],
    ]),
    createRadialSprite(96, [
      [0, "rgba(196, 181, 253, 0.28)"],
      [0.42, "rgba(129, 140, 248, 0.12)"],
      [0.78, "rgba(30, 27, 75, 0.03)"],
      [1, "rgba(30, 27, 75, 0)"],
    ]),
  ];

  const nebulaCore = createRadialSprite(160, [
    [0, "rgba(255, 250, 230, 0.94)"],
    [0.14, "rgba(255, 242, 198, 0.68)"],
    [0.32, "rgba(232, 197, 116, 0.32)"],
    [0.58, "rgba(168, 85, 247, 0.12)"],
    [0.84, "rgba(46, 16, 101, 0.04)"],
    [1, "rgba(46, 16, 101, 0)"],
  ]);

  const meteorHead = createRadialSprite(48, [
    [0, "rgba(255, 252, 238, 1)"],
    [0.2, "rgba(255, 248, 220, 0.88)"],
    [0.46, "rgba(232, 197, 116, 0.40)"],
    [0.76, "rgba(168, 85, 247, 0.14)"],
    [1, "rgba(168, 85, 247, 0)"],
  ]);

  return { glow, glint, knot, nebulaCore, meteorHead };
}

function drawNebulaEllipticalPuff(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rotation: number,
  stops: ReadonlyArray<readonly [number, string]>
) {
  g.save();
  g.translate(x, y);
  g.rotate(rotation);
  g.scale(1, ry / Math.max(1, rx));
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/**
 * Layer A (Multi-layered Nebulae) + Layer B (Diagonal Milky Way Star-Dust Band & Dark Rifts)
 * Pre-rendered once on init/resize into a padded offscreen buffer so runtime compositing is 1 drawImage call.
 */
function buildBackdropCanvas(
  w: number,
  h: number,
  dpr: number,
  isCompact: boolean,
  sprites: SpriteBank
): HTMLCanvasElement {
  const bw = w + BACKDROP_PAD * 2;
  const bh = h + BACKDROP_PAD * 2;
  const backdropDpr = Math.min(dpr, 1.5);

  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.floor(bw * backdropDpr));
  off.height = Math.max(1, Math.floor(bh * backdropDpr));
  const g = off.getContext("2d");
  if (!g) return off;

  g.setTransform(backdropDpr, 0, 0, backdropDpr, 0, 0);
  const rng = createSeededRng(20260719);

  // 1. Deep obsidian space foundation (#03040A)
  g.fillStyle = "#03040A";
  g.fillRect(0, 0, bw, bh);

  const baseGrad = g.createRadialGradient(
    bw * 0.46,
    bh * 0.36,
    0,
    bw * 0.48,
    bh * 0.46,
    Math.max(bw, bh) * 0.85
  );
  baseGrad.addColorStop(0, "rgba(15, 23, 42, 0.56)");
  baseGrad.addColorStop(0.45, "rgba(9, 13, 34, 0.38)");
  baseGrad.addColorStop(1, "rgba(3, 4, 10, 0)");
  g.fillStyle = baseGrad;
  g.fillRect(0, 0, bw, bh);

  // 2. Layer A — Multi-Layered Large-Scale Nebulae (Tinh vân)
  const scale = Math.max(bw, bh);

  // Deep Violet Nebula (#2E1065) — sweeping upper-left and mid-left deep space
  drawNebulaEllipticalPuff(g, bw * 0.22, bh * 0.24, scale * 0.42, scale * 0.28, -0.35, [
    [0, "rgba(76, 29, 149, 0.28)"],
    [0.38, "rgba(46, 16, 101, 0.34)"],
    [0.72, "rgba(46, 16, 101, 0.12)"],
    [1, "rgba(46, 16, 101, 0)"],
  ]);
  drawNebulaEllipticalPuff(g, bw * 0.12, bh * 0.52, scale * 0.32, scale * 0.22, 0.25, [
    [0, "rgba(46, 16, 101, 0.30)"],
    [0.52, "rgba(30, 27, 75, 0.16)"],
    [1, "rgba(46, 16, 101, 0)"],
  ]);

  // Cosmic Slate-Navy Expanse (#0F172A) — deep astronomical volume lower-right & mid-bottom
  drawNebulaEllipticalPuff(g, bw * 0.78, bh * 0.78, scale * 0.48, scale * 0.34, -0.22, [
    [0, "rgba(15, 23, 42, 0.68)"],
    [0.44, "rgba(30, 27, 75, 0.34)"],
    [0.78, "rgba(15, 23, 42, 0.14)"],
    [1, "rgba(15, 23, 42, 0)"],
  ]);
  drawNebulaEllipticalPuff(g, bw * 0.54, bh * 0.86, scale * 0.42, scale * 0.22, 0.12, [
    [0, "rgba(15, 23, 42, 0.56)"],
    [0.55, "rgba(46, 16, 101, 0.16)"],
    [1, "rgba(15, 23, 42, 0)"],
  ]);

  // Ethereal Aurora Cyan/Teal (rgba(20, 184, 166, 0.16)) — upper-right & mid-right ionized wisps
  drawNebulaEllipticalPuff(g, bw * 0.82, bh * 0.24, scale * 0.34, scale * 0.21, -0.52, [
    [0, "rgba(20, 184, 166, 0.16)"],
    [0.42, "rgba(14, 116, 144, 0.12)"],
    [0.76, "rgba(15, 23, 42, 0.06)"],
    [1, "rgba(20, 184, 166, 0)"],
  ]);
  drawNebulaEllipticalPuff(g, bw * 0.68, bh * 0.42, scale * 0.24, scale * 0.14, -0.42, [
    [0, "rgba(20, 184, 166, 0.11)"],
    [0.5, "rgba(56, 189, 248, 0.06)"],
    [1, "rgba(20, 184, 166, 0)"],
  ]);

  // Luminous Golden Stardust Clouds (rgba(232, 197, 116, 0.12)) — warm cosmic dust accents
  drawNebulaEllipticalPuff(g, bw * 0.34, bh * 0.64, scale * 0.28, scale * 0.16, -0.56, [
    [0, "rgba(232, 197, 116, 0.11)"],
    [0.45, "rgba(168, 85, 247, 0.07)"],
    [1, "rgba(232, 197, 116, 0)"],
  ]);
  drawNebulaEllipticalPuff(g, bw * 0.64, bh * 0.32, scale * 0.24, scale * 0.13, -0.48, [
    [0, "rgba(232, 197, 116, 0.12)"],
    [0.5, "rgba(247, 227, 168, 0.05)"],
    [1, "rgba(232, 197, 116, 0)"],
  ]);

  // 3. Layer B — Diagonal Milky Way Star-Dust Band (Bottom-Left -> Top-Right)
  const startX = -bw * 0.08;
  const startY = bh * 0.96;
  const endX = bw * 1.08;
  const endY = bh * 0.04;
  const dx = endX - startX;
  const dy = endY - startY;
  const bandLen = Math.hypot(dx, dy);
  const bandAngle = Math.atan2(dy, dx);
  const midX = (startX + endX) * 0.5;
  const midY = (startY + endY) * 0.52;
  const bandWidth = Math.min(bw, bh) * (isCompact ? 0.34 : 0.30);

  g.save();
  g.translate(midX, midY);
  g.rotate(bandAngle);

  // Broad translucent Milky Way outer glow envelope
  drawNebulaEllipticalPuff(g, 0, 0, bandLen * 0.58, bandWidth * 0.92, 0, [
    [0, "rgba(129, 140, 248, 0.10)"],
    [0.38, "rgba(46, 16, 101, 0.15)"],
    [0.72, "rgba(15, 23, 42, 0.10)"],
    [1, "rgba(15, 23, 42, 0)"],
  ]);

  // Sculpted gaseous Milky Way star-clouds undulating along the galactic plane
  const cloudCount = isCompact ? 26 : 42;
  for (let i = 0; i < cloudCount; i++) {
    const t = -0.52 + (i / (cloudCount - 1)) * 1.04 + (rng() - 0.5) * 0.04;
    const along = t * bandLen;
    const wave = Math.sin(t * 5.2 + 0.6) * bandWidth * 0.15;
    const across = wave + gaussianLike(rng) * bandWidth * 0.24;
    const rx = bandLen * (0.065 + rng() * 0.085);
    const ry = bandWidth * (0.16 + rng() * 0.24);
    const rot = (rng() - 0.5) * 0.32;
    const tintRoll = rng();

    let rgb: string;
    let peakAlpha: number;
    if (tintRoll < 0.28) {
      // Warm antique-gold galactic core dust
      rgb = "232, 197, 116";
      peakAlpha = 0.065 + rng() * 0.055;
    } else if (tintRoll < 0.56) {
      // Deep violet & lilac nebular filament
      rgb = "139, 92, 246";
      peakAlpha = 0.06 + rng() * 0.055;
    } else if (tintRoll < 0.8) {
      // Luminous icy-silver star-cloud mist
      rgb = "186, 230, 253";
      peakAlpha = 0.055 + rng() * 0.045;
    } else {
      // Ethereal aurora teal filament
      rgb = "20, 184, 166";
      peakAlpha = 0.06 + rng() * 0.05;
    }

    drawNebulaEllipticalPuff(g, along, across, rx, ry, rot, [
      [0, `rgba(${rgb}, ${peakAlpha.toFixed(3)})`],
      [0.52, `rgba(${rgb}, ${(peakAlpha * 0.34).toFixed(3)})`],
      [1, `rgba(${rgb}, 0)`],
    ]);
  }

  // Delicate Dark Cosmic Dust Rifts (the Great Rift effect slicing organically through the bright Milky Way)
  const riftCount = isCompact ? 14 : 24;
  for (let i = 0; i < riftCount; i++) {
    const t = -0.48 + (i / (riftCount - 1)) * 0.96 + (rng() - 0.5) * 0.03;
    const along = t * bandLen;
    const riftWave = Math.sin(t * 6.4 + 1.1) * bandWidth * 0.11;
    const across = riftWave + (rng() - 0.5) * bandWidth * 0.14;
    const rx = bandLen * (0.045 + rng() * 0.06);
    const ry = bandWidth * (0.055 + rng() * 0.095);
    const rot = (rng() - 0.5) * 0.22;
    const darkness = (0.34 + rng() * 0.24).toFixed(3);

    drawNebulaEllipticalPuff(g, along, across, rx, ry, rot, [
      [0, `rgba(3, 4, 10, ${darkness})`],
      [0.55, "rgba(3, 4, 10, 0.14)"],
      [1, "rgba(3, 4, 10, 0)"],
    ]);
  }

  // Dense Faint Milky Way Micro-Stars & Tiny Star Clusters baked into the static backdrop
  const mwStarCount = isCompact ? 180 : 520;
  for (let i = 0; i < mwStarCount; i++) {
    const t = (rng() - 0.5) * 1.08;
    const along = t * bandLen;
    const spine = Math.sin(t * 5.2 + 0.6) * bandWidth * 0.14;
    const across = spine + gaussianLike(rng) * bandWidth * 0.54;
    const distFromSpine = Math.abs(across - spine) / Math.max(1, bandWidth * 0.54);
    const falloff = Math.max(0.18, 1 - distFromSpine * 0.68);
    const size = 0.55 + rng() * 0.95;
    const alpha = (0.14 + rng() * 0.42) * falloff;

    const colorPick = rng();
    const hex =
      colorPick < 0.44
        ? "#E2E8F0"
        : colorPick < 0.66
          ? "#C7D2FE"
          : colorPick < 0.82
            ? "#F7E3A8"
            : colorPick < 0.93
              ? "#BAE6FD"
              : "#D8B4FE";

    g.globalAlpha = alpha;
    g.fillStyle = hex;
    g.fillRect(along - size * 0.5, across - size * 0.5, size, size);

    // Occasional soft micro-cluster bloom along the Milky Way
    if (i % 18 === 0) {
      const spKey: SpriteKey =
        colorPick < 0.45 ? "starlight" : colorPick < 0.72 ? "gold" : colorPick < 0.88 ? "cyan" : "violet";
      const haloSize = 4.5 + rng() * 6.5;
      g.globalAlpha = alpha * 0.45;
      g.drawImage(
        sprites.glow[spKey],
        along - haloSize * 0.5,
        across - haloSize * 0.5,
        haloSize,
        haloSize
      );
    }
  }

  g.globalAlpha = 1;
  g.restore();

  return off;
}

/**
 * Layer E — Pre-render distant, misty, ethereal edge planets once on init/resize
 * so they glide softly with parallax at near-zero runtime cost.
 */
function renderRingedVioletGiant(radius: number, dpr: number): {
  canvas: HTMLCanvasElement;
  drawWidth: number;
  drawHeight: number;
} {
  const padX = radius * 2.55;
  const padY = radius * 1.95;
  const drawWidth = Math.ceil(padX * 2);
  const drawHeight = Math.ceil(padY * 2);

  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.floor(drawWidth * dpr));
  off.height = Math.max(1, Math.floor(drawHeight * dpr));
  const g = off.getContext("2d");
  if (!g) return { canvas: off, drawWidth, drawHeight };

  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = drawWidth * 0.5;
  const cy = drawHeight * 0.5;
  const ringTilt = -0.34;
  const ringEcc = 0.27;

  const drawRingHalf = (isFront: boolean) => {
    g.save();
    g.translate(cx, cy);
    g.rotate(ringTilt);
    g.scale(1, ringEcc);

    const startA = isFront ? 0 : Math.PI;
    const endA = isFront ? Math.PI : Math.PI * 2;

    const ringGrad = g.createLinearGradient(-radius * 2.3, 0, radius * 2.3, 0);
    ringGrad.addColorStop(0, "rgba(247, 227, 168, 0.30)");
    ringGrad.addColorStop(0.45, "rgba(192, 132, 252, 0.24)");
    ringGrad.addColorStop(0.82, "rgba(126, 34, 206, 0.14)");
    ringGrad.addColorStop(1, "rgba(46, 16, 101, 0.05)");

    const bands: ReadonlyArray<readonly [number, number, string | CanvasGradient]> = [
      [radius * 2.26, radius * 0.13, ringGrad],
      [radius * 2.02, radius * 0.21, "rgba(232, 197, 116, 0.14)"],
      [radius * 1.72, radius * 0.24, ringGrad],
      [radius * 1.46, radius * 0.1, "rgba(226, 232, 240, 0.15)"],
    ];

    for (let i = 0; i < bands.length; i++) {
      const [ringR, lineW, strokeStyle] = bands[i];
      g.beginPath();
      g.arc(0, 0, ringR, startA, endA);
      g.strokeStyle = strokeStyle;
      g.lineWidth = lineW;
      g.stroke();
    }
    g.restore();
  };

  // Subtle misty deep-violet atmosphere aura biased toward sunlit lower-left limb
  const aura = g.createRadialGradient(
    cx - radius * 0.22,
    cy + radius * 0.18,
    radius * 0.6,
    cx,
    cy,
    radius * 1.85
  );
  aura.addColorStop(0, "rgba(139, 92, 246, 0.20)");
  aura.addColorStop(0.55, "rgba(46, 16, 101, 0.08)");
  aura.addColorStop(1, "rgba(46, 16, 101, 0)");
  g.fillStyle = aura;
  g.beginPath();
  g.arc(cx, cy, radius * 1.85, 0, Math.PI * 2);
  g.fill();

  // Back half of planetary rings
  drawRingHalf(false);

  // Planet sphere body (lit subtly from lower-left toward cosmic center)
  g.save();
  g.beginPath();
  g.arc(cx, cy, radius, 0, Math.PI * 2);
  g.clip();

  const bodyGrad = g.createRadialGradient(
    cx - radius * 0.44,
    cy + radius * 0.38,
    radius * 0.08,
    cx,
    cy,
    radius * 1.12
  );
  bodyGrad.addColorStop(0, "#7C3AED");
  bodyGrad.addColorStop(0.34, "#3B1764");
  bodyGrad.addColorStop(0.68, "#170C33");
  bodyGrad.addColorStop(1, "#050612");
  g.fillStyle = bodyGrad;
  g.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Faint gaseous latitude bands
  g.save();
  g.translate(cx, cy);
  g.rotate(ringTilt);
  for (let b = -3; b <= 3; b++) {
    const by = b * radius * 0.24;
    g.fillStyle =
      b % 2 === 0 ? "rgba(216, 180, 254, 0.09)" : "rgba(15, 23, 42, 0.18)";
    g.fillRect(-radius * 1.2, by, radius * 2.4, radius * 0.13);
  }
  g.restore();

  // Atmospheric Fresnel limb glow (drawn BEFORE night shadow so only sunlit crescent gleams)
  const limb = g.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius);
  limb.addColorStop(0, "rgba(233, 213, 255, 0)");
  limb.addColorStop(0.66, "rgba(192, 132, 252, 0.26)");
  limb.addColorStop(1, "rgba(247, 227, 168, 0.56)");
  g.fillStyle = limb;
  g.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Deep umbra night shadow terminator covering upper-right hemisphere into #03040A
  const shadow = g.createRadialGradient(
    cx + radius * 0.44,
    cy - radius * 0.4,
    radius * 0.16,
    cx + radius * 0.32,
    cy - radius * 0.28,
    radius * 1.22
  );
  shadow.addColorStop(0, "rgba(3, 4, 10, 0.98)");
  shadow.addColorStop(0.56, "rgba(3, 4, 10, 0.88)");
  shadow.addColorStop(0.84, "rgba(3, 4, 10, 0.24)");
  shadow.addColorStop(1, "rgba(3, 4, 10, 0)");
  g.fillStyle = shadow;
  g.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  g.restore();

  // Front half of planetary rings arcing gracefully over sphere
  drawRingHalf(true);

  return { canvas: off, drawWidth, drawHeight };
}

function renderCrescentWorld(
  radius: number,
  dpr: number,
  palette: {
    auraRgba: string;
    litInner: string;
    litMid: string;
    rimRgba: string;
    lightDirX: number; // unit-ish vector pointing toward light source
    lightDirY: number;
  }
): {
  canvas: HTMLCanvasElement;
  drawWidth: number;
  drawHeight: number;
} {
  const pad = radius * 1.85;
  const drawWidth = Math.ceil(pad * 2);
  const drawHeight = Math.ceil(pad * 2);

  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.floor(drawWidth * dpr));
  off.height = Math.max(1, Math.floor(drawHeight * dpr));
  const g = off.getContext("2d");
  if (!g) return { canvas: off, drawWidth, drawHeight };

  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = drawWidth * 0.5;
  const cy = drawHeight * 0.5;
  const lx = palette.lightDirX;
  const ly = palette.lightDirY;

  // Soft misty atmospheric glow biased toward illuminated crescent side
  const aura = g.createRadialGradient(
    cx + lx * radius * 0.24,
    cy + ly * radius * 0.24,
    radius * 0.58,
    cx,
    cy,
    radius * 1.75
  );
  aura.addColorStop(0, palette.auraRgba);
  aura.addColorStop(0.6, "rgba(15, 23, 42, 0.06)");
  aura.addColorStop(1, "rgba(15, 23, 42, 0)");
  g.fillStyle = aura;
  g.beginPath();
  g.arc(cx, cy, radius * 1.75, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.beginPath();
  g.arc(cx, cy, radius, 0, Math.PI * 2);
  g.clip();

  // Lit hemisphere surface gradient
  const body = g.createRadialGradient(
    cx + lx * radius * 0.58,
    cy + ly * radius * 0.58,
    radius * 0.06,
    cx,
    cy,
    radius * 1.08
  );
  body.addColorStop(0, palette.litInner);
  body.addColorStop(0.42, palette.litMid);
  body.addColorStop(0.76, "#0B1628");
  body.addColorStop(1, "#04060E");
  g.fillStyle = body;
  g.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Subtle glowing atmospheric rim (drawn BEFORE night shadow so only sunlit crescent illuminates)
  const rim = g.createRadialGradient(cx, cy, radius * 0.74, cx, cy, radius);
  rim.addColorStop(0, "rgba(255, 255, 255, 0)");
  rim.addColorStop(0.68, "rgba(255, 255, 255, 0.08)");
  rim.addColorStop(1, palette.rimRgba);
  g.fillStyle = rim;
  g.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Curved night-side shadow carving an ethereal crescent fading cleanly into deep space
  const night = g.createRadialGradient(
    cx - lx * radius * 0.36,
    cy - ly * radius * 0.36,
    radius * 0.22,
    cx - lx * radius * 0.28,
    cy - ly * radius * 0.28,
    radius * 1.12
  );
  night.addColorStop(0, "rgba(3, 4, 10, 0.98)");
  night.addColorStop(0.64, "rgba(3, 4, 10, 0.90)");
  night.addColorStop(0.86, "rgba(3, 4, 10, 0.26)");
  night.addColorStop(1, "rgba(3, 4, 10, 0)");
  g.fillStyle = night;
  g.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  g.restore();

  return { canvas: off, drawWidth, drawHeight };
}

function buildDistantPlanets(
  w: number,
  h: number,
  dpr: number,
  isCompact: boolean
): DistantPlanetSprite[] {
  const planets: DistantPlanetSprite[] = [];

  // 1. Faraway Ringed Violet Gas Giant tucked softly near top-right corner
  const ringed = renderRingedVioletGiant(isCompact ? 26 : 46, dpr);
  planets.push({
    canvas: ringed.canvas,
    anchorX: w * (isCompact ? 0.90 : 0.905),
    anchorY: h * (isCompact ? 0.15 : 0.165),
    drawWidth: ringed.drawWidth,
    drawHeight: ringed.drawHeight,
    parallax: 16,
  });

  // 2. Faint Turquoise-Silver Crescent World near lower-left edge
  const turquoise = renderCrescentWorld(isCompact ? 22 : 38, dpr, {
    auraRgba: "rgba(45, 212, 191, 0.18)",
    litInner: "rgba(204, 251, 241, 0.78)",
    litMid: "rgba(20, 184, 166, 0.42)",
    rimRgba: "rgba(226, 232, 240, 0.62)",
    lightDirX: 0.74,
    lightDirY: -0.68,
  });
  planets.push({
    canvas: turquoise.canvas,
    anchorX: w * (isCompact ? 0.08 : 0.085),
    anchorY: h * (isCompact ? 0.87 : 0.845),
    drawWidth: turquoise.drawWidth,
    drawHeight: turquoise.drawHeight,
    parallax: 19,
  });

  // 3. Whisper-faint Pale-Gold Distant Moonlet near lower-right margin (desktop)
  if (!isCompact) {
    const amber = renderCrescentWorld(19, dpr, {
      auraRgba: "rgba(232, 197, 116, 0.14)",
      litInner: "rgba(255, 242, 198, 0.66)",
      litMid: "rgba(180, 134, 58, 0.36)",
      rimRgba: "rgba(247, 227, 168, 0.50)",
      lightDirX: -0.72,
      lightDirY: -0.68,
    });
    planets.push({
      canvas: amber.canvas,
      anchorX: w * 0.935,
      anchorY: h * 0.81,
      drawWidth: amber.drawWidth,
      drawHeight: amber.drawHeight,
      parallax: 13,
    });
  }

  return planets;
}

/**
 * Layer C — Build 4-Arm Logarithmic Spiral Galaxy stars + glowing nebula arm knots
 */
function createSpiralGalaxy(
  galaxyRadius: number,
  isCompact: boolean
): { stars: SpiralStar[]; knots: SpiralKnot[] } {
  const rng = createSeededRng(9041827);
  const starCount = isCompact ? 340 : 1060;
  const knotCount = isCompact ? 24 : 54;
  const armCount = 4;
  const spiralWind = 2.32;

  const stars: SpiralStar[] = [];
  for (let i = 0; i < starCount; i++) {
    const isBulge = i < starCount * 0.16;
    let u: number;
    let baseAngle: number;
    let zHeight: number;

    if (isBulge) {
      u = Math.pow(rng(), 1.9) * 0.24;
      baseAngle = rng() * Math.PI * 2;
      zHeight = gaussianLike(rng) * galaxyRadius * 0.085 * (1 - u * 2.4);
    } else {
      const armIndex = i % armCount;
      const isPrimaryArm = armIndex % 2 === 0;
      u = 0.05 + Math.pow(rng(), isPrimaryArm ? 1.28 : 1.44) * 0.95;
      const armOffset = armIndex * ((Math.PI * 2) / armCount);
      const logAngle = spiralWind * Math.log(1 + u * 5.6);
      const angularScatter = gaussianLike(rng) * (0.24 + u * 0.44);
      baseAngle = armOffset + logAngle + angularScatter;
      zHeight = gaussianLike(rng) * galaxyRadius * 0.028 * (1 - u * 0.45);
    }

    const radius = u * galaxyRadius;

    // Astrophysically authentic radial color grading: warm gold core -> lavender/white mid -> icy cyan outer
    let colorIdx: number;
    const cRoll = rng();
    if (u < 0.24) {
      colorIdx = cRoll < 0.45 ? 6 : cRoll < 0.8 ? 4 : 7;
    } else if (u < 0.62) {
      colorIdx =
        cRoll < 0.34 ? 2 : cRoll < 0.58 ? 3 : cRoll < 0.78 ? 4 : cRoll < 0.9 ? 8 : 5;
    } else {
      colorIdx = cRoll < 0.42 ? 5 : cRoll < 0.7 ? 1 : cRoll < 0.88 ? 3 : 9;
    }

    const isBright = rng() < (u < 0.3 ? 0.22 : 0.14);
    const size = isBright ? 2.4 + rng() * 3.4 : 0.75 + rng() * 1.15;
    const radialFade = Math.max(0.24, 1 - u * 0.66);
    const baseAlpha = (isBright ? 0.45 + rng() * 0.45 : 0.22 + rng() * 0.52) * radialFade;

    stars.push({
      radius,
      cosA: Math.cos(baseAngle),
      sinA: Math.sin(baseAngle),
      zHeight,
      size,
      baseAlpha,
      colorIdx,
      spriteKey: STAR_SPRITE_MAP[colorIdx],
      useSprite: isBright,
      twinkleSpeed: 0.55 + rng() * 1.65,
      twinklePhase: rng() * Math.PI * 2,
    });
  }

  // Sort micro-stars by colorIdx first, then sprite stars, to minimize canvas state changes
  stars.sort((a, b) => {
    if (a.useSprite !== b.useSprite) return a.useSprite ? 1 : -1;
    return a.colorIdx - b.colorIdx;
  });

  const knots: SpiralKnot[] = [];
  for (let i = 0; i < knotCount; i++) {
    const armIndex = i % armCount;
    const u = 0.14 + Math.pow(rng(), 1.15) * 0.76;
    const armOffset = armIndex * ((Math.PI * 2) / armCount);
    const baseAngle =
      armOffset + spiralWind * Math.log(1 + u * 5.6) + gaussianLike(rng) * 0.16;

    // Inner knots lean warm-gold/violet; outer knots lean violet/cyan-teal
    const knotIdx =
      u < 0.32 ? (rng() < 0.55 ? 1 : 0) : u < 0.64 ? (rng() < 0.58 ? 0 : 3) : rng() < 0.55 ? 2 : 3;

    knots.push({
      radius: u * galaxyRadius,
      cosA: Math.cos(baseAngle),
      sinA: Math.sin(baseAngle),
      zHeight: gaussianLike(rng) * galaxyRadius * 0.02,
      size: galaxyRadius * (0.12 + rng() * 0.14) * (1 - u * 0.28),
      alpha: (0.14 + rng() * 0.18) * (1 - u * 0.42),
      knotIdx,
    });
  }

  return { stars, knots };
}

/**
 * Layer D — Thousands of Multi-Depth Parallax Stars (Far / Mid / Near)
 */
function createFieldStars(w: number, h: number, isCompact: boolean): FieldStar[] {
  const areaFactor = Math.min(1.16, Math.max(0.95, (w * h) / (1440 * 900)));
  const total = isCompact ? 320 : Math.round(1260 * areaFactor);
  const pad = 72;
  const spanW = w + pad * 2;
  const spanH = h + pad * 2;

  const list: FieldStar[] = [];
  for (let i = 0; i < total; i++) {
    const roll = Math.random();
    const depth: 0 | 1 | 2 = roll < 0.56 ? 0 : roll < 0.88 ? 1 : 2;

    let colorIdx: number;
    const cRoll = Math.random();
    if (depth === 0) {
      colorIdx = cRoll < 0.48 ? 0 : cRoll < 0.82 ? 1 : 2;
    } else if (depth === 1) {
      colorIdx =
        cRoll < 0.3 ? 2 : cRoll < 0.52 ? 3 : cRoll < 0.72 ? 4 : cRoll < 0.88 ? 5 : 9;
    } else {
      colorIdx =
        cRoll < 0.3 ? 6 : cRoll < 0.54 ? 7 : cRoll < 0.78 ? 2 : cRoll < 0.92 ? 8 : 5;
    }

    const radius =
      depth === 0
        ? 0.45 + Math.random() * 0.55
        : depth === 1
          ? 0.85 + Math.random() * 0.75
          : 1.35 + Math.random() * 1.15;

    const baseAlpha =
      depth === 0
        ? 0.22 + Math.random() * 0.45
        : depth === 1
          ? 0.40 + Math.random() * 0.45
          : 0.66 + Math.random() * 0.34;

    const speedScale = depth === 0 ? 1.1 : depth === 1 ? 2.8 : 5.4;
    const useSprite = depth === 2 || (depth === 1 && radius > 1.25);
    const hasGlint = depth === 2 && Math.random() < 0.36;

    list.push({
      x: Math.random() * spanW - pad,
      y: Math.random() * spanH - pad,
      radius,
      depth,
      baseAlpha,
      twinkleSpeed: 0.65 + Math.random() * 2.15,
      twinklePhase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.38) * speedScale,
      driftY: (0.22 + Math.random() * 0.72) * speedScale * 0.62,
      colorIdx,
      spriteKey: STAR_SPRITE_MAP[colorIdx],
      useSprite,
      hasGlint,
    });
  }

  // Sort non-sprite micro-stars by colorIdx first, then glowing near/mid stars
  list.sort((a, b) => {
    if (a.useSprite !== b.useSprite) return a.useSprite ? 1 : -1;
    if (a.depth !== b.depth) return a.depth - b.depth;
    return a.colorIdx - b.colorIdx;
  });

  return list;
}

/**
 * Isolated route-aware atmospheric readability veil wrapped in <Suspense>
 * for full compatibility with Next.js 16.5 `cacheComponents: true`.
 */
function SubpageReadabilityVeil() {
  const pathname = usePathname();
  const isSubpage = Boolean(pathname && pathname !== "/");

  return (
    <div
      data-subpage={isSubpage ? "true" : undefined}
      className={`absolute inset-0 bg-[#03040A]/48 transition-opacity duration-500 ease-out ${
        isSubpage ? "opacity-100" : "opacity-0"
      }`}
      style={{
        backgroundImage:
          "radial-gradient(ellipse 82% 74% at 50% 48%, rgba(3, 4, 10, 0.24) 0%, rgba(3, 4, 10, 0.06) 68%, transparent 100%)",
      }}
    />
  );
}

export function CosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const sprites = createSpriteBank();

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isCompact = width < 768;

    let backdropCanvas: HTMLCanvasElement | null = null;
    let distantPlanets: DistantPlanetSprite[] = [];
    let spiralStars: SpiralStar[] = [];
    let spiralKnots: SpiralKnot[] = [];
    let fieldStars: FieldStar[] = [];
    const shootingStars: ShootingStar[] = [];

    let galaxyCx = width * 0.24;
    let galaxyCy = height * 0.285;
    let galaxyRadius = Math.min(Math.max(width, height) * 0.385, 620);

    const targetMouse = { x: 0, y: 0 };
    const smoothMouse = { x: 0, y: 0 };

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let nextMeteorAt = 2.6 + Math.random() * 3.4;
    let isHidden = document.hidden;

    const spawnShootingStar = () => {
      const fromRight = Math.random() < 0.38;
      const startX = fromRight
        ? width * (0.56 + Math.random() * 0.4)
        : width * (0.08 + Math.random() * 0.64);
      const startY = height * (0.04 + Math.random() * 0.36);
      const angle = fromRight
        ? Math.PI * (0.68 + Math.random() * 0.14)
        : Math.PI * (0.14 + Math.random() * 0.14);
      const speed = 620 + Math.random() * 340;

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 120 + Math.random() * 120,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.48,
      });
    };

    const rebuildScene = (force = false) => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        !force &&
        backdropCanvas !== null &&
        nextWidth === width &&
        nextHeight === height &&
        nextDpr === dpr
      ) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      isCompact = width < 768;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Position monumental Spiral Galaxy in panoramic upper-left deep space so it frames the central solar system
      galaxyCx = width * (isCompact ? 0.32 : 0.235);
      galaxyCy = height * (isCompact ? 0.22 : 0.285);
      galaxyRadius = isCompact
        ? Math.min(Math.max(width, height) * 0.34, width * 0.64)
        : Math.min(Math.max(width, height) * 0.385, 620);

      backdropCanvas = buildBackdropCanvas(width, height, dpr, isCompact, sprites);
      distantPlanets = buildDistantPlanets(width, height, dpr, isCompact);

      const galaxy = createSpiralGalaxy(galaxyRadius, isCompact);
      spiralStars = galaxy.stars;
      spiralKnots = galaxy.knots;

      fieldStars = createFieldStars(width, height, isCompact);
    };

    const drawFrame = (dt: number, animate: boolean) => {
      if (animate) {
        const damping = 1 - Math.exp(-dt * 4.2);
        smoothMouse.x += (targetMouse.x - smoothMouse.x) * damping;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * damping;
      }

      // 1. Layers A & B — Pre-rendered Nebulae + Diagonal Milky Way Star-Dust Band
      if (backdropCanvas) {
        const bgOffsetX = -BACKDROP_PAD - smoothMouse.x * BACKDROP_PARALLAX;
        const bgOffsetY = -BACKDROP_PAD - smoothMouse.y * BACKDROP_PARALLAX;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.drawImage(
          backdropCanvas,
          bgOffsetX,
          bgOffsetY,
          width + BACKDROP_PAD * 2,
          height + BACKDROP_PAD * 2
        );
      } else {
        ctx.fillStyle = "#03040A";
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Layer C — Giant 3D-Tilted Rotating 4-Arm Logarithmic Spiral Galaxy
      const gcx = galaxyCx - smoothMouse.x * GALAXY_PARALLAX;
      const gcy = galaxyCy - smoothMouse.y * GALAXY_PARALLAX;
      const galaxyAngle = elapsed * GALAXY_ROTATION_SPEED;
      const cosRot = Math.cos(galaxyAngle);
      const sinRot = Math.sin(galaxyAngle);

      // Luminous tilted Galactic Disk Aura + Pale-Gold Nucleus
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(gcx, gcy);
      ctx.rotate(GALAXY_ROLL);
      ctx.scale(1, GALAXY_COS_TILT);

      const corePulse = animate ? 0.94 + 0.06 * Math.sin(elapsed * 0.55) : 1;
      const outerHaloSize = galaxyRadius * 1.48;
      ctx.globalAlpha = 0.14;
      ctx.drawImage(
        sprites.knot[0],
        -outerHaloSize * 0.5,
        -outerHaloSize * 0.5,
        outerHaloSize,
        outerHaloSize
      );

      const bulgeSize = galaxyRadius * 0.68 * corePulse;
      ctx.globalAlpha = 0.36;
      ctx.drawImage(
        sprites.nebulaCore,
        -bulgeSize * 0.5,
        -bulgeSize * 0.5,
        bulgeSize,
        bulgeSize
      );

      const nucleusSize = galaxyRadius * 0.24 * corePulse;
      ctx.globalAlpha = 0.56;
      ctx.drawImage(
        sprites.nebulaCore,
        -nucleusSize * 0.5,
        -nucleusSize * 0.5,
        nucleusSize,
        nucleusSize
      );
      ctx.restore();

      // Rotating Glowing Spiral Arm Nebula Knots
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < spiralKnots.length; i++) {
        const k = spiralKnots[i];
        const rx = k.radius * (k.cosA * cosRot - k.sinA * sinRot);
        const ry = k.radius * (k.sinA * cosRot + k.cosA * sinRot);
        const py = ry * GALAXY_COS_TILT + k.zHeight * GALAXY_SIN_TILT;
        const sx = gcx + rx * GALAXY_COS_ROLL - py * GALAXY_SIN_ROLL;
        const sy = gcy + rx * GALAXY_SIN_ROLL + py * GALAXY_COS_ROLL;

        if (sx < -k.size || sx > width + k.size || sy < -k.size || sy > height + k.size) {
          continue;
        }
        const drawW = k.size;
        const drawH = k.size * 0.68;
        ctx.globalAlpha = k.alpha;
        ctx.drawImage(
          sprites.knot[k.knotIdx],
          sx - drawW * 0.5,
          sy - drawH * 0.5,
          drawW,
          drawH
        );
      }

      // Rotating 3D Spiral Galaxy Stars (zero per-star trig or string allocation)
      ctx.globalCompositeOperation = "source-over";
      let lastColorIdx = -1;
      let inSpritePass = false;

      for (let i = 0; i < spiralStars.length; i++) {
        const s = spiralStars[i];
        const rx = s.radius * (s.cosA * cosRot - s.sinA * sinRot);
        const ry = s.radius * (s.sinA * cosRot + s.cosA * sinRot);
        const py = ry * GALAXY_COS_TILT + s.zHeight * GALAXY_SIN_TILT;
        const sx = gcx + rx * GALAXY_COS_ROLL - py * GALAXY_SIN_ROLL;
        const sy = gcy + rx * GALAXY_SIN_ROLL + py * GALAXY_COS_ROLL;

        if (sx < -12 || sx > width + 12 || sy < -12 || sy > height + 12) {
          continue;
        }

        const twinkle = animate
          ? 0.72 + 0.28 * Math.sin(elapsed * s.twinkleSpeed + s.twinklePhase)
          : 0.88;
        const alpha = s.baseAlpha * twinkle;

        if (!s.useSprite) {
          if (s.colorIdx !== lastColorIdx) {
            ctx.fillStyle = STAR_HEX[s.colorIdx];
            lastColorIdx = s.colorIdx;
          }
          ctx.globalAlpha = alpha;
          const half = s.size * 0.5;
          ctx.fillRect(sx - half, sy - half, s.size, s.size);
        } else {
          if (!inSpritePass) {
            ctx.globalCompositeOperation = "lighter";
            inSpritePass = true;
          }
          const drawSize = s.size * 2.5;
          ctx.globalAlpha = alpha;
          ctx.drawImage(
            sprites.glow[s.spriteKey],
            sx - drawSize * 0.5,
            sy - drawSize * 0.5,
            drawSize,
            drawSize
          );
        }
      }

      // 3. Layer E — Distant Atmospheric Background Planets near Screen Edges
      ctx.globalCompositeOperation = "source-over";
      for (let i = 0; i < distantPlanets.length; i++) {
        const p = distantPlanets[i];
        const px = p.anchorX - smoothMouse.x * p.parallax - p.drawWidth * 0.5;
        const py = p.anchorY - smoothMouse.y * p.parallax - p.drawHeight * 0.5;
        ctx.globalAlpha = i === 0 ? 0.72 : i === 1 ? 0.66 : 0.54;
        ctx.drawImage(p.canvas, px, py, p.drawWidth, p.drawHeight);
      }

      // 4. Layer D — Thousands of Multi-Depth Parallax Stars (Far / Mid / Near)
      const pad = 72;
      const spanW = width + pad * 2;
      const spanH = height + pad * 2;

      lastColorIdx = -1;
      inSpritePass = false;
      ctx.globalCompositeOperation = "source-over";

      for (let i = 0; i < fieldStars.length; i++) {
        const star = fieldStars[i];
        if (animate) {
          star.x += star.driftX * dt;
          star.y += star.driftY * dt;
          if (star.x < -pad) star.x += spanW;
          else if (star.x > width + pad) star.x -= spanW;
          if (star.y < -pad) star.y += spanH;
          else if (star.y > height + pad) star.y -= spanH;
        }

        const parallax = DEPTH_PARALLAX[star.depth];
        let drawX = star.x - smoothMouse.x * parallax;
        let drawY = star.y - smoothMouse.y * parallax;

        if (drawX < -pad) drawX += spanW;
        else if (drawX > width + pad) drawX -= spanW;
        if (drawY < -pad) drawY += spanH;
        else if (drawY > height + pad) drawY -= spanH;

        if (drawX < -24 || drawX > width + 24 || drawY < -24 || drawY > height + 24) {
          continue;
        }

        const twinkle = animate
          ? 0.64 + 0.36 * Math.sin(elapsed * star.twinkleSpeed + star.twinklePhase)
          : 0.86;
        const alpha = Math.min(1, star.baseAlpha * twinkle);

        if (!star.useSprite) {
          if (star.colorIdx !== lastColorIdx) {
            ctx.fillStyle = STAR_HEX[star.colorIdx];
            lastColorIdx = star.colorIdx;
          }
          ctx.globalAlpha = alpha;
          const d = star.radius * 1.75;
          ctx.fillRect(drawX - d * 0.5, drawY - d * 0.5, d, d);
        } else {
          if (!inSpritePass) {
            ctx.globalCompositeOperation = "lighter";
            inSpritePass = true;
          }
          if (star.hasGlint && alpha > 0.48) {
            const glintSize = star.radius * 11.5;
            ctx.globalAlpha = Math.min(1, alpha * 0.96);
            ctx.drawImage(
              sprites.glint[star.spriteKey],
              drawX - glintSize * 0.5,
              drawY - glintSize * 0.5,
              glintSize,
              glintSize
            );
          } else {
            const glowSize = star.radius * 5.2;
            ctx.globalAlpha = alpha;
            ctx.drawImage(
              sprites.glow[star.spriteKey],
              drawX - glowSize * 0.5,
              drawY - glowSize * 0.5,
              glowSize,
              glowSize
            );
          }
        }
      }

      // 5. Layer F — Occasional Luminous Shooting Stars (Sao băng)
      if (animate) {
        if (elapsed >= nextMeteorAt && shootingStars.length < 2) {
          spawnShootingStar();
          nextMeteorAt = elapsed + 3.8 + Math.random() * 4.8;
        }

        if (shootingStars.length > 0) {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 1;

          for (let i = shootingStars.length - 1; i >= 0; i--) {
            const m = shootingStars[i];
            m.life += dt;
            if (m.life >= m.maxLife) {
              shootingStars.splice(i, 1);
              continue;
            }

            m.x += m.vx * dt;
            m.y += m.vy * dt;

            const progress = m.life / m.maxLife;
            const fade = Math.sin(progress * Math.PI);
            const speedMag = Math.hypot(m.vx, m.vy) || 1;
            const ux = m.vx / speedMag;
            const uy = m.vy / speedMag;
            const tailX = m.x - ux * m.length * (0.65 + 0.35 * fade);
            const tailY = m.y - uy * m.length * (0.65 + 0.35 * fade);

            const trail = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
            trail.addColorStop(0, `rgba(255, 248, 220, ${(0.96 * fade).toFixed(3)})`);
            trail.addColorStop(0.28, `rgba(232, 197, 116, ${(0.72 * fade).toFixed(3)})`);
            trail.addColorStop(0.64, `rgba(168, 85, 247, ${(0.40 * fade).toFixed(3)})`);
            trail.addColorStop(1, "rgba(168, 85, 247, 0)");

            ctx.strokeStyle = trail;
            ctx.lineWidth = 2.1;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            // Blazing #FFF8DC meteor head bloom via pre-rendered sprite
            const headSize = 24;
            ctx.globalAlpha = fade;
            ctx.drawImage(
              sprites.meteorHead,
              m.x - headSize * 0.5,
              m.y - headSize * 0.5,
              headSize,
              headSize
            );
            ctx.globalAlpha = 1;
          }
        }
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (isHidden) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      drawFrame(dt, !prefersReducedMotion);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      lastTime = performance.now();
      if (prefersReducedMotion) {
        drawFrame(0, false);
      } else if (!isHidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      targetMouse.x = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetMouse.y = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      targetMouse.x = 0;
      targetMouse.y = 0;
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
      if (isHidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        startLoop();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      startLoop();
    };

    const handleResize = () => {
      rebuildScene();
      if (prefersReducedMotion) {
        drawFrame(0, false);
      }
    };

    rebuildScene(true);
    startLoop();

    const resizeObserver = new ResizeObserver(handleResize);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="group pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#03040A] select-none"
    >
      {/* Grand-Scale 3D Deep Cosmos HTML5 Canvas (Nebulae, Milky Way, Spiral Galaxy, Edge Planets, Parallax Starfield, Shooting Stars) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-100 transition-opacity duration-500 ease-out group-has-[[data-subpage]]:opacity-[0.84]"
      />

      {/* Subtle Outer Edge Vignette for Foreground Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 94% 88% at 50% 46%, transparent 56%, rgba(3, 4, 10, 0.56) 100%)",
        }}
      />

      {/* Route-Aware Subpage Atmospheric Readability Veil */}
      <Suspense fallback={null}>
        <SubpageReadabilityVeil />
      </Suspense>
    </div>
  );
}

export default CosmicBackground;
