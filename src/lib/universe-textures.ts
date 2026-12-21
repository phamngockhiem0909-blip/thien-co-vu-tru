import * as THREE from "three";
import type { CelestialBodyKind } from "./universe-data";

export interface PlanetSurfaceTextureSet {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
}

type RgbTuple = readonly [number, number, number];

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex: string): RgbTuple {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(4)})`;
}

function mixRgb(a: RgbTuple, b: RgbTuple, t: number): RgbTuple {
  const k = clamp(t, 0, 1);
  return [
    Math.round(lerp(a[0], b[0], k)),
    Math.round(lerp(a[1], b[1], k)),
    Math.round(lerp(a[2], b[2], k)),
  ];
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(ix: number, iy: number, iz: number): number {
  let h = Math.imul(ix, 374761393);
  h = (h + Math.imul(iy, 668265263)) | 0;
  h = (h + Math.imul(iz, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

function valueNoise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);

  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;

  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3D(
  x: number,
  y: number,
  z: number,
  octaves = 4,
  lacunarity = 2.05,
  gain = 0.5,
): number {
  let sum = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let norm = 0;

  for (let i = 0; i < octaves; i += 1) {
    sum +=
      amplitude * valueNoise3D(x * frequency, y * frequency, z * frequency);
    norm += amplitude;
    frequency *= lacunarity;
    amplitude *= gain;
  }

  return norm > 0 ? sum / norm : 0;
}

function ridged3D(x: number, y: number, z: number, octaves = 3): number {
  let sum = 0;
  let amplitude = 0.55;
  let frequency = 1;
  let norm = 0;

  for (let i = 0; i < octaves; i += 1) {
    const n = valueNoise3D(x * frequency, y * frequency, z * frequency);
    const ridge = 1 - Math.abs(n * 2 - 1);
    sum += amplitude * ridge * ridge;
    norm += amplitude;
    frequency *= 2.15;
    amplitude *= 0.48;
  }

  return norm > 0 ? sum / norm : 0;
}

function createCanvas2D(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas context for WebGL texture");
  }
  return { canvas, ctx };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  options: {
    srgb?: boolean;
    repeatX?: boolean;
    anisotropy?: number;
  } = {},
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace =
    options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.wrapS = options.repeatX
    ? THREE.RepeatWrapping
    : THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  if (options.anisotropy) {
    texture.anisotropy = options.anisotropy;
  }
  texture.needsUpdate = true;
  return texture;
}

/**
 * Silky radial glow sprite texture for stars, halos, pulsar tips, supernova pulses, and comet dust.
 */
export function createSoftGlowTexture(
  innerHex: string,
  midHex: string,
  size = 128,
): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas2D(size, size);
  const half = size * 0.5;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, hexToRgba(innerHex, 1.0));
  grad.addColorStop(0.16, hexToRgba(innerHex, 0.88));
  grad.addColorStop(0.38, hexToRgba(midHex, 0.44));
  grad.addColorStop(0.68, hexToRgba(midHex, 0.12));
  grad.addColorStop(0.92, hexToRgba(midHex, 0.015));
  grad.addColorStop(1.0, hexToRgba(midHex, 0.0));

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return finalizeTexture(canvas, { srgb: true });
}

/**
 * Layered volumetric wispy nebula cloud sprite with soft multi-blob turbulent alpha
 * and a circular fade vignette so edges never clip into squares.
 */
export function createNebulaCloudTexture(
  primaryHex: string,
  secondaryHex: string,
  seed: number,
): THREE.CanvasTexture {
  const size = 256;
  const half = size * 0.5;
  const { canvas, ctx } = createCanvas2D(size, size);
  const rand = mulberry32(seed);

  ctx.clearRect(0, 0, size, size);
  ctx.globalCompositeOperation = "lighter";

  const blobCount = 20;
  for (let i = 0; i < blobCount; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.pow(Math.max(0, rand()), 0.72) * (size * 0.24);
    const cx = half + Math.cos(angle) * dist;
    const cy = half + Math.sin(angle) * dist;
    const rx = size * (0.14 + rand() * 0.22);
    const ry = rx * (0.48 + rand() * 0.52);
    const rot = rand() * Math.PI;
    const usePrimary = i % 3 !== 0;
    const baseHex = usePrimary ? primaryHex : secondaryHex;
    const alpha = 0.09 + rand() * 0.14;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(1, ry / rx);

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0.0, hexToRgba(baseHex, alpha));
    grad.addColorStop(0.45, hexToRgba(baseHex, alpha * 0.45));
    grad.addColorStop(1.0, hexToRgba(baseHex, 0.0));

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Luminous wispy dust core filaments
  for (let i = 0; i < 6; i += 1) {
    const cx = half + (rand() - 0.5) * size * 0.26;
    const cy = half + (rand() - 0.5) * size * 0.26;
    const r = size * (0.08 + rand() * 0.12);
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0.0, hexToRgba("#FFF2C6", 0.12));
    grad.addColorStop(0.5, hexToRgba(secondaryHex, 0.05));
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Circular soft alpha mask to guarantee zero hard square edges
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createRadialGradient(
    half,
    half,
    size * 0.08,
    half,
    half,
    half * 0.96,
  );
  mask.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  mask.addColorStop(0.58, "rgba(255, 255, 255, 0.78)");
  mask.addColorStop(0.84, "rgba(255, 255, 255, 0.22)");
  mask.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = "source-over";

  return finalizeTexture(canvas, { srgb: true });
}

/**
 * High-res 512x512 swirling golden-amber & deep cosmic violet spiral plasma accretion disk
 * with a dark event-horizon center and incandescent inner photon ring.
 */
export function createAccretionDiskTexture(): THREE.CanvasTexture {
  const size = 512;
  const half = size * 0.5;
  const { canvas, ctx } = createCanvas2D(size, size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const whiteGold = hexToRgb("#FFF2C6");
  const antiqueGold = hexToRgb("#E8C574");
  const deepAmber = hexToRgb("#F59E0B");
  const neonViolet = hexToRgb("#A855F7");
  const royalPlum = hexToRgb("#581C87");

  for (let y = 0; y < size; y += 1) {
    const dy = (y - half + 0.5) / half;
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half + 0.5) / half;
      const r = Math.hypot(dx, dy);
      const idx = (y * size + x) * 4;

      if (r < 0.18 || r > 0.99) {
        data[idx + 3] = 0;
        continue;
      }

      const theta = Math.atan2(dy, dx);
      const logR = Math.log(Math.max(r, 0.05));

      // Multi-arm relativistic spiral phase
      const twistA = 4 * theta - 11.5 * logR;
      const twistB = 7 * theta - 18.0 * logR + 1.4;
      const twistC = 2 * theta - 7.5 * logR - 0.8;

      // Seamless polar coordinates for 3D turbulence sampling
      const sx = Math.cos(theta - logR * 3.6) * (r * 4.2);
      const sy = Math.sin(theta - logR * 3.6) * (r * 4.2);
      const turb = fbm3D(sx + 5.2, sy + 2.7, r * 6.5, 4);

      const spiralA = 0.5 + 0.5 * Math.sin(twistA + turb * 3.2);
      const spiralB = 0.5 + 0.5 * Math.sin(twistB - turb * 2.4);
      const spiralC = 0.5 + 0.5 * Math.cos(twistC + turb * 1.8);

      const plasma = clamp(
        spiralA * 0.52 + spiralB * 0.3 + spiralC * 0.18 + (turb - 0.5) * 0.38,
        0,
        1,
      );

      // Sharp glowing inner photon ring around r ≈ 0.22 - 0.27
      const photonRing =
        Math.exp(-Math.pow((r - 0.235) / 0.032, 2)) * (0.9 + 0.3 * turb);
      const innerHeat = smoothstep(0.46, 0.21, r);

      // Smooth radial envelope: zero inside event horizon, soft fade at outer rim
      const innerMask = smoothstep(0.185, 0.228, r);
      const outerMask = smoothstep(0.985, 0.44, r);
      const radialEnv = innerMask * Math.pow(Math.max(0, outerMask), 1.35);

      // Color gradient from incandescent white-gold -> antique gold -> amber -> violet -> plum
      const colorT = clamp((r - 0.22) / 0.72, 0, 1);
      let rgb: RgbTuple;
      if (colorT < 0.24) {
        rgb = mixRgb(whiteGold, antiqueGold, colorT / 0.24);
      } else if (colorT < 0.5) {
        rgb = mixRgb(antiqueGold, deepAmber, (colorT - 0.24) / 0.26);
      } else if (colorT < 0.76) {
        rgb = mixRgb(deepAmber, neonViolet, (colorT - 0.5) / 0.26);
      } else {
        rgb = mixRgb(neonViolet, royalPlum, (colorT - 0.76) / 0.24);
      }

      // Highlight bright golden filaments inside violet bands
      const filamentBoost = Math.pow(Math.max(0, plasma), 2.3);
      rgb = mixRgb(rgb, antiqueGold, filamentBoost * 0.42 * (1 - colorT * 0.45));
      rgb = mixRgb(rgb, whiteGold, clamp(photonRing * 0.92 + innerHeat * 0.35, 0, 1));

      // Subtle relativistic Doppler brightness asymmetry
      const doppler = 0.88 + 0.16 * Math.cos(theta - 0.65);

      const alpha = clamp(
        (radialEnv * (0.26 + 0.78 * plasma) + photonRing * 0.95) * doppler,
        0,
        1,
      );

      data[idx] = clamp(Math.round(rgb[0] * (0.85 + 0.3 * filamentBoost)), 0, 255);
      data[idx + 1] = clamp(
        Math.round(rgb[1] * (0.85 + 0.28 * filamentBoost)),
        0,
        255,
      );
      data[idx + 2] = clamp(
        Math.round(rgb[2] * (0.88 + 0.25 * filamentBoost)),
        0,
        255,
      );
      data[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(img, 0, 0);

  // Subtle crisp golden photon arcs on top for fine astronomical sheen
  ctx.save();
  ctx.translate(half, half);
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = hexToRgba("#FFF2C6", 0.32);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, half * 0.238, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  return finalizeTexture(canvas, { srgb: true, anisotropy: 4 });
}

/**
 * Delicate translucent antique-gold concentric zodiacal tick marks, sacred geometry polygons,
 * and vector celestial glyphs on a transparent 512x512 canvas for rotating 3D astrolabe rings.
 */
export function createSacredAstrolabeTexture(): THREE.CanvasTexture {
  const size = 512;
  const half = size * 0.5;
  const { canvas, ctx } = createCanvas2D(size, size);

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(half, half);

  const goldBright = "#FFF2C6";
  const goldMain = "#E8C574";
  const goldWarm = "#C99E48";

  // Concentric antique-gold hairline rings
  const ringSpecs: ReadonlyArray<{ r: number; width: number; alpha: number }> = [
    { r: 244, width: 1.8, alpha: 0.72 },
    { r: 236, width: 0.9, alpha: 0.42 },
    { r: 204, width: 1.3, alpha: 0.62 },
    { r: 196, width: 0.8, alpha: 0.34 },
    { r: 154, width: 1.1, alpha: 0.45 },
    { r: 122, width: 0.9, alpha: 0.32 },
  ];

  for (const ring of ringSpecs) {
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
    ctx.strokeStyle = hexToRgba(goldMain, ring.alpha);
    ctx.lineWidth = ring.width;
    ctx.stroke();
  }

  // 72 fine zodiacal degree ticks + 24 medium ticks + 12 primary house dividers
  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const isMedium = i % 3 === 0;

    const rOuter = 243;
    const rInner = isMajor ? 196 : isMedium ? 224 : 231;

    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * rInner, Math.sin(angle) * rInner);
    ctx.lineTo(Math.cos(angle) * rOuter, Math.sin(angle) * rOuter);
    ctx.strokeStyle = isMajor
      ? hexToRgba(goldBright, 0.78)
      : hexToRgba(goldMain, isMedium ? 0.5 : 0.3);
    ctx.lineWidth = isMajor ? 1.5 : isMedium ? 1.0 : 0.75;
    ctx.stroke();
  }

  // Sacred geometry overlapping hexagrams (dual equilateral triangles + rotated pair)
  const drawPolygon = (
    sides: number,
    radius: number,
    rotation: number,
    alpha: number,
    lineWidth: number,
  ) => {
    ctx.beginPath();
    for (let i = 0; i <= sides; i += 1) {
      const a = rotation + (i / sides) * Math.PI * 2;
      const px = Math.cos(a) * radius;
      const py = Math.sin(a) * radius;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.strokeStyle = hexToRgba(goldWarm, alpha);
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  };

  drawPolygon(12, 196, 0, 0.34, 1.0);
  drawPolygon(6, 196, 0, 0.3, 0.9);
  drawPolygon(6, 196, Math.PI / 6, 0.3, 0.9);
  drawPolygon(3, 154, -Math.PI / 2, 0.26, 0.95);
  drawPolygon(3, 154, Math.PI / 2, 0.26, 0.95);

  // 12 stylized vector celestial glyphs & star nodes positioned in the zodiacal track
  for (let i = 0; i < 12; i += 1) {
    const midAngle = ((i + 0.5) / 12) * Math.PI * 2;
    const nodeAngle = (i / 12) * Math.PI * 2;

    // 4-point star diamond at each major divider
    const nx = Math.cos(nodeAngle) * 196;
    const ny = Math.sin(nodeAngle) * 196;
    ctx.fillStyle = hexToRgba(goldBright, 0.85);
    ctx.beginPath();
    ctx.arc(nx, ny, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Vector celestial rune in the zodiac band (r ≈ 218)
    ctx.save();
    ctx.rotate(midAngle + Math.PI / 2);
    ctx.translate(0, -219);
    ctx.strokeStyle = hexToRgba(goldBright, 0.76);
    ctx.fillStyle = hexToRgba(goldBright, 0.76);
    ctx.lineWidth = 1.25;

    const variant = i % 4;
    if (variant === 0) {
      // Solar circle with center dot
      ctx.beginPath();
      ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 1.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 1) {
      // Crescent moon & star
      ctx.beginPath();
      ctx.arc(0, 0, 6.4, 0.45, Math.PI * 2 - 0.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(2.8, 0, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 2) {
      // Celestial diamond & cross-ray
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 7);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
    } else {
      // Astral chalice / zodiac arc
      ctx.beginPath();
      ctx.arc(0, -2.5, 5.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 2.7);
      ctx.lineTo(0, 7.5);
      ctx.moveTo(-4, 5.5);
      ctx.lineTo(4, 5.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Soft golden luminous ring bloom
  const bloom = ctx.createRadialGradient(0, 0, 185, 0, 0, 252);
  bloom.addColorStop(0.0, "rgba(232, 197, 116, 0)");
  bloom.addColorStop(0.45, "rgba(232, 197, 116, 0.08)");
  bloom.addColorStop(0.75, "rgba(255, 242, 198, 0.11)");
  bloom.addColorStop(1.0, "rgba(232, 197, 116, 0)");
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(0, 0, 252, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  return finalizeTexture(canvas, { srgb: true, anisotropy: 4 });
}

/**
 * Dual-band antique gold & amethyst translucent planetary ring texture with a Cassini-style
 * dark gap separating inner and outer bands (concentric 512x512 map compatible with THREE.RingGeometry).
 */
export function createSaturnRingTexture(): THREE.CanvasTexture {
  const size = 512;
  const half = size * 0.5;
  const { canvas, ctx } = createCanvas2D(size, size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const paleGold = hexToRgb("#FFF2C6");
  const antiqueGold = hexToRgb("#E8C574");
  const warmBronze = hexToRgb("#B8863B");
  const amethyst = hexToRgb("#A855F7");
  const softLavender = hexToRgb("#D8B4FE");

  for (let y = 0; y < size; y += 1) {
    const dy = (y - half + 0.5) / half;
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half + 0.5) / half;
      const r = Math.hypot(dx, dy);
      const idx = (y * size + x) * 4;

      if (r < 0.31 || r > 0.99) {
        data[idx + 3] = 0;
        continue;
      }

      const theta = Math.atan2(dy, dx);

      // Fine concentric ringlets + delicate azimuthal dust sparkle
      const ringlets =
        0.52 +
        0.24 * Math.sin(r * 135) +
        0.14 * Math.sin(r * 280 + 1.1) +
        0.1 * Math.cos(r * 58 - 0.5);
      const shimmer =
        0.92 +
        0.08 * Math.sin(theta * 5 + r * 24) +
        0.05 * Math.cos(theta * 11 - r * 35);

      // Inner gossamer + amethyst-gold band (0.32 -> 0.67)
      const innerBand =
        smoothstep(0.32, 0.44, r) * smoothstep(0.685, 0.655, r);

      // Cassini dark division around r ≈ 0.675 - 0.735
      const cassiniResidual =
        smoothstep(0.655, 0.685, r) * smoothstep(0.745, 0.715, r) * 0.04;

      // Outer radiant antique-gold band (0.72 -> 0.97)
      const outerBand =
        smoothstep(0.715, 0.748, r) * smoothstep(0.985, 0.905, r);

      // Narrow Encke-like outer edge accent
      const outerHighlight = Math.exp(-Math.pow((r - 0.84) / 0.025, 2)) * 0.35;

      let rgb: RgbTuple;
      if (r < 0.69) {
        const t = clamp((r - 0.34) / 0.34, 0, 1);
        const base = mixRgb(amethyst, antiqueGold, smoothstep(0.18, 0.85, t));
        rgb = mixRgb(base, softLavender, 0.22 * (1 - t));
      } else {
        const t = clamp((r - 0.72) / 0.25, 0, 1);
        const base = mixRgb(antiqueGold, paleGold, smoothstep(0.1, 0.55, t));
        rgb = mixRgb(base, warmBronze, smoothstep(0.65, 1.0, t) * 0.55);
        rgb = mixRgb(rgb, amethyst, smoothstep(0.75, 1.0, t) * 0.28);
      }

      rgb = mixRgb(rgb, paleGold, clamp(outerHighlight + ringlets * 0.16, 0, 0.6));

      const bandDensity =
        innerBand * (0.42 + 0.42 * ringlets) +
        outerBand * (0.56 + 0.38 * ringlets) +
        cassiniResidual;

      const alpha = clamp(bandDensity * shimmer, 0, 0.94);

      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, { srgb: true, anisotropy: 4 });
}

/**
 * Generates an individual concentric planetary ring band texture ("inner-amethyst" or "outer-gold")
 * with fine ringlets and luminous edge highlights for dual-ring Saturnian planets.
 */
export function createPlanetaryRingBandTexture(
  variant: "inner-amethyst" | "outer-gold",
): THREE.CanvasTexture {
  const size = 512;
  const half = size * 0.5;
  const { canvas, ctx } = createCanvas2D(size, size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const isInner = variant === "inner-amethyst";
  const cCore = hexToRgb(isInner ? "#C084FC" : "#FFF2C6");
  const cMid = hexToRgb(isInner ? "#9333EA" : "#E8C574");
  const cEdge = hexToRgb(isInner ? "#E8C574" : "#A855F7");
  const cHighlight = hexToRgb("#FFF8DC");

  for (let y = 0; y < size; y += 1) {
    const dy = (y - half + 0.5) / half;
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half + 0.5) / half;
      const r = Math.hypot(dx, dy);
      const idx = (y * size + x) * 4;

      if (r < 0.32 || r > 0.99) {
        data[idx + 3] = 0;
        continue;
      }

      const theta = Math.atan2(dy, dx);
      const frac = clamp((r - 0.33) / 0.65, 0, 1);

      const env =
        smoothstep(0.0, 0.14, frac) * smoothstep(1.0, 0.84, frac);
      const fineRinglets =
        0.54 +
        0.24 * Math.sin(frac * 62.0 + (isInner ? 0.2 : 1.7)) +
        0.14 * Math.cos(frac * 134.0) +
        0.08 * Math.sin(frac * 28.0);
      const shimmer =
        0.92 +
        0.08 * Math.sin(theta * (isInner ? 6 : 9) + frac * 18.0);

      let rgb = mixRgb(cMid, cCore, smoothstep(0.12, 0.55, frac));
      rgb = mixRgb(rgb, cEdge, smoothstep(0.62, 0.96, frac) * 0.65);

      const brightEdge =
        Math.exp(-Math.pow((frac - (isInner ? 0.72 : 0.34)) / 0.08, 2)) * 0.42;
      rgb = mixRgb(rgb, cHighlight, clamp(brightEdge + fineRinglets * 0.14, 0, 0.65));

      const alpha = clamp(
        env * (isInner ? 0.54 + 0.4 * fineRinglets : 0.48 + 0.42 * fineRinglets) * shimmer,
        0,
        0.94,
      );

      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, { srgb: true, anisotropy: 4 });
}

interface EquirectangularPixelBuffers {
  width: number;
  height: number;
  mapCanvas: HTMLCanvasElement;
  mapCtx: CanvasRenderingContext2D;
  mapImg: ImageData;
  bumpCanvas: HTMLCanvasElement;
  bumpCtx: CanvasRenderingContext2D;
  bumpImg: ImageData;
  emissiveCanvas: HTMLCanvasElement;
  emissiveCtx: CanvasRenderingContext2D;
  emissiveImg: ImageData;
}

function createPlanetBuffers(
  width = 512,
  height = 256,
): EquirectangularPixelBuffers {
  const { canvas: mapCanvas, ctx: mapCtx } = createCanvas2D(width, height);
  const { canvas: bumpCanvas, ctx: bumpCtx } = createCanvas2D(width, height);
  const { canvas: emissiveCanvas, ctx: emissiveCtx } = createCanvas2D(
    width,
    height,
  );
  return {
    width,
    height,
    mapCanvas,
    mapCtx,
    mapImg: mapCtx.createImageData(width, height),
    bumpCanvas,
    bumpCtx,
    bumpImg: bumpCtx.createImageData(width, height),
    emissiveCanvas,
    emissiveCtx,
    emissiveImg: emissiveCtx.createImageData(width, height),
  };
}

function setPixel(
  data: Uint8ClampedArray,
  idx: number,
  r: number,
  g: number,
  b: number,
  a = 255,
): void {
  data[idx] = clamp(Math.round(r), 0, 255);
  data[idx + 1] = clamp(Math.round(g), 0, 255);
  data[idx + 2] = clamp(Math.round(b), 0, 255);
  data[idx + 3] = a;
}

function drawConstellationOverlay(
  mapCtx: CanvasRenderingContext2D,
  emissiveCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const rand = mulberry32(42077);

  // Delicate celestial meridian & latitude grid lines
  const drawGrid = (
    ctx: CanvasRenderingContext2D,
    strokeStyle: string,
    lineWidth: number,
  ) => {
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;

    for (let i = 0; i < 12; i += 1) {
      const x = (i / 12) * width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let j = 1; j <= 5; j += 1) {
      const y = (j / 6) * height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Tilted golden ecliptic sine wave (wraps seamlessly at u=0 and u=1)
    ctx.strokeStyle = hexToRgba("#E8C574", 0.55);
    ctx.lineWidth = lineWidth * 1.45;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 4) {
      const u = x / width;
      const y = height * (0.5 + 0.22 * Math.sin(u * Math.PI * 2 + 0.4));
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.restore();
  };

  drawGrid(mapCtx, hexToRgba("#38BDF8", 0.22), 0.9);
  drawGrid(emissiveCtx, hexToRgba("#38BDF8", 0.34), 1.0);

  // 12 zodiacal constellation networks spanning both hemispheres
  for (let c = 0; c < 12; c += 1) {
    const centerX = ((c + 0.5) / 12) * width + (rand() - 0.5) * 14;
    const centerY =
      height * (c % 2 === 0 ? 0.34 : 0.66) + (rand() - 0.5) * (height * 0.16);
    const starCount = 5 + Math.floor(rand() * 3);
    const stars: Array<{ x: number; y: number; size: number; gold: boolean }> =
      [];

    for (let s = 0; s < starCount; s += 1) {
      const spreadX = (rand() - 0.5) * 44;
      const spreadY = (rand() - 0.5) * 34;
      stars.push({
        x: centerX + spreadX,
        y: clamp(centerY + spreadY, 22, height - 22),
        size: 1.4 + rand() * 1.7,
        gold: s === 0 || rand() > 0.62,
      });
    }

    const drawCluster = (
      ctx: CanvasRenderingContext2D,
      lineAlpha: number,
      glowScale: number,
    ) => {
      for (const offset of [-width, 0, width]) {
        ctx.save();
        ctx.strokeStyle = hexToRgba(
          c % 2 === 0 ? "#7DD3FC" : "#FDE68A",
          lineAlpha,
        );
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        for (let s = 0; s < stars.length - 1; s += 1) {
          ctx.moveTo(stars[s].x + offset, stars[s].y);
          ctx.lineTo(stars[s + 1].x + offset, stars[s + 1].y);
        }
        if (stars.length > 3) {
          ctx.moveTo(stars[1].x + offset, stars[1].y);
          ctx.lineTo(stars[stars.length - 1].x + offset, stars[stars.length - 1].y);
        }
        ctx.stroke();

        for (const star of stars) {
          const sx = star.x + offset;
          const sy = star.y;
          if (sx < -16 || sx > width + 16) continue;
          const color = star.gold ? "#FFF2C6" : "#BAE6FD";
          const haloRadius = star.size * 3.2 * glowScale;
          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, haloRadius);
          grad.addColorStop(0.0, hexToRgba("#FFFFFF", 0.95));
          grad.addColorStop(0.35, hexToRgba(color, 0.72));
          grad.addColorStop(1.0, hexToRgba(color, 0.0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, haloRadius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    drawCluster(mapCtx, 0.58, 0.9);
    drawCluster(emissiveCtx, 0.82, 1.15);
  }

  // Fine starlight dust points
  for (let i = 0; i < 160; i += 1) {
    const sx = rand() * width;
    const sy = 14 + rand() * (height - 28);
    const radius = 0.55 + rand() * 0.95;
    const hex = i % 3 === 0 ? "#FFF2C6" : "#BAE6FD";
    const alpha = 0.35 + rand() * 0.55;

    mapCtx.fillStyle = hexToRgba(hex, alpha);
    mapCtx.beginPath();
    mapCtx.arc(sx, sy, radius, 0, Math.PI * 2);
    mapCtx.fill();

    emissiveCtx.fillStyle = hexToRgba(hex, alpha * 0.9);
    emissiveCtx.beginPath();
    emissiveCtx.arc(sx, sy, radius * 1.15, 0, Math.PI * 2);
    emissiveCtx.fill();
  }
}

function drawSunMoonFiligreeOverlay(
  mapCtx: CanvasRenderingContext2D,
  emissiveCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const drawFiligree = (
    ctx: CanvasRenderingContext2D,
    goldAlpha: number,
    silverAlpha: number,
  ) => {
    ctx.save();

    // Twin interlocking solar-lunar sinusoidal eclipse bands
    ctx.strokeStyle = hexToRgba("#FFF2C6", goldAlpha);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 4) {
      const u = x / width;
      const y = height * (0.5 + 0.16 * Math.sin(u * Math.PI * 2));
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = hexToRgba("#E2E8F0", silverAlpha);
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 4) {
      const u = x / width;
      const y = height * (0.5 - 0.16 * Math.sin(u * Math.PI * 2));
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Equatorial imperial calendar tick rings
    const eqY = height * 0.5;
    ctx.strokeStyle = hexToRgba("#E8C574", goldAlpha * 0.65);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, eqY - 18);
    ctx.lineTo(width, eqY - 18);
    ctx.moveTo(0, eqY + 18);
    ctx.lineTo(width, eqY + 18);
    ctx.stroke();

    for (let i = 0; i < 24; i += 1) {
      const x = (i / 24) * width;
      const tickH = i % 2 === 0 ? 7 : 4;
      ctx.beginPath();
      ctx.moveTo(x, eqY - 18);
      ctx.lineTo(x, eqY - 18 + tickH);
      ctx.moveTo(x, eqY + 18);
      ctx.lineTo(x, eqY + 18 - tickH);
      ctx.stroke();
    }

    ctx.restore();
  };

  drawFiligree(mapCtx, 0.55, 0.42);
  drawFiligree(emissiveCtx, 0.72, 0.48);
}

/**
 * Generates bespoke seamless equirectangular 512x256 procedural surface textures
 * (albedo map, optional bumpMap & emissiveMap) for each of the 6 celestial bodies.
 */
export function createPlanetSurfaceTextures(
  kind: CelestialBodyKind,
): PlanetSurfaceTextureSet {
  const width = 512;
  const height = 256;
  const buffers = createPlanetBuffers(width, height);
  const { mapImg, bumpImg, emissiveImg } = buffers;
  const mapData = mapImg.data;
  const bumpData = bumpImg.data;
  const emissiveData = emissiveImg.data;

  // Palette definitions per celestial body
  const pIndigo = hexToRgb("#141236");
  const pDeepViolet = hexToRgb("#3B0764");
  const pRoyalViolet = hexToRgb("#7E22CE");
  const pAmethyst = hexToRgb("#B975F9");
  const pGold = hexToRgb("#E8C574");
  const pPaleGold = hexToRgb("#FFF2C6");

  const pSapphireAbyss = hexToRgb("#040E24");
  const pSapphireDark = hexToRgb("#091E46");
  const pSapphireMid = hexToRgb("#12418A");
  const pCerulean = hexToRgb("#0EA5E9");
  const pSkyGlow = hexToRgb("#7DD3FC");
  const pCloudWhite = hexToRgb("#E0F2FE");

  const pObsidian = hexToRgb("#0A0F15");
  const pBasalt = hexToRgb("#1C2530");
  const pSlateRock = hexToRgb("#334152");
  const pJadeDeep = hexToRgb("#047857");
  const pJadeCore = hexToRgb("#10B981");
  const pJadeBright = hexToRgb("#6EE7B7");
  const pJadeHot = hexToRgb("#D1FAE5");

  const pRoseDeep = hexToRgb("#7F1540");
  const pRoseMid = hexToRgb("#EC4899");
  const pRoseLight = hexToRgb("#F9A8D4");
  const pCoralGold = hexToRgb("#F59E0B");
  const pChampagne = hexToRgb("#FEF3C7");

  const pBronzeDark = hexToRgb("#5C370E");
  const pAntiqueGold = hexToRgb("#D4A143");
  const pSunGold = hexToRgb("#F3D27D");
  const pSilverMist = hexToRgb("#E2E8F0");

  const pGlacierDeep = hexToRgb("#172E6E");
  const pGlacierMid = hexToRgb("#0284C7");
  const pFrostCyan = hexToRgb("#7DD3FC");
  const pIceWhite = hexToRgb("#F0F9FF");

  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const theta = u * Math.PI * 2;
      const sx = sinPhi * Math.cos(theta);
      const sy = cosPhi;
      const sz = sinPhi * Math.sin(theta);
      const idx = (y * width + x) * 4;

      if (kind === "saturn-violet") {
        // High-contrast turbulent Saturnian cloud bands + golden cyclonic eddies
        const warp = fbm3D(sx * 2.5 + 3.1, sy * 2.5, sz * 2.5 + 1.7, 4);
        const eddy = fbm3D(
          sx * 5.2 + warp * 2.2,
          sy * 4.0 - warp * 1.5,
          sz * 5.2 + warp * 1.8,
          4,
        );
        const microShear = fbm3D(sx * 10.0 + eddy, sy * 7.5, sz * 10.0 - eddy, 2);
        const lat = sy * 6.8 + (warp - 0.5) * 2.7 + (eddy - 0.5) * 1.15;
        const bandA = 0.5 + 0.5 * Math.sin(lat * Math.PI);
        const bandB = 0.5 + 0.5 * Math.cos(lat * 1.85 + eddy * 2.6);

        // Swirling golden storm vortex near mid-latitude
        const stormDist = Math.hypot(sx - 0.62, sy - 0.18, sz - 0.74);
        const stormEye = Math.exp(-Math.pow(stormDist / 0.28, 2));
        const stormRim =
          Math.exp(-Math.pow((stormDist - 0.24) / 0.08, 2)) * 0.7;

        let rgb = mixRgb(pIndigo, pDeepViolet, smoothstep(0.12, 0.84, bandA));
        rgb = mixRgb(rgb, pRoyalViolet, smoothstep(0.22, 0.82, bandB));
        rgb = mixRgb(
          rgb,
          pAmethyst,
          smoothstep(0.46, 0.9, eddy * 0.72 + microShear * 0.34) * 0.78,
        );

        const goldVein = clamp(
          smoothstep(0.64, 0.92, bandA * 0.52 + eddy * 0.58) +
            stormEye * 0.82 +
            stormRim * 0.5,
          0,
          1,
        );
        rgb = mixRgb(rgb, pGold, goldVein * 0.78);
        rgb = mixRgb(rgb, pPaleGold, clamp(stormEye * 0.6 + stormRim * 0.3, 0, 1));

        const bumpVal =
          clamp(
            0.22 + bandA * 0.34 + eddy * 0.3 + microShear * 0.16 + stormRim * 0.22,
            0,
            1,
          ) * 255;
        const emIntensity = clamp(goldVein * 0.44 + stormEye * 0.48, 0, 1);

        setPixel(mapData, idx, rgb[0], rgb[1], rgb[2]);
        setPixel(bumpData, idx, bumpVal, bumpVal, bumpVal);
        setPixel(
          emissiveData,
          idx,
          lerp(pAmethyst[0], pGold[0], goldVein) * emIntensity * 0.5,
          lerp(pAmethyst[1], pGold[1], goldVein) * emIntensity * 0.45,
          lerp(pAmethyst[2], pGold[2], goldVein) * emIntensity * 0.55,
        );
      } else if (kind === "star-globe") {
        // High-contrast luminous sapphire-blue swirling cloud decks + celestial ocean depths
        const swirlWarp = fbm3D(sx * 2.4 + 7.2, sy * 2.4 + 1.4, sz * 2.4 + 4.3, 4);
        const cloudFlow = fbm3D(
          sx * 4.6 + swirlWarp * 2.35,
          sy * 3.8 - swirlWarp * 1.65,
          sz * 4.6 + swirlWarp * 1.9 + 2.8,
          4,
        );
        const wisp = ridged3D(
          sx * 5.2 - swirlWarp * 1.8,
          sy * 4.5 + cloudFlow * 1.4,
          sz * 5.2 + swirlWarp * 1.5,
          3,
        );
        const swirlBand =
          0.5 + 0.5 * Math.sin((sy * 4.4 + (swirlWarp - 0.5) * 2.8) * Math.PI);
        const cloudDensity = clamp(
          smoothstep(0.36, 0.84, cloudFlow * 0.65 + swirlBand * 0.45) +
            Math.pow(Math.max(0, smoothstep(0.58, 0.94, wisp)), 1.8) * 0.55,
          0,
          1,
        );

        let rgb = mixRgb(
          pSapphireAbyss,
          pSapphireDark,
          smoothstep(0.14, 0.72, swirlWarp),
        );
        rgb = mixRgb(rgb, pSapphireMid, smoothstep(0.24, 0.78, cloudFlow));
        rgb = mixRgb(rgb, pCerulean, smoothstep(0.3, 0.8, cloudDensity) * 0.85);
        rgb = mixRgb(rgb, pSkyGlow, smoothstep(0.56, 0.92, cloudDensity) * 0.78);
        rgb = mixRgb(
          rgb,
          pCloudWhite,
          smoothstep(0.76, 0.98, cloudDensity) * 0.62,
        );

        const bumpVal =
          clamp(0.18 + cloudDensity * 0.64 + wisp * 0.18, 0, 1) * 255;
        const softGlow = smoothstep(0.68, 0.97, cloudDensity) * 0.24;

        setPixel(mapData, idx, rgb[0], rgb[1], rgb[2]);
        setPixel(bumpData, idx, bumpVal, bumpVal, bumpVal);
        setPixel(
          emissiveData,
          idx,
          pSkyGlow[0] * softGlow,
          pSkyGlow[1] * softGlow,
          pSkyGlow[2] * softGlow,
        );
      } else if (kind === "jade-meteorite") {
        // Craggy basalt & obsidian meteorite facets + vivid blazing emerald-jade fissures
        const rockMacro = fbm3D(sx * 3.2 + 1.5, sy * 3.2 + 8.3, sz * 3.2 + 2.2, 4);
        const rockMicro = fbm3D(sx * 12.5 + 4.0, sy * 12.5, sz * 12.5 + 6.0, 3);
        const craterPits = ridged3D(sx * 6.4 + 3.1, sy * 6.4 + 2.2, sz * 6.4, 2);
        const warpX = (rockMacro - 0.5) * 1.25;
        const warpY =
          (fbm3D(sx * 2.8 + 9.2, sy * 2.8, sz * 2.8 + 3.4, 3) - 0.5) * 1.25;

        const crackPrimary = ridged3D(
          sx * 3.4 + warpX + 12.1,
          sy * 3.4 + warpY + 4.7,
          sz * 3.4 + warpX * 0.7 + 6.3,
          3,
        );
        const crackSecondary = ridged3D(
          sx * 6.8 - warpY + 2.5,
          sy * 6.8 + warpX + 11.0,
          sz * 6.8 + 8.4,
          2,
        );

        const crackMask = clamp(
          Math.pow(Math.max(0, smoothstep(0.6, 0.96, crackPrimary)), 1.75) +
            Math.pow(Math.max(0, smoothstep(0.7, 0.97, crackSecondary)), 2.1) *
              0.78,
          0,
          1,
        );
        const crackCore = smoothstep(0.38, 0.92, crackMask);
        const crackHeart = smoothstep(0.72, 0.99, crackMask);

        let rgb = mixRgb(pObsidian, pBasalt, smoothstep(0.2, 0.78, rockMacro));
        rgb = mixRgb(
          rgb,
          pSlateRock,
          smoothstep(0.45, 0.92, rockMicro * 0.7 + craterPits * 0.35) * 0.68,
        );
        rgb = mixRgb(rgb, pJadeDeep, smoothstep(0.05, 0.38, crackMask) * 0.88);
        rgb = mixRgb(rgb, pJadeCore, crackMask * 0.98);
        rgb = mixRgb(rgb, pJadeBright, crackCore * 0.92);
        rgb = mixRgb(rgb, pJadeHot, crackHeart * 0.85);

        // Deeply sculpted rocky bump map with sharp recessed glowing jade fissures
        const rockHeight = rockMacro * 0.5 + rockMicro * 0.35 + craterPits * 0.15;
        const bumpVal = clamp(rockHeight * (1 - crackMask * 0.86), 0, 1) * 255;

        const emR =
          lerp(pJadeCore[0], pJadeHot[0], crackHeart) * crackMask * 1.25;
        const emG =
          lerp(pJadeCore[1], pJadeHot[1], crackHeart) * crackMask * 1.38;
        const emB =
          lerp(pJadeCore[2], pJadeHot[2], crackHeart) * crackMask * 1.18;

        setPixel(mapData, idx, rgb[0], rgb[1], rgb[2]);
        setPixel(bumpData, idx, bumpVal, bumpVal, bumpVal);
        setPixel(emissiveData, idx, emR, emG, emB);
      } else if (kind === "venus-rose") {
        // Silky warm rose-gold & champagne swirling Venusian chevron clouds
        const swirl = fbm3D(sx * 2.7 + 5.1, sy * 2.3 + 3.8, sz * 2.7 + 9.2, 4);
        const billow = fbm3D(
          sx * 5.2 + swirl * 2.0,
          sy * 4.0 - swirl * 1.4,
          sz * 5.2 + swirl * 1.6,
          4,
        );
        const chevron =
          0.5 + 0.5 * Math.sin((sy * 4.6 + (swirl - 0.5) * 2.9) * Math.PI);

        let rgb = mixRgb(pRoseDeep, pRoseMid, smoothstep(0.14, 0.74, chevron));
        rgb = mixRgb(rgb, pRoseLight, smoothstep(0.32, 0.82, billow) * 0.58);
        rgb = mixRgb(rgb, pCoralGold, smoothstep(0.42, 0.86, billow) * 0.65);
        rgb = mixRgb(
          rgb,
          pChampagne,
          smoothstep(0.58, 0.94, chevron * 0.55 + billow * 0.55) * 0.84,
        );

        const bumpVal =
          clamp(0.24 + chevron * 0.38 + billow * 0.38, 0, 1) * 255;
        const glow =
          smoothstep(0.62, 0.96, billow * 0.6 + chevron * 0.4) * 0.3;

        setPixel(mapData, idx, rgb[0], rgb[1], rgb[2]);
        setPixel(bumpData, idx, bumpVal, bumpVal, bumpVal);
        setPixel(
          emissiveData,
          idx,
          lerp(pRoseMid[0], pChampagne[0], glow) * glow,
          lerp(pRoseMid[1], pChampagne[1], glow) * glow,
          lerp(pRoseMid[2], pChampagne[2], glow) * glow,
        );
      } else if (kind === "sun-moon-gold") {
        // Opulent antique gold & silver-champagne marbled solar-lunar surface
        const marbleA = fbm3D(sx * 2.9 + 4.4, sy * 2.9 + 6.1, sz * 2.9 + 1.9, 4);
        const marbleB = fbm3D(
          sx * 5.4 + marbleA * 2.2,
          sy * 5.4 - marbleA * 1.8,
          sz * 5.4 + marbleA * 1.6,
          4,
        );
        const ridge = ridged3D(
          sx * 4.0 + marbleA * 1.3,
          sy * 4.0 - marbleB * 0.95,
          sz * 4.0 + 2.4,
          3,
        );
        const gildedVein = Math.pow(
          Math.max(0, smoothstep(0.64, 0.95, ridge)),
          1.9,
        );
        const silverSweep =
          smoothstep(0.56, 0.9, marbleB) * smoothstep(0.08, 0.72, Math.abs(sy));

        let rgb = mixRgb(
          pBronzeDark,
          pAntiqueGold,
          smoothstep(0.16, 0.72, marbleA),
        );
        rgb = mixRgb(rgb, pSunGold, smoothstep(0.32, 0.85, marbleB) * 0.8);
        rgb = mixRgb(rgb, pSilverMist, silverSweep * 0.48);
        rgb = mixRgb(rgb, pPaleGold, gildedVein * 0.88);

        const bumpVal =
          clamp(0.22 + marbleB * 0.46 + gildedVein * 0.32, 0, 1) * 255;

        setPixel(mapData, idx, rgb[0], rgb[1], rgb[2]);
        setPixel(bumpData, idx, bumpVal, bumpVal, bumpVal);
        setPixel(
          emissiveData,
          idx,
          pPaleGold[0] * gildedVein * 0.68,
          pPaleGold[1] * gildedVein * 0.62,
          pSunGold[2] * gildedVein * 0.38,
        );
      } else {
        // "ice-comet": Crystalline glacier blue, frost cyan & silver-white faceted ice core
        const iceMacro = fbm3D(
          sx * 3.5 + 8.1,
          sy * 3.5 + 2.3,
          sz * 3.5 + 5.7,
          4,
        );
        const facetNoise = ridged3D(
          sx * 5.8 + 1.1,
          sy * 5.8 + 7.2,
          sz * 5.8 + 3.9,
          3,
        );
        const frostCrack = Math.pow(
          Math.max(
            0,
            smoothstep(
              0.64,
              0.96,
              ridged3D(sx * 6.8 + iceMacro, sy * 6.8, sz * 6.8 - iceMacro, 3),
            ),
          ),
          2.0,
        );

        let rgb = mixRgb(
          pGlacierDeep,
          pGlacierMid,
          smoothstep(0.2, 0.74, iceMacro),
        );
        rgb = mixRgb(
          rgb,
          pFrostCyan,
          smoothstep(0.3, 0.82, facetNoise) * 0.84,
        );
        rgb = mixRgb(
          rgb,
          pIceWhite,
          clamp(
            frostCrack * 0.94 + smoothstep(0.72, 0.98, facetNoise) * 0.62,
            0,
            1,
          ),
        );

        const bumpVal =
          clamp(0.16 + facetNoise * 0.58 + frostCrack * 0.26, 0, 1) * 255;
        const sparkle = clamp(
          frostCrack * 0.95 + smoothstep(0.82, 0.99, facetNoise) * 0.45,
          0,
          1,
        );

        setPixel(mapData, idx, rgb[0], rgb[1], rgb[2]);
        setPixel(bumpData, idx, bumpVal, bumpVal, bumpVal);
        setPixel(
          emissiveData,
          idx,
          lerp(pFrostCyan[0], pIceWhite[0], frostCrack) * sparkle * 0.95,
          lerp(pFrostCyan[1], pIceWhite[1], frostCrack) * sparkle * 1.0,
          lerp(pFrostCyan[2], pIceWhite[2], frostCrack) * sparkle * 1.08,
        );
      }
    }
  }

  buffers.mapCtx.putImageData(mapImg, 0, 0);
  buffers.bumpCtx.putImageData(bumpImg, 0, 0);
  buffers.emissiveCtx.putImageData(emissiveImg, 0, 0);

  if (kind === "star-globe") {
    drawConstellationOverlay(buffers.mapCtx, buffers.emissiveCtx, width, height);
  } else if (kind === "sun-moon-gold") {
    drawSunMoonFiligreeOverlay(
      buffers.mapCtx,
      buffers.emissiveCtx,
      width,
      height,
    );
  }

  return {
    map: finalizeTexture(buffers.mapCanvas, {
      srgb: true,
      repeatX: true,
      anisotropy: 4,
    }),
    bumpMap: finalizeTexture(buffers.bumpCanvas, {
      srgb: false,
      repeatX: true,
      anisotropy: 4,
    }),
    emissiveMap: finalizeTexture(buffers.emissiveCanvas, {
      srgb: true,
      repeatX: true,
      anisotropy: 4,
    }),
  };
}

/**
 * Detailed cratered satellite surface + bump map pair for orbiting moons.
 */
export function createMoonTextures(tint: "silver" | "rose"): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const width = 256;
  const height = 128;
  const { canvas, ctx } = createCanvas2D(width, height);
  const { canvas: bumpCanvas, ctx: bumpCtx } = createCanvas2D(width, height);
  const img = ctx.createImageData(width, height);
  const bumpImg = bumpCtx.createImageData(width, height);
  const data = img.data;
  const bumpData = bumpImg.data;

  const darkTone = hexToRgb(tint === "silver" ? "#334155" : "#831843");
  const midTone = hexToRgb(tint === "silver" ? "#94A3B8" : "#F472B6");
  const brightTone = hexToRgb(tint === "silver" ? "#F1F5F9" : "#FCE7F3");
  const warmHint = hexToRgb(tint === "silver" ? "#CBD5E1" : "#FDE68A");

  const seedShift = tint === "silver" ? 13.7 : 41.3;

  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const theta = u * Math.PI * 2;
      const sx = sinPhi * Math.cos(theta);
      const sy = cosPhi;
      const sz = sinPhi * Math.sin(theta);

      const maria = fbm3D(
        sx * 2.8 + seedShift,
        sy * 2.8 + 2.1,
        sz * 2.8 + seedShift,
        4,
      );
      const dust = fbm3D(sx * 10.5 + 3.2, sy * 10.5, sz * 10.5 + 5.1, 2);

      let rgb = mixRgb(darkTone, midTone, smoothstep(0.22, 0.72, maria));
      rgb = mixRgb(
        rgb,
        brightTone,
        smoothstep(0.48, 0.88, maria * 0.65 + dust * 0.45),
      );
      rgb = mixRgb(rgb, warmHint, smoothstep(0.68, 0.96, dust) * 0.25);

      const idx = (y * width + x) * 4;
      setPixel(data, idx, rgb[0], rgb[1], rgb[2]);
      const hVal = clamp(0.45 + maria * 0.35 + dust * 0.2, 0, 1) * 255;
      setPixel(bumpData, idx, hVal, hVal, hVal);
    }
  }

  ctx.putImageData(img, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  // Shaded impact craters with dark basin floors and sunlit raised rims
  const rand = mulberry32(tint === "silver" ? 99123 : 77431);
  const rimColor = tint === "silver" ? "#FFFFFF" : "#FEF3C7";
  const floorColor = tint === "silver" ? "#1E293B" : "#701A75";

  for (let i = 0; i < 44; i += 1) {
    const cx = rand() * width;
    const cy = 10 + rand() * (height - 20);
    const radius = 2.2 + Math.pow(Math.max(0, rand()), 1.75) * 11.2;

    for (const offset of [-width, 0, width]) {
      const px = cx + offset;
      if (px < -radius - 4 || px > width + radius + 4) continue;

      // Raised outer crater rim (albedo + bump)
      ctx.strokeStyle = hexToRgba(rimColor, 0.46);
      ctx.lineWidth = Math.max(0.9, radius * 0.15);
      ctx.beginPath();
      ctx.arc(px, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      bumpCtx.strokeStyle = "rgba(255, 255, 255, 0.62)";
      bumpCtx.lineWidth = Math.max(1.0, radius * 0.18);
      bumpCtx.beginPath();
      bumpCtx.arc(px, cy, radius, 0, Math.PI * 2);
      bumpCtx.stroke();

      // Shaded crater interior (albedo + recessed bump)
      const grad = ctx.createRadialGradient(
        px - radius * 0.22,
        cy - radius * 0.22,
        radius * 0.1,
        px,
        cy,
        radius,
      );
      grad.addColorStop(0.0, hexToRgba(floorColor, 0.56));
      grad.addColorStop(0.72, hexToRgba(floorColor, 0.22));
      grad.addColorStop(1.0, hexToRgba(rimColor, 0.1));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, cy, radius * 0.94, 0, Math.PI * 2);
      ctx.fill();

      const bumpGrad = bumpCtx.createRadialGradient(
        px,
        cy,
        radius * 0.08,
        px,
        cy,
        radius * 0.92,
      );
      bumpGrad.addColorStop(0.0, "rgba(18, 18, 18, 0.85)");
      bumpGrad.addColorStop(0.75, "rgba(64, 64, 64, 0.45)");
      bumpGrad.addColorStop(1.0, "rgba(215, 215, 215, 0.0)");
      bumpCtx.fillStyle = bumpGrad;
      bumpCtx.beginPath();
      bumpCtx.arc(px, cy, radius * 0.92, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  }

  return {
    map: finalizeTexture(canvas, { srgb: true, repeatX: true, anisotropy: 4 }),
    bumpMap: finalizeTexture(bumpCanvas, {
      srgb: false,
      repeatX: true,
      anisotropy: 4,
    }),
  };
}

/**
 * Detailed cratered satellite surface texture for the Venus rose satellite and Sun-Moon silver moon.
 */
export function createMoonSurfaceTexture(
  tint: "silver" | "rose",
): THREE.CanvasTexture {
  const { map, bumpMap } = createMoonTextures(tint);
  bumpMap.dispose();
  return map;
}

const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  uniform float uHoverBoost;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = clamp(dot(-normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float exponent = max(uPower * 0.65, 1.15);
    float rim = pow(ndotv, exponent);
    float boost = 1.0 + uHoverBoost * 0.85;
    float alpha = clamp(rim * uIntensity * 1.65 * boost, 0.0, 1.0);
    vec3 haloColor = mix(
      uColor,
      vec3(1.0, 0.98, 0.94),
      clamp(rim * 0.34 + uHoverBoost * 0.14, 0.0, 0.5)
    );
    gl_FragColor = vec4(haloColor * alpha, alpha);
  }
`;

/**
 * Fresnel rim-glow atmospheric shell shader (AdditiveBlending, BackSide, depthWrite: false).
 * Animate `material.uniforms.uHoverBoost.value` (0 -> 1) to intensify the planetary aura on hover.
 */
export function createAtmosphereMaterial(
  colorHex: string,
  intensity = 0.85,
  power = 3.2,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: ATMOSPHERE_VERTEX_SHADER,
    fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uPower: { value: power },
      uHoverBoost: { value: 0.0 },
    },
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * Deterministically sculpts an IcosahedronGeometry into an authentic asymmetrical cosmic asteroid
 * with crisp ridges, bold rocky facets, multi-axis proportions, and seamless vertex displacement.
 */
export function createAsymmetricAsteroidGeometry(
  radius: number,
  seed: number,
  detail = 3,
  cragginess = 1.0,
): THREE.BufferGeometry {
  const geometry = new THREE.IcosahedronGeometry(radius, detail);
  const rand = mulberry32(seed);
  const cFactor = clamp(cragginess, 0.6, 1.8);

  // Asymmetric triaxial proportions so the asteroid never reads as a uniform sphere
  const scaleX = 0.84 + rand() * 0.34;
  const scaleY = 0.72 + rand() * 0.3;
  const scaleZ = 0.84 + rand() * 0.32;

  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const p3 = rand() * Math.PI * 2;
  const p4 = rand() * Math.PI * 2;
  const p5 = rand() * Math.PI * 2;
  const p6 = rand() * Math.PI * 2;

  const f1 = 2.1 + rand() * 0.9;
  const f2 = 3.7 + rand() * 1.4;
  const f3 = 6.2 + rand() * 2.2;

  // 4 deterministic impact crater depressions on the unit sphere
  const craters: Array<{
    x: number;
    y: number;
    z: number;
    size: number;
    depth: number;
  }> = [];
  for (let i = 0; i < 4; i += 1) {
    const theta = rand() * Math.PI * 2;
    const z = rand() * 2 - 1;
    const r = Math.sqrt(Math.max(0, 1 - z * z));
    craters.push({
      x: r * Math.cos(theta),
      y: z,
      z: r * Math.sin(theta),
      size: 0.34 + rand() * 0.24,
      depth: (0.09 + rand() * 0.08) * cFactor,
    });
  }

  const posAttr = geometry.attributes.position;
  const vertex = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i += 1) {
    vertex.fromBufferAttribute(posAttr, i);
    const len = vertex.length();
    if (len === 0) continue;

    const nx = vertex.x / len;
    const ny = vertex.y / len;
    const nz = vertex.z / len;

    // Smooth 3D trigonometric macro lobes + bold angular faceted ridges
    const lobe =
      (Math.sin(nx * f1 + p1) * Math.cos(ny * f1 + p2) * 0.15 +
        Math.sin(nz * f1 + p3) * Math.cos(nx * (f1 * 0.85) + p4) * 0.12) *
      cFactor;

    const ridge =
      ((0.5 - Math.abs(Math.sin(nx * f2 + ny * 2.3 + p5))) * 0.13 +
        (0.5 - Math.abs(Math.cos(ny * f2 - nz * 2.7 + p6))) * 0.11) *
      cFactor;

    const microFacet =
      Math.sin((nx + ny) * f3 + p2) *
      Math.cos((nz - nx) * f3 + p4) *
      0.052 *
      cFactor;

    // Concave impact basins
    let craterOffset = 0;
    for (const crater of craters) {
      const dot = nx * crater.x + ny * crater.y + nz * crater.z;
      const dist = Math.sqrt(Math.max(0, 2 - 2 * dot));
      if (dist < crater.size) {
        const t = dist / Math.max(crater.size, 0.0001);
        const bowl = Math.cos(t * Math.PI * 0.5);
        craterOffset -= bowl * bowl * crater.depth;
      }
    }

    const disp = clamp(1 + lobe + ridge + microFacet + craterOffset, 0.62, 1.42);

    posAttr.setXYZ(
      i,
      nx * radius * disp * scaleX,
      ny * radius * disp * scaleY,
      nz * radius * disp * scaleZ,
    );
  }

  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

const MATERIAL_TEXTURE_KEYS = [
  "map",
  "bumpMap",
  "emissiveMap",
  "alphaMap",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "aoMap",
  "lightMap",
  "envMap",
  "displacementMap",
  "specularMap",
  "clearcoatMap",
  "clearcoatRoughnessMap",
  "clearcoatNormalMap",
  "sheenColorMap",
  "sheenRoughnessMap",
  "transmissionMap",
  "thicknessMap",
  "gradientMap",
] as const;

function collectMaterialTextures(
  material: THREE.Material,
  textures: Set<THREE.Texture>,
): void {
  const record = material as unknown as Record<string, unknown>;
  for (const key of MATERIAL_TEXTURE_KEYS) {
    const value = record[key];
    if (value instanceof THREE.Texture) {
      textures.add(value);
    }
  }

  if (material instanceof THREE.ShaderMaterial) {
    for (const uniform of Object.values(material.uniforms)) {
      const value = uniform?.value;
      if (value instanceof THREE.Texture) {
        textures.add(value);
      } else if (Array.isArray(value)) {
        for (const item of value) {
          if (item instanceof THREE.Texture) {
            textures.add(item);
          }
        }
      }
    }
  }
}

/**
 * Recursively disposes every BufferGeometry, Material (single or array), and attached Texture
 * (including ShaderMaterial uniform textures) inside a Three.js scene graph to prevent WebGL leaks.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((node) => {
    const candidate = node as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };

    if (candidate.geometry instanceof THREE.BufferGeometry) {
      geometries.add(candidate.geometry);
    }

    if (Array.isArray(candidate.material)) {
      for (const mat of candidate.material) {
        if (mat instanceof THREE.Material) {
          materials.add(mat);
          collectMaterialTextures(mat, textures);
        }
      }
    } else if (candidate.material instanceof THREE.Material) {
      materials.add(candidate.material);
      collectMaterialTextures(candidate.material, textures);
    }
  });

  for (const texture of textures) {
    texture.dispose();
  }
  for (const material of materials) {
    material.dispose();
  }
  for (const geometry of geometries) {
    geometry.dispose();
  }
}
