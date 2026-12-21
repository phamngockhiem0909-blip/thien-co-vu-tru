"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  Clock,
  Crown,
  Layers,
  Moon,
  PartyPopper,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";
import {
  getDayDetail,
  getVietnameseHolidays,
  type VietnameseHoliday,
} from "@/lib/astrology";

type HolidayFilterId = "all" | "lunar" | "solar" | "major";

interface HolidayFilterOption {
  id: HolidayFilterId;
  label: string;
  icon: React.ReactNode;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const HOLIDAY_FILTERS: HolidayFilterOption[] = [
  { id: "all", label: "Tất cả", icon: <Layers className="h-3.5 w-3.5" /> },
  { id: "lunar", label: "Âm lịch", icon: <Moon className="h-3.5 w-3.5" /> },
  { id: "solar", label: "Dương lịch", icon: <Sun className="h-3.5 w-3.5" /> },
  { id: "major", label: "Đại lễ", icon: <Crown className="h-3.5 w-3.5" /> },
];

const CATEGORY_BADGE_STYLE: Record<VietnameseHoliday["category"], string> = {
  "Đại lễ":
    "border-[#E8C574]/55 bg-gradient-to-r from-[#E8C574]/22 to-[#A855F7]/18 text-[#FFF2C6]",
  "Quốc lễ":
    "border-rose-400/40 bg-rose-500/14 text-rose-200",
  "Truyền thống":
    "border-purple-400/38 bg-purple-500/14 text-purple-200",
  "Văn hóa":
    "border-[#2DD4BF]/38 bg-[#2DD4BF]/12 text-[#99F6E4]",
};

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function computeCountdownParts(
  holiday: VietnameseHoliday,
  nowMs: number
): CountdownParts {
  const targetMs = new Date(
    holiday.solarYear,
    holiday.solarMonth - 1,
    holiday.solarDay,
    0,
    0,
    0,
    0
  ).getTime();

  const diffMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

function FlipCountdownTile({
  value,
  label,
  reducedMotion,
}: {
  value: string;
  label: string;
  reducedMotion: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-20 w-full min-w-[70px] items-center justify-center overflow-hidden rounded-2xl border border-[#E8C574]/42 bg-gradient-to-b from-[#171E4F]/92 via-[#0B0F29]/95 to-[#070A1D]/95 px-2 shadow-[0_12px_30px_-10px_rgba(3,4,10,0.9),0_0_24px_-8px_rgba(232,197,116,0.34),inset_0_1px_0_rgba(255,242,198,0.22)] sm:h-24 sm:min-w-[96px]">
        {/* Top half glossy specular tint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#F7E3A8]/[0.09] to-transparent"
        />

        {/* Center flip-clock split seam & side notches */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#03040A]/85 shadow-[0_1px_0_rgba(232,197,116,0.16)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 h-2.5 w-1 -translate-y-1/2 rounded-r bg-[#E8C574]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 h-2.5 w-1 -translate-y-1/2 rounded-l bg-[#E8C574]/45"
        />

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={
              reducedMotion ? { opacity: 1 } : { opacity: 0.35, y: -6 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-gold-gradient relative z-10 text-3xl leading-none font-bold tabular-nums sm:text-5xl"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>

      <span className="mt-2 text-[11px] font-semibold tracking-[0.2em] text-[#E8C574]/90 uppercase sm:text-xs">
        {label}
      </span>
    </div>
  );
}

function HolidaysSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang đồng bộ thời gian thực cho các ngày lễ Việt Nam"
      className="space-y-8"
    >
      {/* Hero Skeleton */}
      <div className="cosmic-glass relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="mx-auto flex max-w-3xl flex-col items-center space-y-5 text-center">
          <div className="h-6 w-48 animate-pulse rounded-full bg-[#E8C574]/16" />
          <div className="h-10 w-72 animate-pulse rounded-xl bg-[#E8C574]/14 sm:w-96" />
          <div className="flex gap-3">
            <div className="h-7 w-36 animate-pulse rounded-full bg-white/8" />
            <div className="h-7 w-36 animate-pulse rounded-full bg-white/8" />
          </div>
          <div className="grid w-full max-w-xl grid-cols-4 gap-3 pt-2 sm:gap-4">
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className="space-y-2">
                <div className="h-20 w-full animate-pulse rounded-2xl border border-[#E8C574]/20 bg-[#0B0F29]/80 sm:h-24" />
                <div className="mx-auto h-3 w-12 animate-pulse rounded bg-white/10" />
              </div>
            ))}
          </div>
          <div className="h-4 w-4/5 animate-pulse rounded bg-white/8" />
        </div>
      </div>

      {/* Filter Skeleton */}
      <div className="flex flex-wrap justify-center gap-2.5">
        {[0, 1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="h-9 w-28 animate-pulse rounded-full border border-[#E8C574]/15 bg-[#0B0F29]/70"
          />
        ))}
      </div>

      {/* Timeline Skeleton */}
      <div className="relative space-y-5 pl-10 sm:pl-14">
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-4 w-px bg-gradient-to-b from-[#E8C574]/60 via-[#A855F7]/40 to-transparent sm:left-6"
        />
        {[0, 1, 2].map((slot) => (
          <div
            key={slot}
            className="cosmic-glass h-44 animate-pulse rounded-2xl p-6"
          />
        ))}
      </div>
    </div>
  );
}

export function HolidaysClient() {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);

  // Strictly hydrated client-side via useEffect to ensure zero SSR mismatch or Next.js 16 prerender error
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<HolidayFilterId>("all");

  useEffect(() => {
    const syncNow = () => setNowMs(Date.now());
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncNow();
      }
    };
    const initTimerId = window.setTimeout(syncNow, 0);
    const intervalId = window.setInterval(syncNow, 1000);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", syncNow);
    return () => {
      window.clearTimeout(initTimerId);
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", syncNow);
    };
  }, []);

  const todayKey = useMemo(() => {
    if (nowMs === null) return "";
    const d = new Date(nowMs);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }, [nowMs]);

  const holidaysData = useMemo(() => {
    if (!todayKey) return null;
    const [year, month, day] = todayKey.split("-").map(Number);
    const refDate = new Date(year, month - 1, day, 12, 0, 0);
    const computed = getVietnameseHolidays(refDate);
    const weekdayById: Record<string, string> = {};
    for (const item of computed.holidays) {
      weekdayById[item.id] = getDayDetail(
        item.solarYear,
        item.solarMonth,
        item.solarDay
      ).weekday;
    }
    return { ...computed, weekdayById };
  }, [todayKey]);

  const filterCounts = useMemo(() => {
    const list = holidaysData?.holidays ?? [];
    return {
      all: list.length,
      lunar: list.filter((h) => h.type === "Âm lịch").length,
      solar: list.filter((h) => h.type === "Dương lịch").length,
      major: list.filter((h) => h.category === "Đại lễ").length,
    };
  }, [holidaysData]);

  const filteredHolidays = useMemo(() => {
    const list = holidaysData?.holidays ?? [];
    if (activeFilter === "lunar") {
      return list.filter((h) => h.type === "Âm lịch");
    }
    if (activeFilter === "solar") {
      return list.filter((h) => h.type === "Dương lịch");
    }
    if (activeFilter === "major") {
      return list.filter((h) => h.category === "Đại lễ");
    }
    return list;
  }, [holidaysData, activeFilter]);

  if (nowMs === null || holidaysData === null) {
    return <HolidaysSkeleton />;
  }

  const { nextHoliday, weekdayById } = holidaysData;
  const countdown = computeCountdownParts(nextHoliday, nowMs);
  const isHeroToday =
    nextHoliday.isToday ||
    (countdown.days === 0 &&
      countdown.hours === 0 &&
      countdown.minutes === 0 &&
      countdown.seconds === 0);
  const nextHolidayWeekday = weekdayById[nextHoliday.id] ?? "";

  return (
    <div className="space-y-10">
      {/* HERO: Live Cosmic Countdown Card */}
      <motion.section
        aria-label="Đếm ngược ngày lễ sắp tới gần nhất"
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="cosmic-glass cosmic-border-sweep relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10"
      >
        {/* Pulsing Golden Orbital Aura Background */}
        <div
          aria-hidden="true"
          className="animate-pulse-aura pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,197,116,0.2)_0%,rgba(168,85,247,0.14)_45%,transparent_72%)] blur-2xl sm:h-[460px] sm:w-[460px]"
        />
        <div
          aria-hidden="true"
          className="animate-orbit-slow pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#E8C574]/18 sm:h-[440px] sm:w-[440px]"
        />
        <div
          aria-hidden="true"
          className="animate-orbit-reverse pointer-events-none absolute top-1/2 left-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#A855F7]/20 sm:h-[330px] sm:w-[330px]"
        />

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
          {/* Top Eyebrow Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/48 bg-[#E8C574]/15 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#FFF2C6] uppercase shadow-[0_0_20px_-4px_rgba(232,197,116,0.45)]">
              <Sparkles className="h-3.5 w-3.5 text-[#E8C574]" />
              <span>
                {isHeroToday
                  ? "Sự Kiện Đang Diễn Ra"
                  : "Sự Kiện Sắp Tới Gần Nhất"}
              </span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                nextHoliday.type === "Âm lịch"
                  ? "border-[#E8C574]/40 bg-[#E8C574]/12 text-[#F7E3A8]"
                  : "border-[#2DD4BF]/40 bg-[#2DD4BF]/12 text-[#99F6E4]"
              }`}
            >
              {nextHoliday.type === "Âm lịch" ? (
                <Moon className="h-3 w-3" />
              ) : (
                <Sun className="h-3 w-3" />
              )}
              <span>{nextHoliday.type}</span>
            </span>

            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${
                CATEGORY_BADGE_STYLE[nextHoliday.category]
              }`}
            >
              {nextHoliday.category}
            </span>
          </div>

          {/* Spotlight Event Title */}
          <h2 className="font-display text-gold-gradient mt-4 text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-[2.75rem]">
            {nextHoliday.name}
          </h2>

          {/* Exact Solar & Lunar Dates */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#0B0F29]/80 px-3.5 py-1.5 text-slate-200">
              <Sun className="h-3.5 w-3.5 text-[#2DD4BF]" />
              <span>
                Dương lịch:{" "}
                <strong className="font-semibold text-white tabular-nums">
                  {nextHolidayWeekday ? `${nextHolidayWeekday}, ` : ""}
                  {nextHoliday.solarDateStr}
                </strong>
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C574]/26 bg-[#0B0F29]/80 px-3.5 py-1.5 text-[#F7E3A8]">
              <Moon className="h-3.5 w-3.5 text-[#E8C574]" />
              <span>
                Âm lịch:{" "}
                <strong className="font-semibold text-[#FFF2C6] tabular-nums">
                  {nextHoliday.lunarDateStr}
                </strong>
              </span>
            </div>
          </div>

          {/* Live 4-Unit Flip Countdown Clock OR Today Celebration Banner */}
          <div className="mt-7 w-full max-w-xl">
            {isHeroToday ? (
              <div className="rounded-2xl border border-[#F7E3A8]/65 bg-gradient-to-r from-[#E8C574]/22 via-[#F7E3A8]/16 to-[#A855F7]/20 px-6 py-6 shadow-[0_0_38px_-6px_rgba(232,197,116,0.5)]">
                <div className="flex items-center justify-center gap-2.5 text-[#FFF2C6]">
                  <PartyPopper className="h-6 w-6 text-[#E8C574]" />
                  <span className="font-display text-2xl font-bold sm:text-3xl">
                    Hôm nay chính lễ!
                  </span>
                  <Sparkles className="h-6 w-6 text-[#E8C574]" />
                </div>
                <p className="mt-2 text-sm text-[#F7E3A8]/90">
                  Chúc bạn và gia đình một ngày lễ thật trọn vẹn bình an, cát lành và viên mãn.
                </p>
              </div>
            ) : (
              <div>
                <div className="mb-3 flex items-center justify-center gap-1.5 text-xs font-medium tracking-wider text-slate-300/85 uppercase">
                  <Clock className="h-3.5 w-3.5 text-[#E8C574]" />
                  <span>Đếm ngược thời gian thực</span>
                </div>

                <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
                  <FlipCountdownTile
                    value={String(countdown.days).padStart(2, "0")}
                    label="Ngày"
                    reducedMotion={reducedMotion}
                  />
                  <FlipCountdownTile
                    value={pad2(countdown.hours)}
                    label="Giờ"
                    reducedMotion={reducedMotion}
                  />
                  <FlipCountdownTile
                    value={pad2(countdown.minutes)}
                    label="Phút"
                    reducedMotion={reducedMotion}
                  />
                  <FlipCountdownTile
                    value={pad2(countdown.seconds)}
                    label="Giây"
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Significance Description */}
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
            {nextHoliday.significance}
          </p>

          {/* Hero Quick Rituals Strip */}
          {nextHoliday.rituals.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {nextHoliday.rituals.map((ritual) => (
                <span
                  key={ritual}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/24 bg-[#0B0F29]/72 px-3 py-1 text-xs text-slate-200/90"
                >
                  <Star className="h-3 w-3 text-[#E8C574]" />
                  <span>{ritual}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </motion.section>

      {/* FILTER BAR & TIMELINE HEADER */}
      <section aria-label="Bộ lọc ngày lễ và dòng thời gian vũ trụ" className="space-y-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <Sparkles className="h-4 w-4 text-[#E8C574]" />
              <h2 className="font-display text-gold-gradient text-2xl font-bold sm:text-3xl">
                Dòng Thời Gian Vũ Trụ
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-300/80 sm:text-sm">
              Hiển thị{" "}
              <strong className="font-semibold text-[#F7E3A8] tabular-nums">
                {filteredHolidays.length}
              </strong>{" "}
              sự kiện sắp tới theo thứ tự gần nhất
            </p>
          </div>

          {/* Category & Calendar Filter Pills */}
          <div
            role="group"
            aria-label="Lọc ngày lễ theo loại lịch và phân loại"
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {HOLIDAY_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              const count = filterCounts[filter.id];
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/80 sm:text-sm ${
                    isActive
                      ? "border-[#F7E3A8]/80 bg-gradient-to-r from-[#E8C574]/26 via-[#E8C574]/16 to-[#A855F7]/20 text-[#FFF2C6] shadow-[0_0_22px_-4px_rgba(232,197,116,0.48)]"
                      : "border-[#E8C574]/22 bg-[#0B0F29]/65 text-slate-300 hover:border-[#E8C574]/50 hover:bg-[#E8C574]/10 hover:text-[#F7E3A8]"
                  }`}
                >
                  <span className={isActive ? "text-[#F7E3A8]" : "text-[#E8C574]/75"}>
                    {filter.icon}
                  </span>
                  <span>{filter.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive
                        ? "bg-[#E8C574]/25 text-[#FFF2C6]"
                        : "bg-white/6 text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* COSMIC TIMELINE */}
        <div className="relative pl-9 sm:pl-14">
          {/* Vertical Luminous Starlit Timeline Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 bottom-0 left-3.5 w-[2px] bg-gradient-to-b from-[#E8C574] via-[#A855F7]/60 to-transparent sm:left-6"
          />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeFilter}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-5"
            >
              {filteredHolidays.map((holiday, idx) => {
                const isNextSpotlight = holiday.id === nextHoliday.id;
                const isLunar = holiday.type === "Âm lịch";
                const weekday = weekdayById[holiday.id] ?? "";

                return (
                  <motion.article
                    key={holiday.id}
                    initial={
                      reducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 16, scale: 0.99 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.34,
                      delay: reducedMotion ? 0 : Math.min(idx * 0.045, 0.36),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative"
                  >
                    {/* Glowing Orbital / Star Node on the Timeline Spine */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-7 -left-[33px] flex h-6 w-6 items-center justify-center sm:-left-[45px] sm:h-7 sm:w-7"
                    >
                      {isNextSpotlight ? (
                        <>
                          <span className="absolute inset-0 animate-ping rounded-full bg-[#E8C574]/35 [animation-duration:2.6s]" />
                          <span className="relative flex h-5 w-5 items-center justify-center rounded-full border border-[#FFF2C6] bg-[#E8C574] shadow-[0_0_18px_rgba(232,197,116,0.95)] sm:h-6 sm:w-6">
                            <Star className="h-3 w-3 fill-[#090B1A] text-[#090B1A]" />
                          </span>
                        </>
                      ) : isLunar ? (
                        <span className="relative flex h-4 w-4 items-center justify-center rounded-full border border-[#E8C574]/80 bg-[#0B0F29] shadow-[0_0_14px_rgba(232,197,116,0.7)] sm:h-4.5 sm:w-4.5">
                          <span className="h-2 w-2 rounded-full bg-[#E8C574]" />
                        </span>
                      ) : (
                        <span className="relative flex h-4 w-4 items-center justify-center rounded-full border border-[#2DD4BF]/80 bg-[#0B0F29] shadow-[0_0_14px_rgba(45,212,191,0.65)] sm:h-4.5 sm:w-4.5">
                          <span className="h-2 w-2 rounded-full bg-[#2DD4BF]" />
                        </span>
                      )}
                    </div>

                    {/* Holiday Cosmic Glass Card */}
                    <div
                      className={`cosmic-glass cosmic-glass-hover relative overflow-hidden rounded-2xl p-5 sm:p-6 ${
                        isNextSpotlight
                          ? "border-[#E8C574]/52 shadow-[0_0_32px_-10px_rgba(232,197,116,0.34)]"
                          : ""
                      }`}
                    >
                      {/* Subtle Corner Ambient Glow */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-16 -right-16 h-36 w-36 rounded-full blur-3xl ${
                          isLunar ? "bg-[#E8C574]/12" : "bg-[#2DD4BF]/12"
                        }`}
                      />

                      <div className="relative z-10 space-y-4">
                        {/* Header Row: Badges + Countdown Pill */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              {/* Calendar Type Badge */}
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
                                  isLunar
                                    ? "border-[#E8C574]/42 bg-[#E8C574]/14 text-[#F7E3A8]"
                                    : "border-[#2DD4BF]/38 bg-gradient-to-r from-[#2DD4BF]/14 to-[#A855F7]/14 text-[#99F6E4]"
                                }`}
                              >
                                {isLunar ? (
                                  <Moon className="h-3 w-3" />
                                ) : (
                                  <Sun className="h-3 w-3" />
                                )}
                                <span>{holiday.type}</span>
                              </span>

                              {/* Category Badge */}
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                                  CATEGORY_BADGE_STYLE[holiday.category]
                                }`}
                              >
                                {holiday.category}
                              </span>

                              {isNextSpotlight ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#F7E3A8]/45 bg-[#E8C574]/18 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#FFF2C6] uppercase">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  <span>Gần nhất</span>
                                </span>
                              ) : null}
                            </div>

                            {/* Event Name */}
                            <h3 className="font-display text-xl leading-snug font-semibold text-[#F7E3A8] sm:text-2xl">
                              {holiday.name}
                            </h3>
                          </div>

                          {/* Crisp Countdown Badge */}
                          <div className="shrink-0">
                            {holiday.isToday ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F7E3A8]/80 bg-gradient-to-r from-[#FFF0BE] via-[#E8C574] to-[#C49642] px-3.5 py-1.5 text-xs font-bold text-[#090B1A] shadow-[0_0_24px_-4px_rgba(232,197,116,0.7)] sm:text-sm">
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>Hôm nay</span>
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold tabular-nums sm:text-sm ${
                                  holiday.daysRemaining <= 30
                                    ? "border-[#E8C574]/60 bg-[#E8C574]/18 text-[#FFF2C6] shadow-[0_0_18px_-6px_rgba(232,197,116,0.5)]"
                                    : "border-[#E8C574]/26 bg-[#0B0F29]/78 text-[#F7E3A8]"
                                }`}
                              >
                                <Clock className="h-3.5 w-3.5 text-[#E8C574]" />
                                <span>Còn {holiday.daysRemaining} ngày</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Exact Lunar & Solar Dates Grid */}
                        <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#E8C574]/14 bg-[#070B1E]/68 p-3 sm:grid-cols-2">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E8C574]/28 bg-[#E8C574]/10 text-[#E8C574]">
                              <Moon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-medium text-slate-400">
                                Ngày Âm lịch
                              </div>
                              <div className="truncate text-sm font-semibold text-[#FFF2C6] tabular-nums">
                                {holiday.lunarDateStr}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2DD4BF]/28 bg-[#2DD4BF]/10 text-[#5EEAD4]">
                              <Calendar className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-medium text-slate-400">
                                Ngày Dương lịch (kỳ tới)
                              </div>
                              <div className="truncate text-sm font-semibold text-slate-100 tabular-nums">
                                {weekday ? `${weekday}, ` : ""}
                                {holiday.solarDateStr}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Cultural Meaning */}
                        <p className="text-sm leading-relaxed text-slate-300/90">
                          {holiday.significance}
                        </p>

                        {/* Traditional Rituals & Customs Pills */}
                        {holiday.rituals.length > 0 ? (
                          <div className="border-t border-[#E8C574]/12 pt-3.5">
                            <div className="mb-2 text-[11px] font-semibold tracking-wider text-[#E8C574]/85 uppercase">
                              Phong tục &amp; Nghi lễ truyền thống
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {holiday.rituals.map((ritual) => (
                                <span
                                  key={ritual}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B0F29]/72 px-3 py-1 text-xs text-slate-200/90 transition-colors hover:border-[#E8C574]/35 hover:text-[#FFF2C6]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8C574]/80"
                                  />
                                  <span>{ritual}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}

export default HolidaysClient;
