"use client";

import { motion, useReducedMotion } from "framer-motion";

interface PlanetaryCoreProps {
  isPaused?: boolean;
  isWarping?: boolean;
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

// Precomputed deterministic outer celestial ring geometry (220x220 viewBox)
const OUTER_TICKS = Array.from({ length: 36 }, (_, idx) => {
  const angle = idx * 10;
  const isMajor = idx % 3 === 0;
  const p1 = polarPoint(110, 110, isMajor ? 88 : 94, angle);
  const p2 = polarPoint(110, 110, 102, angle);
  return { id: idx, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, isMajor };
});

const OUTER_CARDINAL_DIAMONDS = Array.from({ length: 4 }, (_, idx) => {
  const angle = idx * 90;
  const p = polarPoint(110, 110, 102, angle);
  return { id: idx, cx: p.x, cy: p.y };
});

// Precomputed deterministic inner counter-rotating ring geometry (180x180 viewBox)
const INNER_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const angle = idx * 15;
  const isMajor = idx % 6 === 0;
  const p1 = polarPoint(90, 90, isMajor ? 71 : 75, angle);
  const p2 = polarPoint(90, 90, 81, angle);
  return { id: idx, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, isMajor };
});

const INNER_DIAMONDS = Array.from({ length: 4 }, (_, idx) => {
  const angle = 45 + idx * 90;
  const p = polarPoint(90, 90, 81, angle);
  return { id: idx, cx: p.x, cy: p.y };
});

function OuterRingSvg({
  isPaused,
  idPrefix,
}: {
  isPaused: boolean;
  idPrefix: string;
}) {
  return (
    <svg
      viewBox="0 0 220 220"
      className="animate-orbit-slow h-full w-full"
      style={{
        animationDuration: "38s",
        animationPlayState: isPaused ? "paused" : "running",
      }}
      fill="none"
    >
      <defs>
        <linearGradient
          id={`${idPrefix}-outerGold`}
          x1="0"
          y1="0"
          x2="220"
          y2="220"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFF8DC" stopOpacity="0.92" />
          <stop offset="35%" stopColor="#E8C574" stopOpacity="0.72" />
          <stop offset="70%" stopColor="#D97706" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#F7E3A8" stopOpacity="0.88" />
        </linearGradient>
      </defs>

      <circle
        cx="110"
        cy="110"
        r="102"
        stroke={`url(#${idPrefix}-outerGold)`}
        strokeWidth="1.25"
      />
      <circle
        cx="110"
        cy="110"
        r="92"
        stroke="#E8C574"
        strokeOpacity="0.34"
        strokeWidth="0.75"
        strokeDasharray="3 5"
      />

      {OUTER_TICKS.map((t) => (
        <line
          key={t.id}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.isMajor ? "#FFF2C6" : "#E8C574"}
          strokeOpacity={t.isMajor ? 0.85 : 0.36}
          strokeWidth={t.isMajor ? 1.35 : 0.75}
        />
      ))}

      {OUTER_CARDINAL_DIAMONDS.map((d) => (
        <g key={d.id}>
          <rect
            x={round2(d.cx - 3.6)}
            y={round2(d.cy - 3.6)}
            width="7.2"
            height="7.2"
            transform={`rotate(45 ${d.cx} ${d.cy})`}
            fill="#FFF8DC"
            stroke="#D97706"
            strokeWidth="0.8"
          />
        </g>
      ))}
    </svg>
  );
}

function InnerRingSvg({ isPaused }: { isPaused: boolean }) {
  return (
    <svg
      viewBox="0 0 180 180"
      className="animate-orbit-reverse h-full w-full"
      style={{
        animationDuration: "26s",
        animationPlayState: isPaused ? "paused" : "running",
      }}
      fill="none"
    >
      <circle
        cx="90"
        cy="90"
        r="81"
        stroke="#F7E3A8"
        strokeOpacity="0.62"
        strokeWidth="1.05"
      />
      <circle
        cx="90"
        cy="90"
        r="73"
        stroke="#A855F7"
        strokeOpacity="0.45"
        strokeWidth="0.75"
        strokeDasharray="2 6"
      />

      {INNER_TICKS.map((t) => (
        <line
          key={t.id}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.isMajor ? "#FFF8DC" : "#E8C574"}
          strokeOpacity={t.isMajor ? 0.78 : 0.34}
          strokeWidth={t.isMajor ? 1.1 : 0.65}
        />
      ))}

      {INNER_DIAMONDS.map((d) => (
        <rect
          key={d.id}
          x={round2(d.cx - 2.6)}
          y={round2(d.cy - 2.6)}
          width="5.2"
          height="5.2"
          transform={`rotate(45 ${d.cx} ${d.cy})`}
          fill="#F7E3A8"
          fillOpacity="0.92"
        />
      ))}
    </svg>
  );
}

export function PlanetaryCore({
  isPaused = false,
  isWarping = false,
}: PlanetaryCoreProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none"
      style={{ zIndex: 20 }}
    >
      <div className="relative flex items-center justify-center">
        {/* Layer 1: Wide Pulsing Golden-Violet Plasma Corona */}
        <div
          className="animate-pulse-aura absolute h-[210px] w-[210px] rounded-full blur-xl md:h-[296px] md:w-[296px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255, 248, 220, 0.36) 0%, rgba(232, 197, 116, 0.26) 24%, rgba(217, 119, 6, 0.14) 46%, rgba(168, 85, 247, 0.14) 68%, transparent 80%)",
          }}
        />

        {/* Layer 2: Concentrated Inner Solar Halo */}
        <div
          className="animate-pulse-aura absolute h-[118px] w-[118px] rounded-full blur-md md:h-[156px] md:w-[156px]"
          style={{
            animationDuration: "4.8s",
            background:
              "radial-gradient(circle, rgba(255, 248, 220, 0.78) 0%, rgba(232, 197, 116, 0.44) 38%, rgba(217, 119, 6, 0.18) 66%, transparent 82%)",
          }}
        />

        {/* Subtle Starlight Cross-Diffraction Glint */}
        <div
          className="absolute h-[1px] w-[132px] opacity-65 md:w-[178px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(232, 197, 116, 0.32) 28%, rgba(255, 248, 220, 0.92) 50%, rgba(232, 197, 116, 0.32) 72%, transparent 100%)",
          }}
        />
        <div
          className="absolute h-[96px] w-[1px] opacity-50 md:h-[130px]"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, rgba(232, 197, 116, 0.28) 28%, rgba(255, 248, 220, 0.85) 50%, rgba(232, 197, 116, 0.28) 72%, transparent 100%)",
          }}
        />

        {/* Layer 3A: Outer 3D Celestial Ring — Back Half (behind star core) */}
        <div
          className="absolute h-[176px] w-[176px] md:h-[234px] md:w-[234px]"
          style={{ transform: "rotate(-7deg)", zIndex: 10 }}
        >
          <div
            className="h-full w-full opacity-85"
            style={{ clipPath: "inset(-40px -48px 50% -48px)" }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: "perspective(700px) rotateX(68deg)",
                transformOrigin: "50% 50%",
              }}
            >
              <OuterRingSvg isPaused={isPaused} idPrefix="core-back" />
            </div>
          </div>
        </div>

        {/* Layer 3B: Inner Counter-Rotating 3D Ring — Back Half (behind star core) */}
        <div
          className="absolute h-[142px] w-[142px] md:h-[188px] md:w-[188px]"
          style={{ transform: "rotate(10deg)", zIndex: 12 }}
        >
          <div
            className="h-full w-full opacity-80"
            style={{ clipPath: "inset(-40px -48px 50% -48px)" }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: "perspective(700px) rotateX(68deg)",
                transformOrigin: "50% 50%",
              }}
            >
              <InnerRingSvg isPaused={isPaused} />
            </div>
          </div>
        </div>

        {/* Layer 4: Luminous 3D Golden Star Core (~74px desktop, ~56px mobile) */}
        <motion.div
          animate={
            prefersReducedMotion || isWarping
              ? { scale: 1 }
              : { scale: [1, 1.038, 1] }
          }
          transition={{
            duration: 5.6,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          className="relative h-[56px] w-[56px] overflow-hidden rounded-full md:h-[74px] md:w-[74px]"
          style={{
            zIndex: 20,
            background:
              "radial-gradient(circle at 38% 34%, #FFFDF4 0%, #FFF5D2 18%, #F3CA6E 45%, #D97706 76%, #7C2D12 96%, #451A03 100%)",
            boxShadow:
              "inset 0 0 14px rgba(255, 248, 220, 0.88), inset -7px -9px 18px rgba(120, 53, 15, 0.58), 0 0 26px rgba(255, 242, 198, 0.72), 0 0 58px rgba(217, 119, 6, 0.44), 0 0 96px rgba(168, 85, 247, 0.22)",
          }}
        >
          {/* Slowly Swirling Solar Surface Texture */}
          <div
            className="animate-orbit-slow absolute -inset-2 opacity-45 mix-blend-screen"
            style={{
              animationDuration: "46s",
              background:
                "conic-gradient(from 0deg at 50% 50%, rgba(255, 248, 220, 0.52) 0deg, transparent 70deg, rgba(253, 224, 71, 0.35) 145deg, transparent 220deg, rgba(255, 248, 220, 0.44) 300deg, rgba(255, 248, 220, 0.52) 360deg)",
            }}
          />

          {/* Warm Equatorial Convection Sheen */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              background:
                "linear-gradient(150deg, rgba(255, 255, 255, 0.42) 0%, transparent 45%, rgba(180, 83, 9, 0.45) 100%)",
            }}
          />

          {/* Specular Core Bloom */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.94) 0%, rgba(255, 248, 220, 0.48) 26%, transparent 56%)",
            }}
          />

          {/* Fine Atmospheric Golden Rim */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              boxShadow: "inset 0 0 6px rgba(255, 248, 220, 0.95)",
            }}
          />
        </motion.div>

        {/* Layer 5A: Inner Counter-Rotating 3D Ring — Front Half (in front of star core) */}
        <div
          className="absolute h-[142px] w-[142px] md:h-[188px] md:w-[188px]"
          style={{ transform: "rotate(10deg)", zIndex: 24 }}
        >
          <div
            className="h-full w-full opacity-80"
            style={{ clipPath: "inset(50% -48px -40px -48px)" }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: "perspective(700px) rotateX(68deg)",
                transformOrigin: "50% 50%",
              }}
            >
              <InnerRingSvg isPaused={isPaused} />
            </div>
          </div>
        </div>

        {/* Layer 5B: Outer 3D Celestial Ring — Front Half (in front of star core) */}
        <div
          className="absolute h-[176px] w-[176px] md:h-[234px] md:w-[234px]"
          style={{ transform: "rotate(-7deg)", zIndex: 26 }}
        >
          <div
            className="h-full w-full opacity-85"
            style={{ clipPath: "inset(50% -48px -40px -48px)" }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: "perspective(700px) rotateX(68deg)",
                transformOrigin: "50% 50%",
              }}
            >
              <OuterRingSvg isPaused={isPaused} idPrefix="core-front" />
            </div>
          </div>
        </div>

        {/* Layer 6: Whisper-Thin Caption Beneath the Corona */}
        <div
          className="absolute top-[calc(50%+44px)] left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap md:top-[calc(50%+58px)]"
          style={{ zIndex: 28 }}
        >
          <span className="h-px w-3 bg-gradient-to-r from-transparent to-[#E8C574]/50" />
          <span
            className="font-display text-[10px] font-medium tracking-[0.24em] text-[#F7E3A8]/78 uppercase md:text-[11px]"
            style={{
              textShadow:
                "0 1px 10px rgba(3, 4, 10, 0.98), 0 0 14px rgba(232, 197, 116, 0.35)",
            }}
          >
            Lõi Thiên Cơ
          </span>
          <span className="h-px w-3 bg-gradient-to-l from-transparent to-[#E8C574]/50" />
        </div>
      </div>
    </div>
  );
}

export default PlanetaryCore;
