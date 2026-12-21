"use client";

import type React from "react";
import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";

export interface CosmicPortalCardProps {
  href: string;
  title: string;
  subtitle: string;
  badge?: string;
  icon: React.ReactNode;
  accentColor?: string;
  glowColor?: string;
  index?: number;
}

const SPRING_CONFIG = { stiffness: 230, damping: 24, mass: 0.5 };

export function CosmicPortalCard({
  href,
  title,
  subtitle,
  badge,
  icon,
  accentColor = "#E8C574",
  glowColor = "rgba(168, 85, 247, 0.32)",
  index = 0,
}: CosmicPortalCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const spotX = useMotionValue(160);
  const spotY = useMotionValue(110);
  const spotOpacity = useMotionValue(0);

  const smoothNormX = useSpring(normX, SPRING_CONFIG);
  const smoothNormY = useSpring(normY, SPRING_CONFIG);
  const smoothSpotOpacity = useSpring(spotOpacity, { stiffness: 260, damping: 30 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [8.5, -8.5]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-9.5, 9.5]);

  const surfaceSpotlight = useMotionTemplate`radial-gradient(280px circle at ${spotX}px ${spotY}px, ${glowColor}, transparent 72%)`;
  const edgeSpotlight = useMotionTemplate`radial-gradient(210px circle at ${spotX}px ${spotY}px, color-mix(in srgb, ${accentColor} 24%, transparent), transparent 70%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    spotX.set(localX);
    spotY.set(localY);
    spotOpacity.set(1);

    normX.set(localX / rect.width - 0.5);
    normY.set(localY / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    normX.set(0);
    normY.set(0);
    spotOpacity.set(0);
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.55,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.075, 0.45),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="h-full"
    >
      <Link
        href={href}
        className="group block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#03040A]"
      >
        <motion.article
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={
            prefersReducedMotion
              ? undefined
              : {
                  transformPerspective: 1000,
                  rotateX,
                  rotateY,
                  transformStyle: "preserve-3d",
                }
          }
          className="cosmic-glass cosmic-glass-hover cosmic-border-sweep relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 will-change-transform"
        >
          {/* Mouse-Tracking Radial Spotlight Glow */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{
              background: surfaceSpotlight,
              opacity: smoothSpotOpacity,
            }}
          />

          {/* Subtle Accent Specular Sheen */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl mix-blend-screen"
            style={{
              background: edgeSpotlight,
              opacity: smoothSpotOpacity,
            }}
          />

          {/* Ambient Top-Right Corner Star Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-35 blur-2xl transition-opacity duration-500 group-hover:opacity-70"
            style={{ background: glowColor }}
          />

          {/* Top Row: Celestial Icon Medallion & Optional Badge */}
          <div
            className="relative z-10 flex items-start justify-between gap-3"
            style={prefersReducedMotion ? undefined : { transform: "translateZ(18px)" }}
          >
            <div className="relative flex h-13 w-13 shrink-0 items-center justify-center">
              {/* Outer Layered Halo Aura */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full opacity-55 blur-md transition-all duration-500 group-hover:scale-125 group-hover:opacity-90"
                style={{ background: glowColor }}
              />
              {/* Delicate Rotating Celestial Ring */}
              <div
                aria-hidden="true"
                className="absolute -inset-1 rounded-full border border-dashed opacity-35 transition-all duration-700 group-hover:rotate-45 group-hover:opacity-75"
                style={{ borderColor: accentColor }}
              />
              {/* Medallion Core */}
              <div
                className="relative flex h-12 w-12 items-center justify-center rounded-full border bg-[#0B0F29]/85 shadow-inner transition-transform duration-300 group-hover:scale-105"
                style={{
                  borderColor: `color-mix(in srgb, ${accentColor} 38%, transparent)`,
                  color: accentColor,
                  boxShadow: `inset 0 0 14px ${glowColor}, 0 0 18px -4px ${glowColor}`,
                }}
              >
                {icon}
              </div>
            </div>

            {badge ? (
              <span
                className="inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-[0.16em] uppercase backdrop-blur-md transition-colors duration-300"
                style={{
                  borderColor: `color-mix(in srgb, ${accentColor} 28%, transparent)`,
                  backgroundColor: "rgba(11, 15, 41, 0.72)",
                  color: accentColor,
                }}
              >
                {badge}
              </span>
            ) : null}
          </div>

          {/* Middle Section: Title & Concise 1-Line Subtitle */}
          <div
            className="relative z-10 mt-6 space-y-2"
            style={prefersReducedMotion ? undefined : { transform: "translateZ(24px)" }}
          >
            <h2
              className="font-display text-xl leading-snug font-semibold tracking-tight transition-colors duration-300 sm:text-[1.35rem]"
              style={{ color: "#F7E3A8" }}
            >
              <span className="transition-all duration-300 group-hover:text-[#FFF5D4]">
                {title}
              </span>
            </h2>
            <p className="line-clamp-1 text-sm leading-relaxed text-slate-300/85 transition-colors duration-300 group-hover:text-slate-200">
              {subtitle}
            </p>
          </div>

          {/* Footer: Hairline Celestial Rule & Explore Prompt */}
          <div
            className="relative z-10 mt-6 flex items-center justify-between border-t border-[#E8C574]/15 pt-4 text-xs font-medium tracking-wide"
            style={prefersReducedMotion ? undefined : { transform: "translateZ(14px)" }}
          >
            <span
              className="inline-flex items-center gap-1.5 transition-colors duration-300"
              style={{ color: accentColor }}
            >
              <span>Khám phá</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
            </span>

            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full opacity-55 transition-all duration-300 group-hover:scale-125 group-hover:opacity-100"
              style={{
                backgroundColor: accentColor,
                boxShadow: `0 0 10px ${accentColor}`,
              }}
            />
          </div>
        </motion.article>
      </Link>
    </motion.div>
  );
}

export default CosmicPortalCard;
