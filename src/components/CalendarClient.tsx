"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Briefcase,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  FileSignature,
  Flame,
  Hammer,
  Heart,
  Layers,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Wind,
} from "lucide-react";
import {
  getMonthCalendar,
  type AuspiciousHour,
  type DayCalendarInfo,
  type ElementType,
} from "@/lib/astrology";

type CalendarFilterId =
  | "all"
  | "hoang-dao"
  | "Cưới hỏi"
  | "Khai trương"
  | "Xuất hành"
  | "Động thổ"
  | "Ký kết";

interface FilterOption {
  id: CalendarFilterId;
  label: string;
  icon: React.ReactNode;
}

const DEFAULT_YEAR = 2026;
const DEFAULT_MONTH = 12;
const DEFAULT_DAY = 9;
const MIN_YEAR = 1900;
const MAX_YEAR = 2100;

const YEAR_OPTIONS: number[] = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, idx) => MIN_YEAR + idx
);

const MONTH_OPTIONS: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const WEEKDAY_HEADERS: { short: string; full: string; isWeekend: boolean; isSunday: boolean }[] = [
  { short: "T2", full: "Thứ Hai", isWeekend: false, isSunday: false },
  { short: "T3", full: "Thứ Ba", isWeekend: false, isSunday: false },
  { short: "T4", full: "Thứ Tư", isWeekend: false, isSunday: false },
  { short: "T5", full: "Thứ Năm", isWeekend: false, isSunday: false },
  { short: "T6", full: "Thứ Sáu", isWeekend: false, isSunday: false },
  { short: "T7", full: "Thứ Bảy", isWeekend: true, isSunday: false },
  { short: "CN", full: "Chủ Nhật", isWeekend: true, isSunday: true },
];

const WEEKDAY_TO_MONDAY_INDEX: Record<string, number> = {
  "Thứ Hai": 0,
  "Thứ Ba": 1,
  "Thứ Tư": 2,
  "Thứ Năm": 3,
  "Thứ Sáu": 4,
  "Thứ Bảy": 5,
  "Chủ Nhật": 6,
};

const WEEKDAY_SHORT: Record<string, string> = {
  "Thứ Hai": "T2",
  "Thứ Ba": "T3",
  "Thứ Tư": "T4",
  "Thứ Năm": "T5",
  "Thứ Sáu": "T6",
  "Thứ Bảy": "T7",
  "Chủ Nhật": "CN",
};

const FILTER_OPTIONS: FilterOption[] = [
  { id: "all", label: "Tất cả", icon: <Layers className="h-3.5 w-3.5" /> },
  { id: "hoang-dao", label: "Ngày Hoàng Đạo", icon: <Star className="h-3.5 w-3.5" /> },
  { id: "Cưới hỏi", label: "Cưới hỏi", icon: <Heart className="h-3.5 w-3.5" /> },
  { id: "Khai trương", label: "Khai trương", icon: <Briefcase className="h-3.5 w-3.5" /> },
  { id: "Xuất hành", label: "Xuất hành", icon: <Compass className="h-3.5 w-3.5" /> },
  { id: "Động thổ", label: "Động thổ", icon: <Hammer className="h-3.5 w-3.5" /> },
  { id: "Ký kết", label: "Ký kết", icon: <FileSignature className="h-3.5 w-3.5" /> },
];

const ELEMENT_BADGE_STYLE: Record<ElementType, string> = {
  Kim: "border-amber-200/40 bg-amber-100/10 text-amber-100",
  Mộc: "border-emerald-400/40 bg-emerald-500/12 text-emerald-300",
  Thủy: "border-sky-400/40 bg-sky-500/12 text-sky-300",
  Hỏa: "border-orange-400/40 bg-orange-500/12 text-orange-300",
  Thổ: "border-[#E8C574]/45 bg-[#E8C574]/14 text-[#F7E3A8]",
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatDayKey(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function matchesCalendarFilter(
  day: DayCalendarInfo,
  filter: CalendarFilterId
): boolean {
  if (filter === "all") return true;
  if (filter === "hoang-dao") return day.isHoangDao;
  return day.goodForTags.includes(filter);
}

function HourTile({ hour }: { hour: AuspiciousHour }) {
  if (hour.isHoangDao) {
    return (
      <div className="group relative overflow-hidden rounded-xl border border-[#E8C574]/35 bg-gradient-to-br from-[#E8C574]/14 via-[#0B0F29]/80 to-[#3B0764]/28 p-3 shadow-[0_0_20px_-8px_rgba(232,197,116,0.38)] transition-all duration-200 hover:border-[#F7E3A8]/65 hover:shadow-[0_0_26px_-6px_rgba(232,197,116,0.5)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#F7E3A8] shadow-[0_0_8px_rgba(247,227,168,0.95)]"
            />
            <span className="text-sm font-semibold text-[#FFF2C6]">
              Giờ {hour.zhi}
            </span>
          </div>
          <span className="rounded-full border border-[#E8C574]/40 bg-[#E8C574]/16 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#F7E3A8] uppercase">
            Hoàng Đạo
          </span>
        </div>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-200/95 tabular-nums">
          <Clock className="h-3 w-3 text-[#E8C574]/85" />
          <span>{hour.timeRange}</span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#E8C574]/15 pt-1.5 text-[11px] text-slate-300/85">
          <span className="truncate">{hour.ganZhi}</span>
          <span className="shrink-0 font-medium text-[#E8C574]">
            {hour.tianShen}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/8 bg-[#090D22]/68 p-3 transition-colors duration-200 hover:border-purple-400/25">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#8B7AA8]/65"
          />
          <span className="text-sm font-medium text-slate-300">
            Giờ {hour.zhi}
          </span>
        </div>
        <span className="rounded-full border border-slate-500/30 bg-slate-500/12 px-2 py-0.5 text-[10px] font-medium tracking-wider text-slate-400 uppercase">
          Hắc Đạo
        </span>
      </div>

      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400 tabular-nums">
        <Clock className="h-3 w-3 text-slate-500" />
        <span>{hour.timeRange}</span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/6 pt-1.5 text-[11px] text-slate-400/85">
        <span className="truncate">{hour.ganZhi}</span>
        <span className="shrink-0 text-slate-400">{hour.tianShen}</span>
      </div>
    </div>
  );
}

function getDaysInSolarMonth(year: number, month: number): number {
  if (month === 2) {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return isLeap ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

export function CalendarClient() {
  const prefersReducedMotion = useReducedMotion();
  const inspectorRef = useRef<HTMLElement | null>(null);

  // Deterministic initial state for SSR & Next.js 16 prerender safety (zero new Date() in render)
  const [currentYear, setCurrentYear] = useState<number>(DEFAULT_YEAR);
  const [currentMonth, setCurrentMonth] = useState<number>(DEFAULT_MONTH);
  const [selectedDay, setSelectedDay] = useState<number>(DEFAULT_DAY);
  const [todayKey, setTodayKey] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<CalendarFilterId>("all");
  const [showAllHours, setShowAllHours] = useState<boolean>(false);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  // Immediately sync to the user's real date on mount and keep todayKey fresh across midnight
  useEffect(() => {
    const syncToday = (shouldJump: boolean) => {
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth() + 1;
      const d = now.getDate();
      setTodayKey(formatDayKey(y, m, d));
      if (shouldJump) {
        setCurrentYear(y);
        setCurrentMonth(m);
        setSelectedDay(d);
      }
    };

    const timerId = window.setTimeout(() => syncToday(true), 0);
    const intervalId = window.setInterval(() => syncToday(false), 60_000);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncToday(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearTimeout(timerId);
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const monthDays = useMemo(
    () => getMonthCalendar(currentYear, currentMonth),
    [currentYear, currentMonth]
  );

  const leadingBlanks = useMemo(() => {
    const first = monthDays[0];
    if (!first) return 0;
    return WEEKDAY_TO_MONDAY_INDEX[first.weekday] ?? 0;
  }, [monthDays]);

  const trailingBlanks = useMemo(() => {
    const total = leadingBlanks + monthDays.length;
    return (7 - (total % 7)) % 7;
  }, [leadingBlanks, monthDays.length]);

  const filterCounts = useMemo(() => {
    const counts: Record<CalendarFilterId, number> = {
      all: monthDays.length,
      "hoang-dao": 0,
      "Cưới hỏi": 0,
      "Khai trương": 0,
      "Xuất hành": 0,
      "Động thổ": 0,
      "Ký kết": 0,
    };
    for (const day of monthDays) {
      if (day.isHoangDao) counts["hoang-dao"] += 1;
      for (const tag of day.goodForTags) {
        if (tag in counts) {
          counts[tag as CalendarFilterId] += 1;
        }
      }
    }
    return counts;
  }, [monthDays]);

  const matchingDays = useMemo(() => {
    if (activeFilter === "all") {
      const richHoangDao = monthDays.filter(
        (day) => day.isHoangDao && day.goodForTags.length >= 2
      );
      return richHoangDao.length > 0
        ? richHoangDao
        : monthDays.filter((day) => day.isHoangDao);
    }
    return monthDays.filter((day) => matchesCalendarFilter(day, activeFilter));
  }, [monthDays, activeFilter]);

  const selectedInfo = useMemo(() => {
    return (
      monthDays.find((d) => d.solarDay === selectedDay) ??
      monthDays[monthDays.length - 1] ??
      monthDays[0]
    );
  }, [monthDays, selectedDay]);

  const lunarRangeLabel = useMemo(() => {
    const first = monthDays[0];
    const last = monthDays[monthDays.length - 1];
    if (!first || !last) return "";
    if (first.lunarMonthLabel === last.lunarMonthLabel) {
      return `${first.lunarMonthLabel} • Năm ${first.yearGanZhi}`;
    }
    return `${first.lunarMonthLabel} — ${last.lunarMonthLabel} • ${last.yearGanZhi}`;
  }, [monthDays]);

  const canGoPrev = currentYear > MIN_YEAR || currentMonth > 1;
  const canGoNext = currentYear < MAX_YEAR || currentMonth < 12;

  const navigateToMonth = (targetYear: number, targetMonth: number, targetDay?: number) => {
    const clampedYear = Math.min(MAX_YEAR, Math.max(MIN_YEAR, targetYear));
    const clampedMonth = Math.min(12, Math.max(1, targetMonth));
    const currentIndex = currentYear * 12 + currentMonth;
    const nextIndex = clampedYear * 12 + clampedMonth;
    setSlideDirection(nextIndex >= currentIndex ? 1 : -1);

    const nextDaysCount = getDaysInSolarMonth(clampedYear, clampedMonth);
    let resolvedDay = targetDay;
    if (resolvedDay === undefined) {
      const targetPrefix = `${clampedYear}-${pad2(clampedMonth)}-`;
      if (todayKey.startsWith(targetPrefix)) {
        resolvedDay = Number.parseInt(todayKey.slice(targetPrefix.length), 10) || 1;
      } else {
        resolvedDay = 1;
      }
    }

    setCurrentYear(clampedYear);
    setCurrentMonth(clampedMonth);
    setSelectedDay(Math.min(nextDaysCount, Math.max(1, resolvedDay)));
  };

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (currentMonth === 1) {
      navigateToMonth(currentYear - 1, 12);
    } else {
      navigateToMonth(currentYear, currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNext) return;
    if (currentMonth === 12) {
      navigateToMonth(currentYear + 1, 1);
    } else {
      navigateToMonth(currentYear, currentMonth + 1);
    }
  };

  const handleGoToday = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    setTodayKey(formatDayKey(y, m, d));
    navigateToMonth(y, m, d);
  };

  const handleQuickJump = (dayNum: number) => {
    setSelectedDay(dayNum);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isSelectedToday =
    todayKey !== "" &&
    selectedInfo !== undefined &&
    formatDayKey(
      selectedInfo.solarYear,
      selectedInfo.solarMonth,
      selectedInfo.solarDay
    ) === todayKey;

  const activeFilterMeta =
    FILTER_OPTIONS.find((opt) => opt.id === activeFilter) ?? FILTER_OPTIONS[0];

  const displayedHours = showAllHours
    ? selectedInfo.hours
    : selectedInfo.hoangDaoHours;

  return (
    <div className="space-y-6">
      {/* Quick Good-Day Filter Bar */}
      <section
        aria-label="Bộ lọc tìm nhanh ngày đẹp trong tháng"
        className="cosmic-glass relative overflow-hidden rounded-2xl p-4 sm:p-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full bg-[#E8C574]/10 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#E8C574]" />
              <h2 className="text-sm font-semibold tracking-wide text-[#F7E3A8]">
                Bộ lọc tìm nhanh ngày đẹp trong tháng
              </h2>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/28 bg-[#0B0F29]/75 px-3 py-1 text-xs font-medium text-[#F7E3A8]">
              <Star className="h-3 w-3 fill-[#E8C574] text-[#E8C574]" />
              {activeFilter === "all" ? (
                <span>
                  <strong className="tabular-nums">{filterCounts["hoang-dao"]}</strong> ngày Hoàng Đạo trong Tháng {currentMonth}/{currentYear}
                </span>
              ) : (
                <span>
                  <strong className="tabular-nums">{matchingDays.length}</strong> ngày hợp{" "}
                  <strong className="text-[#FFF2C6]">{activeFilterMeta.label}</strong> trong Tháng {currentMonth}/{currentYear}
                </span>
              )}
            </span>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn tiêu chí ngày đẹp">
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.id;
              const count = filterCounts[option.id];
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(option.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/80 sm:text-[13px] ${
                    isActive
                      ? "border-[#F7E3A8]/80 bg-gradient-to-r from-[#E8C574]/26 via-[#E8C574]/18 to-[#A855F7]/18 text-[#FFF2C6] shadow-[0_0_20px_-4px_rgba(232,197,116,0.45)]"
                      : "border-[#E8C574]/20 bg-[#0B0F29]/60 text-slate-300 hover:border-[#E8C574]/48 hover:bg-[#E8C574]/10 hover:text-[#F7E3A8]"
                  }`}
                >
                  <span className={isActive ? "text-[#F7E3A8]" : "text-[#E8C574]/75"}>
                    {option.icon}
                  </span>
                  <span>{option.label}</span>
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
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

          {/* Quick-Jump Auspicious Day Badges */}
          <div className="border-t border-[#E8C574]/14 pt-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium tracking-wider text-slate-300/85 uppercase">
                Ngày đẹp nổi bật trong tháng
              </span>
              {activeFilter !== "all" ? (
                <button
                  type="button"
                  onClick={() => setActiveFilter("all")}
                  className="cursor-pointer text-xs font-medium text-[#E8C574]/85 underline-offset-4 transition-colors hover:text-[#FFF2C6] hover:underline"
                >
                  Xóa bộ lọc
                </button>
              ) : null}
            </div>

            {matchingDays.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {matchingDays.map((day) => {
                  const isSelected = day.solarDay === selectedInfo.solarDay;
                  return (
                    <button
                      key={day.solarDay}
                      type="button"
                      onClick={() => handleQuickJump(day.solarDay)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/80 ${
                        isSelected
                          ? "border-[#F7E3A8] bg-[#E8C574]/24 text-[#FFF2C6] shadow-[0_0_14px_-2px_rgba(232,197,116,0.5)]"
                          : "border-[#E8C574]/24 bg-[#0B0F29]/70 text-slate-200 hover:border-[#E8C574]/55 hover:bg-[#E8C574]/12 hover:text-[#FFF2C6]"
                      }`}
                    >
                      {day.isHoangDao ? (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#E8C574] shadow-[0_0_6px_rgba(232,197,116,0.9)]"
                        />
                      ) : null}
                      <span className="tabular-nums font-semibold">
                        {pad2(day.solarDay)}/{pad2(day.solarMonth)}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {WEEKDAY_SHORT[day.weekday]}
                      </span>
                      <span className="hidden text-[10px] text-[#E8C574]/80 sm:inline">
                        ({day.lunarDay}/{day.lunarMonth} ÂL)
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#090D22]/60 px-3.5 py-2.5 text-xs text-slate-300">
                <span>
                  Không có ngày phù hợp tiêu chí{" "}
                  <strong className="text-[#F7E3A8]">{activeFilterMeta.label}</strong>{" "}
                  trong Tháng {currentMonth}/{currentYear}.
                </span>
                {canGoNext ? (
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#E8C574] transition-colors hover:text-[#FFF2C6]"
                  >
                    <span>Xem tháng tiếp theo</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Split Grid: 7 cols Monthly Calendar / 5 cols Detailed Day Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT: Interactive Monthly Calendar Grid */}
        <section
          aria-label="Lịch Vạn Niên theo tháng"
          className="cosmic-glass relative overflow-hidden rounded-2xl p-4 sm:p-6 lg:col-span-7"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-[#A855F7]/12 blur-3xl"
          />

          {/* Calendar Controls Header */}
          <div className="relative z-10 flex flex-col gap-4 border-b border-[#E8C574]/16 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                disabled={!canGoPrev}
                aria-label="Tháng trước"
                className="cosmic-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center rounded-xl p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="min-w-0">
                <h2 className="font-display text-gold-gradient text-xl font-bold tracking-tight sm:text-2xl">
                  Tháng {currentMonth}, {currentYear}
                </h2>
                <p className="truncate text-xs text-slate-300/80">
                  {lunarRangeLabel}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                disabled={!canGoNext}
                aria-label="Tháng sau"
                className="cosmic-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center rounded-xl p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Month/Year Dropdowns + Về Hôm Nay */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Chọn tháng"
                value={currentMonth}
                onChange={(e) =>
                  navigateToMonth(currentYear, Number(e.target.value))
                }
                className="cosmic-input py-1.5 pr-7 pl-3 text-xs sm:text-sm"
              >
                {MONTH_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>

              <select
                aria-label="Chọn năm"
                value={currentYear}
                onChange={(e) =>
                  navigateToMonth(Number(e.target.value), currentMonth)
                }
                className="cosmic-input py-1.5 pr-7 pl-3 text-xs tabular-nums sm:text-sm"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    Năm {y}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleGoToday}
                className="cosmic-btn-ghost inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium sm:text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Về Hôm Nay</span>
              </button>
            </div>
          </div>

          {/* 7-Column Weekday Header (Monday-first: T2 -> CN) */}
          <div className="relative z-10 mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
            {WEEKDAY_HEADERS.map((col) => (
              <div
                key={col.short}
                title={col.full}
                className={`py-2 text-center text-xs font-semibold tracking-wider uppercase sm:text-[13px] ${
                  col.isSunday
                    ? "text-rose-300/90"
                    : col.isWeekend
                      ? "text-[#E8C574]/90"
                      : "text-slate-300/85"
                }`}
              >
                {col.short}
              </div>
            ))}
          </div>

          {/* Animated Monthly Calendar Cells */}
          <div className="relative z-10 mt-1 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${currentYear}-${currentMonth}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, x: slideDirection * 22 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: slideDirection * -22 }
                }
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-7 gap-1.5 sm:gap-2"
              >
                {/* Leading empty slots before day 1 */}
                {Array.from({ length: leadingBlanks }).map((_, idx) => (
                  <div
                    key={`lead-${idx}`}
                    aria-hidden="true"
                    className="min-h-[68px] rounded-xl border border-white/[0.03] bg-[#060816]/35 sm:min-h-[82px]"
                  />
                ))}

                {/* Actual days of the month */}
                {monthDays.map((day) => {
                  const dayKey = formatDayKey(
                    day.solarYear,
                    day.solarMonth,
                    day.solarDay
                  );
                  const isToday = todayKey !== "" && dayKey === todayKey;
                  const isSelected = day.solarDay === selectedInfo.solarDay;
                  const isFilterActive = activeFilter !== "all";
                  const isMatched = matchesCalendarFilter(day, activeFilter);
                  const isSpecialLunar = day.lunarDay === 1 || day.lunarDay === 15;
                  const isSunday = day.weekday === "Chủ Nhật";

                  const lunarDisplay =
                    day.lunarDay === 1
                      ? `1/${day.lunarMonth}${day.isLeapMonth ? "N" : ""}`
                      : String(day.lunarDay);

                  return (
                    <button
                      key={day.solarDay}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`Ngày ${day.solarDay} tháng ${day.solarMonth} năm ${day.solarYear}, ${day.weekday}, Âm lịch ${day.lunarDayLabel} ${day.lunarMonthLabel}, Ngày ${day.dayType}`}
                      title={
                        day.jieQi
                          ? `${day.dayType} (${day.tianShen}) • Tiết ${day.jieQi}`
                          : `${day.dayType} (${day.tianShen})`
                      }
                      onClick={() => setSelectedDay(day.solarDay)}
                      className={`group relative flex min-h-[68px] cursor-pointer flex-col items-center justify-between rounded-xl border px-1 py-2 text-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574] sm:min-h-[82px] sm:px-2 sm:py-2.5 ${
                        isSelected
                          ? "z-10 border-[#F7E3A8] bg-gradient-to-b from-[#E8C574]/26 via-[#E8C574]/14 to-[#3B0764]/35 shadow-[0_0_24px_-4px_rgba(232,197,116,0.52)]"
                          : day.isHoangDao
                            ? "border-[#E8C574]/28 bg-gradient-to-b from-[#E8C574]/[0.08] via-[#0B0F29]/70 to-[#0B0F29]/55 shadow-[inset_0_1px_0_rgba(247,227,168,0.12)] hover:border-[#E8C574]/60 hover:bg-[#E8C574]/14"
                            : "border-white/[0.07] bg-[#080C20]/62 hover:border-[#A855F7]/38 hover:bg-[#121738]/75"
                      } ${
                        isToday
                          ? "ring-2 ring-[#2DD4BF]/90 shadow-[0_0_20px_-4px_rgba(45,212,191,0.55)]"
                          : isSelected
                            ? "ring-1 ring-[#F7E3A8]/65"
                            : ""
                      } ${
                        isFilterActive && !isMatched
                          ? "opacity-32 saturate-50 hover:opacity-75"
                          : ""
                      } ${
                        isFilterActive && isMatched && !isSelected
                          ? "border-[#E8C574]/65 shadow-[0_0_18px_-6px_rgba(232,197,116,0.48)]"
                          : ""
                      }`}
                    >
                      {/* Top row: Hoàng Đạo / Hắc Đạo indicator + Today/Selected/JieQi badge */}
                      <div className="flex w-full items-center justify-between px-0.5">
                        {day.isHoangDao ? (
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-[#E8C574] shadow-[0_0_8px_rgba(232,197,116,0.95)]"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#8B7AA8]/55"
                          />
                        )}

                        {isToday ? (
                          <span
                            aria-hidden="true"
                            className="rounded-full border border-[#2DD4BF]/45 bg-[#2DD4BF]/20 px-1 text-[8px] font-bold tracking-wider text-[#5EEAD4] uppercase sm:px-1.5 sm:text-[9px]"
                          >
                            Nay
                          </span>
                        ) : isSelected ? (
                          <span
                            aria-hidden="true"
                            className="rounded-full bg-[#E8C574]/22 px-1 text-[8px] font-bold tracking-wider text-[#FFF2C6] uppercase sm:px-1.5 sm:text-[9px]"
                          >
                            Chọn
                          </span>
                        ) : day.jieQi ? (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF] shadow-[0_0_6px_rgba(45,212,191,0.9)]"
                          />
                        ) : (
                          <span className="h-1.5 w-1.5" aria-hidden="true" />
                        )}
                      </div>

                      {/* Solar Day Number */}
                      <span
                        className={`text-base leading-none font-bold tabular-nums transition-colors sm:text-lg ${
                          isSelected
                            ? "text-[#FFF6D6]"
                            : isSunday
                              ? "text-rose-200 group-hover:text-rose-100"
                              : day.isHoangDao
                                ? "text-[#F8FAFC] group-hover:text-[#FFF2C6]"
                                : "text-slate-200/90 group-hover:text-white"
                        }`}
                      >
                        {day.solarDay}
                      </span>

                      {/* Lunar Day Label */}
                      <span
                        className={`max-w-full truncate rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums sm:text-[11px] ${
                          isSpecialLunar
                            ? "bg-[#E8C574]/18 font-semibold text-[#F7E3A8]"
                            : isSelected
                              ? "text-[#F7E3A8]/90"
                              : "text-slate-400"
                        }`}
                      >
                        {lunarDisplay}
                      </span>
                    </button>
                  );
                })}

                {/* Trailing empty slots */}
                {Array.from({ length: trailingBlanks }).map((_, idx) => (
                  <div
                    key={`trail-${idx}`}
                    aria-hidden="true"
                    className="min-h-[68px] rounded-xl border border-white/[0.03] bg-[#060816]/35 sm:min-h-[82px]"
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Legend Strip */}
          <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[#E8C574]/15 pt-4 text-xs text-slate-300/85">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full bg-[#E8C574] shadow-[0_0_8px_rgba(232,197,116,0.95)]"
                />
                <span>Hoàng Đạo (Cát nhật)</span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#8B7AA8]/65"
                />
                <span>Hắc Đạo</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#E8C574]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#F7E3A8]">
                  1/15
                </span>
                <span>Mùng 1 / Rằm</span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-sm border border-[#F7E3A8] bg-[#E8C574]/25 shadow-[0_0_8px_rgba(232,197,116,0.5)]"
                />
                <span>Đang chọn</span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-sm border-2 border-[#2DD4BF] bg-[#2DD4BF]/15 shadow-[0_0_8px_rgba(45,212,191,0.55)]"
                />
                <span>Hôm nay</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF]"
              />
              <span>Chính Tiết Khí</span>
            </div>
          </div>
        </section>

        {/* RIGHT: Detailed Day Inspector Panel */}
        <aside
          ref={inspectorRef}
          aria-label="Chi tiết ngày được chọn"
          className="cosmic-glass cosmic-border-sweep relative overflow-hidden rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-[#E8C574]/14 blur-3xl"
          />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${selectedInfo.solarYear}-${selectedInfo.solarMonth}-${selectedInfo.solarDay}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 space-y-5"
            >
              {/* Top Status Row: Day Type Badge & Today Pill */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0B0F29]/80 px-3 py-1 text-xs font-medium text-slate-200">
                    <Calendar className="h-3.5 w-3.5 text-[#E8C574]" />
                    <span>{selectedInfo.weekday}</span>
                  </span>

                  {isSelectedToday ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#2DD4BF]/45 bg-[#2DD4BF]/14 px-2.5 py-1 text-[11px] font-semibold text-[#5EEAD4]">
                      Hôm nay
                    </span>
                  ) : null}
                </div>

                {selectedInfo.isHoangDao ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/60 bg-gradient-to-r from-[#E8C574]/22 to-[#F7E3A8]/12 px-3 py-1 text-xs font-semibold text-[#FFF2C6] shadow-[0_0_20px_-4px_rgba(232,197,116,0.55)]">
                    <Star className="h-3.5 w-3.5 fill-[#E8C574] text-[#E8C574]" />
                    <span>Ngày Hoàng Đạo • {selectedInfo.tianShen}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-950/50 px-3 py-1 text-xs font-medium text-slate-300">
                    <Moon className="h-3.5 w-3.5 text-purple-300/80" />
                    <span>Ngày Hắc Đạo • {selectedInfo.tianShen}</span>
                  </span>
                )}
              </div>

              {/* Big Solar Date + Full Lunar Date */}
              <div className="rounded-2xl border border-[#E8C574]/20 bg-[#080C22]/72 p-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-gold-gradient text-5xl leading-none font-bold tabular-nums sm:text-[3.5rem]">
                    {pad2(selectedInfo.solarDay)}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-lg font-semibold text-[#F7E3A8] sm:text-xl">
                      Tháng {selectedInfo.solarMonth}, {selectedInfo.solarYear}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-300/85">
                      <Sun className="h-3.5 w-3.5 shrink-0 text-[#E8C574]" />
                      <span>
                        Dương lịch: {pad2(selectedInfo.solarDay)}/
                        {pad2(selectedInfo.solarMonth)}/{selectedInfo.solarYear}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-start gap-2 border-t border-[#E8C574]/14 pt-3 text-sm text-[#F7E3A8]/95">
                  <Moon className="mt-0.5 h-4 w-4 shrink-0 text-[#E8C574]" />
                  <div>
                    <span className="font-medium">
                      Ngày {selectedInfo.lunarDay}{" "}
                      {selectedInfo.lunarMonthLabel}, Năm{" "}
                      {selectedInfo.yearGanZhi} Âm lịch
                    </span>
                    {selectedInfo.lunarDay === 1 || selectedInfo.lunarDay === 15 ? (
                      <span className="ml-2 inline-flex rounded-full border border-[#E8C574]/45 bg-[#E8C574]/16 px-2 py-0.5 text-[10px] font-semibold text-[#FFF2C6]">
                        {selectedInfo.lunarDay === 1 ? "Mùng 1" : "Ngày Rằm"}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Can Chi Pills & Ngũ Hành Nạp Âm */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-[#E8C574]/18 bg-[#0B0F29]/68 px-3 py-2.5 text-center">
                    <div className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                      Ngày Can Chi
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#FFF2C6]">
                      {selectedInfo.dayGanZhi}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E8C574]/18 bg-[#0B0F29]/68 px-3 py-2.5 text-center">
                    <div className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                      Tháng Can Chi
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#F7E3A8]">
                      {selectedInfo.monthGanZhi}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E8C574]/18 bg-[#0B0F29]/68 px-3 py-2.5 text-center">
                    <div className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                      Năm Can Chi
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#F7E3A8]">
                      {selectedInfo.yearGanZhi}
                    </div>
                  </div>
                </div>

                {/* Ngũ Hành Nạp Âm Ngày */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8C574]/18 bg-[#0B0F29]/68 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <Flame className="h-3.5 w-3.5 text-[#E8C574]" />
                    <span>Ngũ Hành Nạp Âm ngày:</span>
                    <strong className="font-semibold text-[#FFF2C6]">
                      {selectedInfo.dayNaYin}
                    </strong>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      ELEMENT_BADGE_STYLE[selectedInfo.dayElement]
                    }`}
                  >
                    Hành {selectedInfo.dayElement}
                  </span>
                </div>
              </div>

              {/* Tiết Khí */}
              <div className="rounded-xl border border-[#2DD4BF]/22 bg-gradient-to-r from-[#0B0F29]/80 via-[#0E1733]/75 to-[#0B0F29]/80 p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#5EEAD4] uppercase">
                  <Wind className="h-3.5 w-3.5" />
                  <span>Tiết Khí</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-white/8 bg-[#060A1C]/65 px-3 py-2">
                    <div className="text-[11px] text-slate-400">
                      {selectedInfo.jieQi ? "Chính tiết hôm nay" : "Tiết khí hiện tại"}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-[#FFF2C6]">
                      <span>{selectedInfo.jieQi || selectedInfo.currentJieQi}</span>
                      {selectedInfo.jieQi ? (
                        <span className="rounded-full bg-[#2DD4BF]/20 px-1.5 py-0.5 text-[10px] text-[#5EEAD4]">
                          Khởi tiết
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/8 bg-[#060A1C]/65 px-3 py-2">
                    <div className="text-[11px] text-slate-400">Tiết khí sắp tới</div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-100">
                      {selectedInfo.nextJieQi.name}{" "}
                      <span className="text-xs font-normal text-slate-400 tabular-nums">
                        ({selectedInfo.nextJieQi.dateStr})
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Khung Giờ Hoàng Đạo Trong Ngày */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-[#E8C574]" />
                    <h3 className="text-sm font-semibold text-[#F7E3A8]">
                      Khung Giờ Hoàng Đạo Trong Ngày
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAllHours((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E8C574]/30 bg-[#0B0F29]/70 px-2.5 py-1 text-[11px] font-medium text-[#E8C574] transition-colors hover:border-[#E8C574]/60 hover:text-[#FFF2C6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/80"
                  >
                    <span>
                      {showAllHours ? "Chỉ xem 6 giờ Hoàng Đạo" : "Xem đủ 12 giờ"}
                    </span>
                    {showAllHours ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {displayedHours.map((hour) => (
                    <HourTile key={`${hour.zhi}-${hour.timeRange}`} hour={hour} />
                  ))}
                </div>
              </div>

              {/* Việc Nên Làm (Nghi) & Việc Nên Tránh (Kỵ) */}
              <div className="space-y-4 border-t border-[#E8C574]/16 pt-4">
                {/* Việc Nên Làm (Nghi) */}
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Việc Nên Làm (Nghi)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedInfo.shouldDo.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-emerald-400/32 bg-gradient-to-r from-emerald-500/14 to-[#E8C574]/10 px-2.5 py-1 text-xs font-medium text-emerald-100"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Việc Nên Tránh (Kỵ) */}
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-rose-300 uppercase">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>Việc Nên Tránh (Kỵ)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedInfo.shouldAvoid.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-rose-400/28 bg-gradient-to-r from-rose-500/12 to-purple-500/14 px-2.5 py-1 text-xs font-medium text-rose-100/90"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}

export default CalendarClient;
