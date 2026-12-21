"use client";

import type React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";

export interface SubpageShellProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: "5xl" | "6xl" | "7xl";
}

const MAX_WIDTH_CLASS: Record<NonNullable<SubpageShellProps["maxWidth"]>, string> = {
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
};

export function SubpageShell({
  title,
  subtitle,
  eyebrow,
  icon,
  children,
  maxWidth = "6xl",
}: SubpageShellProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerWidth = MAX_WIDTH_CLASS[maxWidth];

  return (
    <div className="flex min-h-screen flex-col">
      {/* Sticky Minimal Celestial Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E8C574]/16 bg-[#03040A]/58 shadow-[0_8px_28px_-14px_rgba(3,4,10,0.78)] backdrop-blur-xl">
        <div
          className={`mx-auto flex w-full ${containerWidth} items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8`}
        >
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 rounded-full border border-[#E8C574]/34 bg-[#0B0F29]/64 px-4 py-2 text-sm font-medium text-[#F7E3A8] shadow-[0_0_22px_rgba(232,197,116,0.12)] backdrop-blur-md transition-all duration-300 hover:border-[#E8C574]/72 hover:bg-[#E8C574]/14 hover:text-[#FFF2C6] hover:shadow-[0_0_28px_rgba(232,197,116,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/80"
          >
            <ArrowLeft className="h-4 w-4 text-[#E8C574] transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Quay lại Vũ Trụ</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#E8C574]/85 uppercase transition-colors duration-200 hover:text-[#FFF2C6]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E8C574]" />
            <span className="font-display hidden text-sm tracking-[0.12em] normal-case sm:inline">
              Thiên Cơ Vũ Trụ
            </span>
          </Link>
        </div>
      </header>

      {/* Animated Page Body */}
      <motion.main
        initial={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 0, y: 18, scale: 0.99 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: 0.5,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`mx-auto w-full flex-1 ${containerWidth} px-4 pt-9 pb-20 sm:px-6 sm:pt-12 sm:pb-24 lg:px-8`}
      >
        {/* Centered Mystical Page Header */}
        <section className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          {icon ? (
            <div className="mb-5 flex justify-center">
              <div className="relative flex h-15 w-15 items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[#E8C574]/22 blur-lg"
                />
                <div
                  aria-hidden="true"
                  className="absolute -inset-1.5 rounded-full border border-dashed border-[#E8C574]/35"
                />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#E8C574]/45 bg-[#0B0F29]/85 text-[#F7E3A8] shadow-[inset_0_0_18px_rgba(168,85,247,0.28)]">
                  {icon}
                </div>
              </div>
            </div>
          ) : null}

          {eyebrow ? (
            <div className="mb-3 flex items-center justify-center gap-3">
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-r from-transparent to-[#E8C574]/60 sm:w-12"
              />
              <span className="text-xs font-medium tracking-[0.22em] text-[#E8C574] uppercase">
                {eyebrow}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-l from-transparent to-[#E8C574]/60 sm:w-12"
              />
            </div>
          ) : null}

          <h1 className="font-display text-gold-gradient text-3xl leading-[1.22] font-bold tracking-tight sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h1>

          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-300/85 sm:text-base">
            {subtitle}
          </p>

          {/* Ornamental Celestial Divider */}
          <div className="mt-6 flex items-center justify-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-px w-16 bg-gradient-to-r from-transparent via-[#E8C574]/45 to-[#E8C574]/70 sm:w-24"
            />
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rotate-45 bg-[#E8C574] shadow-[0_0_10px_rgba(232,197,116,0.85)]"
            />
            <span
              aria-hidden="true"
              className="h-px w-16 bg-gradient-to-l from-transparent via-[#E8C574]/45 to-[#E8C574]/70 sm:w-24"
            />
          </div>
        </section>

        {/* Subpage Content */}
        <div>{children}</div>
      </motion.main>
    </div>
  );
}

export default SubpageShell;
