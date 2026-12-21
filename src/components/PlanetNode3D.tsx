"use client";

import type React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export type PlanetId =
  | "boi-toan"
  | "ban-do-sao"
  | "tuoi-menh"
  | "su-nghiep-tinh-duyen"
  | "ngay-dep"
  | "ngay-le";

export interface PlanetDefinition {
  id: PlanetId;
  href: string;
  title: string;
  description: string;
  desktopSize: number;
  mobileSize: number;
  accentColor: string;
  haloColor: string;
  rimColor: string;
  orbitIndex: number;
  tiltDeg: number;
  initialPhaseDeg: number;
  angularSpeed: number;
}

export interface TooltipPlacement {
  vertical: "above" | "below";
  horizontal: "center" | "left" | "right";
}

interface PlanetNode3DProps {
  planet: PlanetDefinition;
  isMobile: boolean;
  isActive: boolean;
  isWarping: boolean;
  isTargetWarp: boolean;
  tooltipPlacement: TooltipPlacement;
  onActivate: () => void;
  onDeactivate: () => void;
  onNavigate: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function polarPoint(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: round2(cx + r * Math.cos(rad)),
    y: round2(cy + r * Math.sin(rad)),
  };
}

// Precomputed Five-Elements (Ngũ Hành) orbital motes for Tuổi Tác & Mệnh Số
const FIVE_ELEMENT_NODES = [
  { id: "kim", angle: -90, color: "#FFF2C6", glow: "rgba(247, 227, 168, 0.9)" },
  { id: "moc", angle: -18, color: "#34D399", glow: "rgba(52, 211, 153, 0.9)" },
  { id: "thuy", angle: 54, color: "#38BDF8", glow: "rgba(56, 189, 248, 0.9)" },
  { id: "hoa", angle: 126, color: "#FB7185", glow: "rgba(251, 113, 133, 0.9)" },
  { id: "tho", angle: 198, color: "#F59E0B", glow: "rgba(245, 158, 11, 0.9)" },
].map((item) => {
  const pt = polarPoint(50, 50, 44, item.angle);
  return { ...item, cx: pt.x, cy: pt.y };
});

// Precomputed twinkling stardust sparkles for Sự Nghiệp & Tình Duyên
const VENUS_SPARKLES = [
  { id: 0, x: -34, y: -20, size: 7, delay: 0, color: "#FFF5D6" },
  { id: 1, x: 35, y: -16, size: 6, delay: 0.7, color: "#F9A8D4" },
  { id: 2, x: 30, y: 24, size: 8, delay: 1.35, color: "#FDE68A" },
  { id: 3, x: -30, y: 22, size: 5.5, delay: 1.9, color: "#F472B6" },
  { id: 4, x: 6, y: -35, size: 5, delay: 0.35, color: "#FFF8DC" },
  { id: 5, x: -12, y: 34, size: 4.5, delay: 1.1, color: "#FBCFE8" },
] as const;

// Precomputed comet stardust beads along icy planet tail (Ngày Lễ & Sự Kiện)
const COMET_DUST = [
  { id: 0, x: 24, y: -4.2, r: 1.5, opacity: 0.92 },
  { id: 1, x: 36, y: 3.6, r: 1.25, opacity: 0.78 },
  { id: 2, x: 47, y: -2.4, r: 1.05, opacity: 0.62 },
  { id: 3, x: 58, y: 4.5, r: 0.9, opacity: 0.45 },
  { id: 4, x: 68, y: -1.5, r: 0.85, opacity: 0.32 },
  { id: 5, x: 30, y: 0.8, r: 1.35, opacity: 0.85 },
] as const;

interface SphereAppearance {
  baseGradient: string;
  textureStyle: React.CSSProperties;
  sunTint: string;
  innerCoreGlow?: React.ReactNode;
}

function getSphereAppearance(id: PlanetId): SphereAppearance {
  switch (id) {
    case "boi-toan":
      return {
        baseGradient:
          "radial-gradient(circle at 42% 38%, #C084FC 0%, #8B5CF6 28%, #6D28D9 56%, #3B0764 82%, #1E0A3C 100%)",
        textureStyle: {
          backgroundImage:
            "repeating-linear-gradient(162deg, rgba(233, 213, 255, 0.22) 0px, rgba(168, 85, 247, 0.14) 5px, transparent 10px, rgba(30, 10, 60, 0.42) 15px, transparent 21px)",
          opacity: 0.85,
        },
        sunTint: "rgba(233, 213, 255, 0.52)",
      };

    case "ban-do-sao":
      return {
        baseGradient:
          "radial-gradient(circle at 46% 42%, #E0F2FE 0%, #38BDF8 26%, #2563EB 58%, #1E3A8A 82%, #0B1739 100%)",
        textureStyle: {
          backgroundImage:
            "conic-gradient(from 25deg at 50% 50%, rgba(125, 211, 252, 0.44) 0deg, transparent 70deg, rgba(56, 189, 248, 0.26) 155deg, transparent 245deg, rgba(186, 230, 253, 0.36) 325deg, rgba(125, 211, 252, 0.44) 360deg)",
          opacity: 0.72,
        },
        sunTint: "rgba(186, 230, 253, 0.68)",
        innerCoreGlow: (
          <svg
            viewBox="0 0 60 60"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-80 mix-blend-screen"
            fill="none"
          >
            <path
              d="M30 13 L32.2 27.8 L47 30 L32.2 32.2 L30 47 L27.8 32.2 L13 30 L27.8 27.8 Z"
              fill="#E0F2FE"
              fillOpacity="0.88"
            />
            <circle cx="30" cy="30" r="4.5" fill="#FFFFFF" fillOpacity="0.92" />
          </svg>
        ),
      };

    case "tuoi-menh":
      return {
        baseGradient:
          "radial-gradient(circle at 40% 36%, #6EE7B7 0%, #10B981 30%, #047857 58%, #064E3B 84%, #022C22 100%)",
        textureStyle: {
          backgroundImage:
            "linear-gradient(132deg, rgba(232, 197, 116, 0.48) 8%, transparent 28%, rgba(52, 211, 153, 0.34) 46%, rgba(232, 197, 116, 0.42) 60%, transparent 74%, rgba(6, 78, 59, 0.55) 92%)",
          opacity: 0.9,
        },
        sunTint: "rgba(247, 227, 168, 0.46)",
      };

    case "su-nghiep-tinh-duyen":
      return {
        baseGradient:
          "radial-gradient(circle at 42% 38%, #FEF08A 0%, #FDE68A 16%, #F472B6 44%, #BE185D 76%, #4A0E2E 100%)",
        textureStyle: {
          backgroundImage:
            "repeating-linear-gradient(148deg, rgba(254, 243, 199, 0.34) 0px, transparent 7px, rgba(244, 114, 182, 0.32) 13px, rgba(131, 24, 67, 0.32) 19px)",
          opacity: 0.85,
        },
        sunTint: "rgba(254, 240, 138, 0.55)",
      };

    case "ngay-dep":
      return {
        baseGradient:
          "radial-gradient(circle at 40% 35%, #FFFDF2 0%, #FFF2C6 22%, #E8C574 48%, #B45309 78%, #522007 100%)",
        textureStyle: {
          backgroundImage:
            "radial-gradient(circle at 68% 64%, rgba(255, 255, 255, 0.22) 0%, transparent 32%), repeating-linear-gradient(168deg, rgba(255, 248, 220, 0.26) 0px, transparent 6px, rgba(146, 64, 14, 0.32) 13px)",
          opacity: 0.86,
        },
        sunTint: "rgba(255, 250, 232, 0.64)",
      };

    case "ngay-le":
      return {
        baseGradient:
          "radial-gradient(circle at 38% 34%, #FFFFFF 0%, #F0F9FF 22%, #7DD3FC 48%, #1E3A5F 80%, #09172B 100%)",
        textureStyle: {
          backgroundImage:
            "linear-gradient(125deg, rgba(255, 255, 255, 0.45) 10%, transparent 28%, rgba(186, 230, 253, 0.36) 46%, transparent 56%, rgba(240, 249, 255, 0.3) 74%, transparent 88%)",
          opacity: 0.92,
        },
        sunTint: "rgba(240, 249, 255, 0.72)",
        innerCoreGlow: (
          <svg
            viewBox="0 0 60 60"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55 mix-blend-screen"
            fill="none"
          >
            <polygon
              points="30,10 42,24 30,50 18,24"
              stroke="#E0F2FE"
              strokeOpacity="0.65"
              strokeWidth="0.9"
              fill="#F0F9FF"
              fillOpacity="0.14"
            />
          </svg>
        ),
      };
  }
}

function SaturnRingGraphic({ idPrefix }: { idPrefix: string }) {
  return (
    <svg viewBox="0 0 140 140" className="h-full w-full" fill="none">
      <defs>
        <linearGradient
          id={`${idPrefix}-saturn`}
          x1="8"
          y1="70"
          x2="132"
          y2="70"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#A855F7" stopOpacity="0.24" />
          <stop offset="22%" stopColor="#E9D5FF" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#E8C574" stopOpacity="0.72" />
          <stop offset="78%" stopColor="#C084FC" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      {/* Outer Violet-Gold Ring Band */}
      <circle
        cx="70"
        cy="70"
        r="59"
        stroke={`url(#${idPrefix}-saturn)`}
        strokeWidth="6.5"
        strokeOpacity="0.76"
      />
      {/* Delicate Cassini Division Highlight */}
      <circle
        cx="70"
        cy="70"
        r="53.5"
        stroke="#FFF2C6"
        strokeWidth="1.15"
        strokeOpacity="0.75"
      />
      {/* Inner Translucent Dust Band */}
      <circle
        cx="70"
        cy="70"
        r="48.5"
        stroke="#A855F7"
        strokeWidth="4.2"
        strokeOpacity="0.46"
      />
    </svg>
  );
}

function EnergyOrbitalRingGraphic({
  color,
  duration,
  reverse,
}: {
  color: string;
  duration: string;
  reverse?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${reverse ? "animate-orbit-reverse" : "animate-orbit-slow"} h-full w-full`}
      style={{ animationDuration: duration }}
      fill="none"
    >
      <circle
        cx="60"
        cy="60"
        r="51"
        stroke={color}
        strokeOpacity="0.72"
        strokeWidth="1.35"
      />
      <circle
        cx="60"
        cy="60"
        r="46"
        stroke="#E0F2FE"
        strokeOpacity="0.34"
        strokeWidth="0.7"
        strokeDasharray="3 6"
      />
      <circle cx="111" cy="60" r="3.4" fill="#FFFFFF" />
      <circle cx="111" cy="60" r="6.5" fill={color} fillOpacity="0.35" />
      <circle cx="9" cy="60" r="2.2" fill="#E8C574" fillOpacity="0.9" />
    </svg>
  );
}

function SatelliteMoonLayer({ size }: { size: number }) {
  const trackSize = Math.round(size * 1.68);
  return (
    <div
      className="relative"
      style={{
        width: trackSize,
        height: trackSize,
        transform: "scaleY(0.44)",
        transformOrigin: "50% 50%",
      }}
    >
      {/* Subtle Hairline Lunar Satellite Orbit */}
      <div
        className="absolute inset-0 rounded-full border"
        style={{ borderColor: "rgba(255, 242, 198, 0.34)" }}
      />

      {/* Revolving Luminous Satellite Moon (counter-scaled to remain perfectly circular) */}
      <div
        className="animate-orbit-slow absolute inset-0"
        style={{ animationDuration: "11s" }}
      >
        <div className="absolute top-1/2 -right-[5px] -mt-[5px] h-[10px] w-[10px]">
          <div
            className="animate-orbit-reverse h-full w-full"
            style={{ animationDuration: "11s" }}
          >
            <div
              className="h-full w-full rounded-full"
              style={{
                transform: "scaleY(2.273)",
                background:
                  "radial-gradient(circle at 35% 32%, #FFFFFF 0%, #FFF7DC 42%, #E8C574 78%, #78350F 100%)",
                boxShadow:
                  "0 0 8px rgba(255, 248, 220, 0.95), 0 0 16px rgba(232, 197, 116, 0.65)",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function PlanetBackAdornment({
  id,
  size,
  isActive,
}: {
  id: PlanetId;
  size: number;
  isActive: boolean;
}) {
  if (id === "boi-toan") {
    const ringSize = Math.round(size * 2.18);
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2"
        style={{
          width: ringSize,
          height: ringSize,
          transform: "translate(-50%, -50%) rotate(-20deg)",
          zIndex: 10,
        }}
      >
        <div
          className="h-full w-full opacity-95"
          style={{ clipPath: "inset(-28px -32px 50% -32px)" }}
        >
          <div
            className="h-full w-full"
            style={{
              transform: "perspective(260px) rotateX(73deg)",
              transformOrigin: "50% 50%",
            }}
          >
            <SaturnRingGraphic idPrefix="boi-back" />
          </div>
        </div>
      </div>
    );
  }

  if (id === "ban-do-sao") {
    const ringSize = Math.round(size * 1.92);
    return (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2"
          style={{
            width: ringSize,
            height: ringSize,
            transform: "translate(-50%, -50%) rotate(30deg)",
            zIndex: 10,
          }}
        >
          <div
            className="h-full w-full opacity-95"
            style={{ clipPath: "inset(-22px -24px 50% -24px)" }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: "perspective(240px) rotateX(68deg)",
                transformOrigin: "50% 50%",
              }}
            >
              <EnergyOrbitalRingGraphic color="#38BDF8" duration="13s" />
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2"
          style={{
            width: Math.round(ringSize * 0.94),
            height: Math.round(ringSize * 0.94),
            transform: "translate(-50%, -50%) rotate(-34deg)",
            zIndex: 12,
          }}
        >
          <div
            className="h-full w-full opacity-90"
            style={{ clipPath: "inset(-22px -24px 50% -24px)" }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: "perspective(240px) rotateX(68deg)",
                transformOrigin: "50% 50%",
              }}
            >
              <EnergyOrbitalRingGraphic
                color="#E8C574"
                duration="17s"
                reverse
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (id === "tuoi-menh") {
    const auraSize = Math.round(size * 1.66);
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: auraSize, height: auraSize, zIndex: 10 }}
      >
        {/* Soft Iridescent Five-Elements Halo */}
        <div
          className="animate-orbit-slow absolute inset-0 rounded-full blur-[5px] transition-opacity duration-300"
          style={{
            animationDuration: "24s",
            opacity: isActive ? 0.95 : 0.72,
            background:
              "conic-gradient(from 0deg, rgba(247, 227, 168, 0.55) 0deg, rgba(52, 211, 153, 0.58) 72deg, rgba(56, 189, 248, 0.5) 144deg, rgba(251, 113, 133, 0.44) 216deg, rgba(245, 158, 11, 0.52) 288deg, rgba(247, 227, 168, 0.55) 360deg)",
            WebkitMaskImage:
              "radial-gradient(circle, transparent 54%, rgba(0,0,0,0.95) 68%, transparent 100%)",
            maskImage:
              "radial-gradient(circle, transparent 54%, rgba(0,0,0,0.95) 68%, transparent 100%)",
          }}
        />
        {/* Crisp 5-Element Micro Orbital Nodes */}
        <svg
          viewBox="0 0 100 100"
          className="animate-orbit-reverse absolute inset-0 h-full w-full"
          style={{ animationDuration: "30s" }}
          fill="none"
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            stroke="#E8C574"
            strokeOpacity="0.28"
            strokeWidth="0.7"
            strokeDasharray="2 4"
          />
          {FIVE_ELEMENT_NODES.map((node) => (
            <g key={node.id}>
              <circle
                cx={node.cx}
                cy={node.cy}
                r="4.2"
                fill={node.color}
                fillOpacity="0.26"
              />
              <circle cx={node.cx} cy={node.cy} r="1.9" fill={node.color} />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (id === "ngay-dep") {
    const trackSize = Math.round(size * 1.68);
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2"
        style={{
          width: trackSize,
          height: trackSize,
          transform: "translate(-50%, -50%) rotate(-15deg)",
          zIndex: 10,
        }}
      >
        <div
          className="h-full w-full"
          style={{ clipPath: "inset(-22px -22px 50% -22px)" }}
        >
          <SatelliteMoonLayer size={size} />
        </div>
      </div>
    );
  }

  if (id === "ngay-le") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2"
        style={{
          width: 0,
          height: 0,
          zIndex: 8,
          transform: "rotate(var(--trail-angle, -155deg))",
        }}
      >
        {/* Luminous Feathered Icy Stardust / Comet Tail Trailing Behind Planet */}
        <div
          className="absolute top-1/2 left-0 -translate-y-1/2 transition-opacity duration-300"
          style={{
            width: Math.round(size * 1.65),
            height: Math.round(size * 0.68),
            opacity: isActive ? 1 : 0.86,
          }}
        >
          <div
            className="absolute inset-y-1 left-0 right-0 rounded-full blur-[4px]"
            style={{
              background:
                "linear-gradient(90deg, rgba(240, 249, 255, 0.78) 0%, rgba(125, 211, 252, 0.44) 36%, rgba(186, 230, 253, 0.16) 72%, transparent 100%)",
              clipPath: "polygon(0% 18%, 100% 48%, 100% 52%, 0% 82%)",
            }}
          />
          <svg
            viewBox="0 0 84 34"
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
          >
            <path
              d="M2 14 Q36 16 80 17 Q36 18 2 20 Z"
              fill="#E0F2FE"
              fillOpacity="0.48"
            />
            {COMET_DUST.map((d) => (
              <circle
                key={d.id}
                cx={d.x}
                cy={round2(17 + d.y)}
                r={d.r}
                fill="#F0F9FF"
                fillOpacity={d.opacity}
              />
            ))}
          </svg>
        </div>
      </div>
    );
  }

  return null;
}

function PlanetFrontAdornment({
  id,
  size,
  prefersReducedMotion,
}: {
  id: PlanetId;
  size: number;
  prefersReducedMotion: boolean | null;
}) {
  if (id === "boi-toan") {
    const ringSize = Math.round(size * 2.18);
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2"
        style={{
          width: ringSize,
          height: ringSize,
          transform: "translate(-50%, -50%) rotate(-20deg)",
          zIndex: 30,
        }}
      >
        <div
          className="h-full w-full opacity-95"
          style={{ clipPath: "inset(50% -32px -28px -32px)" }}
        >
          <div
            className="h-full w-full"
            style={{
              transform: "perspective(260px) rotateX(73deg)",
              transformOrigin: "50% 50%",
            }}
          >
            <SaturnRingGraphic idPrefix="boi-front" />
          </div>
        </div>
      </div>
    );
  }

  if (id === "ban-do-sao") {
    const ringSize = Math.round(size * 1.92);
    return (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2"
          style={{
            width: ringSize,
            height: ringSize,
            transform: "translate(-50%, -50%) rotate(30deg)",
            zIndex: 30,
          }}
        >
          <div
            className="h-full w-full opacity-95"
            style={{ clipPath: "inset(50% -24px -22px -24px)" }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: "perspective(240px) rotateX(68deg)",
                transformOrigin: "50% 50%",
              }}
            >
              <EnergyOrbitalRingGraphic color="#38BDF8" duration="13s" />
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2"
          style={{
            width: Math.round(ringSize * 0.94),
            height: Math.round(ringSize * 0.94),
            transform: "translate(-50%, -50%) rotate(-34deg)",
            zIndex: 32,
          }}
        >
          <div
            className="h-full w-full opacity-90"
            style={{ clipPath: "inset(50% -24px -22px -24px)" }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: "perspective(240px) rotateX(68deg)",
                transformOrigin: "50% 50%",
              }}
            >
              <EnergyOrbitalRingGraphic
                color="#E8C574"
                duration="17s"
                reverse
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (id === "su-nghiep-tinh-duyen") {
    const scaleFactor = size / 52;
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ zIndex: 32 }}
      >
        {VENUS_SPARKLES.map((sparkle) => (
          <motion.svg
            key={sparkle.id}
            viewBox="0 0 12 12"
            width={round2(sparkle.size)}
            height={round2(sparkle.size)}
            className="absolute top-1/2 left-1/2"
            style={{
              marginLeft: round2(sparkle.x * scaleFactor - sparkle.size / 2),
              marginTop: round2(sparkle.y * scaleFactor - sparkle.size / 2),
              filter: `drop-shadow(0 0 4px ${sparkle.color})`,
            }}
            animate={
              prefersReducedMotion
                ? { opacity: 0.8 }
                : { opacity: [0.3, 1, 0.3], scale: [0.75, 1.25, 0.75] }
            }
            transition={{
              duration: 2.6,
              delay: sparkle.delay,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            fill="none"
          >
            <path
              d="M6 0.5 L7.1 4.9 L11.5 6 L7.1 7.1 L6 11.5 L4.9 7.1 L0.5 6 L4.9 4.9 Z"
              fill={sparkle.color}
            />
          </motion.svg>
        ))}
      </div>
    );
  }

  if (id === "ngay-dep") {
    const trackSize = Math.round(size * 1.68);
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2"
        style={{
          width: trackSize,
          height: trackSize,
          transform: "translate(-50%, -50%) rotate(-15deg)",
          zIndex: 30,
        }}
      >
        <div
          className="h-full w-full"
          style={{ clipPath: "inset(50% -22px -22px -22px)" }}
        >
          <SatelliteMoonLayer size={size} />
        </div>
      </div>
    );
  }

  return null;
}

export function PlanetNode3D({
  planet,
  isMobile,
  isActive,
  isWarping,
  isTargetWarp,
  tooltipPlacement,
  onActivate,
  onDeactivate,
  onNavigate,
}: PlanetNode3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const size = isMobile ? planet.mobileSize : planet.desktopSize;
  const appearance = getSphereAppearance(planet.id);

  const tooltipVerticalClass =
    tooltipPlacement.vertical === "below"
      ? "top-[calc(100%+36px)]"
      : "bottom-full mb-4";

  const tooltipHorizontalClass =
    tooltipPlacement.horizontal === "left"
      ? "-left-3"
      : tooltipPlacement.horizontal === "right"
        ? "-right-3"
        : "left-1/2 -translate-x-1/2";

  return (
    <div className="relative flex items-center justify-center">
      <a
        href={planet.href}
        onClick={onNavigate}
        onMouseEnter={onActivate}
        onMouseLeave={onDeactivate}
        onFocus={onActivate}
        onBlur={onDeactivate}
        aria-label={`${planet.title} — ${planet.description}`}
        className="group relative flex cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/85 focus-visible:ring-offset-4 focus-visible:ring-offset-[#03040A]"
        style={{ width: size, height: size }}
      >
        {/* Interactive Hover Scale Layer (Sphere + Adornments) */}
        <div
          className={`relative flex h-full w-full items-center justify-center transition-transform duration-300 ease-out ${
            isTargetWarp
              ? "scale-[1.32]"
              : isActive
                ? "scale-[1.18]"
                : "scale-100"
          }`}
        >
          {/* Ambient Atmospheric Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-md transition-all duration-300"
            style={{
              width: Math.round(size * (isActive ? 2.15 : 1.72)),
              height: Math.round(size * (isActive ? 2.15 : 1.72)),
              opacity: isActive ? 0.96 : 0.62,
              background: `radial-gradient(circle, ${planet.haloColor} 0%, transparent 72%)`,
              zIndex: 4,
            }}
          />

          {/* Back Adornments (behind sphere: Saturn back-ring, orbital back-arcs, Five-Elements halo, comet tail) */}
          <PlanetBackAdornment id={planet.id} size={size} isActive={isActive} />

          {/* Main 3D Spherical Planet Body */}
          <div
            className="relative h-full w-full overflow-hidden rounded-full transition-shadow duration-300"
            style={{
              zIndex: 20,
              background: appearance.baseGradient,
              boxShadow: isActive
                ? `0 0 26px ${planet.haloColor}, 0 0 46px ${planet.haloColor}, inset 0 0 10px ${planet.rimColor}`
                : `0 0 16px ${planet.haloColor}, inset 0 0 8px ${planet.rimColor}`,
            }}
          >
            {/* Planetary Surface Bands / Nebular Marbling */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={appearance.textureStyle}
            />

            {/* Optional Inner Starlight / Crystal Facet Core */}
            {appearance.innerCoreGlow}

            {/* Dynamic Sun-Facing Hemisphere Highlight (faces Lõi Thiên Cơ via --lx, --ly) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background: `radial-gradient(circle at var(--lx, 35%) var(--ly, 35%), rgba(255, 252, 238, 0.56) 0%, ${appearance.sunTint} 26%, transparent 64%)`,
              }}
            />

            {/* Realistic Opposite-Side Planetary Night Terminator Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at var(--lx, 35%) var(--ly, 35%), transparent 34%, rgba(4, 6, 18, 0.42) 64%, rgba(2, 3, 10, 0.88) 96%)",
              }}
            />

            {/* Luminous Atmospheric Fresnel Rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                boxShadow: `inset 0 0 7px ${planet.rimColor}, inset 0 0 2px rgba(255, 255, 255, 0.45)`,
              }}
            />
          </div>

          {/* Front Adornments (crossing over sphere: Saturn front-ring, orbital front-arcs, sparkles, satellite moon) */}
          <PlanetFrontAdornment
            id={planet.id}
            size={size}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        {/* Slender Vietnamese Title Beneath Planet (No Card / No Box) */}
        <span
          className={`absolute top-full left-1/2 w-max max-w-[108px] -translate-x-1/2 px-1.5 pt-2 pb-1 text-center text-[11px] leading-[1.22] font-medium tracking-[0.02em] transition-colors duration-250 sm:max-w-[148px] sm:pt-2.5 sm:text-xs ${
            isActive ? "text-[#FFF2C6]" : "text-slate-100/92"
          }`}
          style={{
            zIndex: 36,
            textShadow: isActive
              ? "0 1px 10px rgba(3, 4, 10, 1), 0 0 18px rgba(232, 197, 116, 0.65)"
              : "0 1px 10px rgba(3, 4, 10, 0.98), 0 0 16px rgba(3, 4, 10, 0.95), 0 0 2px rgba(3, 4, 10, 1)",
          }}
        >
          {planet.title}
        </span>

        {/* Compact Floating Glassmorphic Hover / Focus Tooltip */}
        <AnimatePresence>
          {isActive && !isWarping && (
            <motion.div
              role="tooltip"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : {
                      opacity: 0,
                      y: tooltipPlacement.vertical === "below" ? -6 : 6,
                      scale: 0.96,
                    }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: tooltipPlacement.vertical === "below" ? -4 : 4,
                      scale: 0.96,
                    }
              }
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className={`cosmic-glass pointer-events-none absolute z-50 w-max max-w-[228px] rounded-xl px-3 py-2 text-left ${tooltipVerticalClass} ${tooltipHorizontalClass}`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: planet.accentColor,
                    boxShadow: `0 0 8px ${planet.accentColor}`,
                  }}
                />
                <p className="font-display text-xs font-semibold text-[#FFF2C6]">
                  {planet.title}
                </p>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-200/90">
                {planet.description}
              </p>
              <p className="mt-1.5 text-[10px] font-medium tracking-[0.04em] text-[#E8C574]">
                Nhấn để khám phá →
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </a>
    </div>
  );
}

export default PlanetNode3D;
