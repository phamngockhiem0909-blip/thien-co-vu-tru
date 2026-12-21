"use client";

import type React from "react";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Droplets,
  Flame,
  Heart,
  MapPin,
  Moon,
  Mountain,
  Orbit,
  Sparkles,
  Sun,
  Wind,
} from "lucide-react";
import {
  calculateNatalChart,
  type NatalChartResult,
  type WesternElement,
  type ZodiacSignInfo,
} from "@/lib/astrology";
import { NatalChartWheelSVG } from "@/components/NatalChartWheelSVG";

type ReadingTab = "personality" | "career" | "love";

const DEFAULT_DATE = "1998-05-15";
const DEFAULT_HOUR = "09";
const DEFAULT_MINUTE = "30";
const DEFAULT_LOCATION = "Hà Nội";

const LOCATION_PRESETS = [
  "Hà Nội",
  "TP. Hồ Chí Minh",
  "Đà Nẵng",
  "Huế",
  "Cần Thơ",
] as const;

const HOURS_LIST = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, "0")
);
const MINUTES_LIST = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);

const ROMAN_NUMERALS = [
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

const ELEMENT_META: Record<
  WesternElement,
  {
    label: string;
    subtitle: string;
    barClass: string;
    glow: string;
    badgeClass: string;
    textClass: string;
  }
> = {
  Lửa: {
    label: "Lửa (Fire)",
    subtitle: "Nhiệt huyết, tiên phong & sáng tạo",
    barClass: "from-amber-400 via-orange-500 to-rose-500",
    glow: "0 0 18px rgba(249, 115, 22, 0.55)",
    badgeClass: "border-amber-400/35 bg-amber-500/14 text-amber-200",
    textClass: "text-amber-300",
  },
  Đất: {
    label: "Đất (Earth)",
    subtitle: "Vững chãi, thực tế & bền bỉ",
    barClass: "from-emerald-400 via-green-500 to-teal-500",
    glow: "0 0 18px rgba(34, 197, 94, 0.5)",
    badgeClass: "border-emerald-400/35 bg-emerald-500/14 text-emerald-200",
    textClass: "text-emerald-300",
  },
  Khí: {
    label: "Khí (Air)",
    subtitle: "Trí tuệ, giao tiếp & tầm nhìn",
    barClass: "from-sky-300 via-cyan-400 to-indigo-400",
    glow: "0 0 18px rgba(56, 189, 248, 0.55)",
    badgeClass: "border-sky-400/35 bg-sky-500/14 text-sky-200",
    textClass: "text-sky-300",
  },
  Nước: {
    label: "Nước (Water)",
    subtitle: "Trực giác, chiều sâu & thấu cảm",
    barClass: "from-indigo-400 via-purple-500 to-fuchsia-500",
    glow: "0 0 18px rgba(168, 85, 247, 0.58)",
    badgeClass: "border-purple-400/40 bg-purple-500/16 text-purple-200",
    textClass: "text-purple-300",
  },
};

function renderElementIcon(el: WesternElement, className = "h-4 w-4") {
  switch (el) {
    case "Lửa":
      return <Flame className={className} />;
    case "Đất":
      return <Mountain className={className} />;
    case "Khí":
      return <Wind className={className} />;
    case "Nước":
      return <Droplets className={className} />;
  }
}

function toTextGlyph(symbol: string): string {
  return `${symbol}\uFE0E`;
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

function parseValidBirthDate(
  dateStr: string
): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day) ||
    year < 1900 ||
    year > 2100 ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }
  const maxDay = getDaysInSolarMonth(year, month);
  if (day < 1 || day > maxDay) {
    return null;
  }
  return { year, month, day };
}

function parseSafeBoundedInt(
  raw: string,
  min: number,
  max: number,
  fallback: number
): number {
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function parseNatalInput(
  dateStr: string,
  hourStr: string,
  minuteStr: string,
  location: string
): NatalChartResult {
  const validDate = parseValidBirthDate(dateStr) ?? {
    year: 1998,
    month: 5,
    day: 15,
  };
  const hour = parseSafeBoundedInt(hourStr, 0, 23, 9);
  const minute = parseSafeBoundedInt(minuteStr, 0, 59, 30);

  return calculateNatalChart({
    year: validDate.year,
    month: validDate.month,
    day: validDate.day,
    hour,
    minute,
    location: location.trim() || DEFAULT_LOCATION,
  });
}

function formatDegreeInSign(totalDegree: number): string {
  if (!Number.isFinite(totalDegree)) return "0.0°";
  const degInSign = ((totalDegree % 30) + 30) % 30;
  return `${degInSign.toFixed(1)}°`;
}

// Deterministic initial chart computed statically (zero hydration drift)
const INITIAL_CHART: NatalChartResult = parseNatalInput(
  DEFAULT_DATE,
  DEFAULT_HOUR,
  DEFAULT_MINUTE,
  DEFAULT_LOCATION
);

export function NatalChartClient() {
  const prefersReducedMotion = useReducedMotion();

  const [birthDate, setBirthDate] = useState(DEFAULT_DATE);
  const [birthHour, setBirthHour] = useState(DEFAULT_HOUR);
  const [birthMinute, setBirthMinute] = useState(DEFAULT_MINUTE);
  const [birthLocation, setBirthLocation] = useState(DEFAULT_LOCATION);
  const [lastValidDate, setLastValidDate] = useState(DEFAULT_DATE);
  const [inputError, setInputError] = useState<string | null>(null);

  const [chart, setChart] = useState<NatalChartResult>(INITIAL_CHART);
  const [activeSignIndex, setActiveSignIndex] = useState<number | null>(
    INITIAL_CHART.sunSign.index
  );
  const [activeTab, setActiveTab] = useState<ReadingTab>("personality");

  const recomputeChart = (
    dateStr: string,
    hourStr: string,
    minuteStr: string,
    locationStr: string,
    options?: { syncSunSign?: boolean; strictDate?: boolean }
  ) => {
    const valid = parseValidBirthDate(dateStr);
    if (!valid) {
      setInputError(
        "Vui lòng nhập ngày sinh hợp lệ trong khoảng từ 01/01/1900 đến 31/12/2100."
      );
      if (!options?.strictDate) {
        const nextChart = parseNatalInput(
          lastValidDate,
          hourStr,
          minuteStr,
          locationStr
        );
        setChart(nextChart);
      }
      return;
    }

    setInputError(null);
    setLastValidDate(dateStr);
    const nextChart = parseNatalInput(dateStr, hourStr, minuteStr, locationStr);
    setChart(nextChart);
    if (options?.syncSunSign) {
      setActiveSignIndex(nextChart.sunSign.index);
    }
  };

  const handleDateChange = (nextDate: string) => {
    setBirthDate(nextDate);
    recomputeChart(nextDate, birthHour, birthMinute, birthLocation, {
      syncSunSign: true,
      strictDate: true,
    });
  };

  const handleHourChange = (nextHour: string) => {
    setBirthHour(nextHour);
    recomputeChart(birthDate, nextHour, birthMinute, birthLocation);
  };

  const handleMinuteChange = (nextMinute: string) => {
    setBirthMinute(nextMinute);
    recomputeChart(birthDate, birthHour, nextMinute, birthLocation);
  };

  const handleLocationChange = (nextLocation: string) => {
    setBirthLocation(nextLocation);
    recomputeChart(birthDate, birthHour, birthMinute, nextLocation);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    recomputeChart(birthDate, birthHour, birthMinute, birthLocation, {
      syncSunSign: true,
      strictDate: true,
    });
  };

  const handleQuickLocation = (city: string) => {
    setBirthLocation(city);
    recomputeChart(birthDate, birthHour, birthMinute, city);
  };

  const bigThreeCards: {
    id: string;
    role: string;
    roleSub: string;
    glyph: string;
    accent: string;
    borderGlow: string;
    sign: ZodiacSignInfo;
    degree: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: "sun",
      role: "Cung Mặt Trời",
      roleSub: "Sun Sign • Bản thể cốt lõi",
      glyph: "☉",
      accent: "#FBBF24",
      borderGlow: "hover:border-amber-400/60",
      sign: chart.sunSign,
      degree: chart.sunDegree,
      icon: <Sun className="h-4 w-4 text-amber-300" />,
    },
    {
      id: "rising",
      role: "Cung Mọc (Ước lượng)",
      roleSub: "Rising Sign / ASC • Khí chất bên ngoài",
      glyph: "↑",
      accent: "#2DD4BF",
      borderGlow: "hover:border-teal-400/60",
      sign: chart.risingSign,
      degree: chart.risingDegree,
      icon: <Compass className="h-4 w-4 text-teal-300" />,
    },
    {
      id: "moon",
      role: "Cung Mặt Trăng (Ước lượng)",
      roleSub: "Moon Sign • Nội tâm & cảm xúc",
      glyph: "☽",
      accent: "#C084FC",
      borderGlow: "hover:border-purple-400/60",
      sign: chart.moonSignApprox,
      degree: chart.moonDegree,
      icon: <Moon className="h-4 w-4 text-purple-300" />,
    },
  ];

  const elementOrder: WesternElement[] = ["Lửa", "Đất", "Khí", "Nước"];

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* =====================================================================
          GLASSMORPHIC BIRTH DATA INPUT FORM
         ===================================================================== */}
      <section className="cosmic-glass cosmic-border-sweep rounded-2xl p-5 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            {/* Birth Date */}
            <div className="space-y-2 md:col-span-4">
              <label
                htmlFor="natal-date"
                className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#E8C574] uppercase"
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Ngày Sinh Dương Lịch</span>
              </label>
              <input
                id="natal-date"
                type="date"
                value={birthDate}
                min="1900-01-01"
                max="2100-12-31"
                onChange={(e) => handleDateChange(e.target.value)}
                aria-invalid={inputError ? true : undefined}
                required
                className="cosmic-input w-full"
              />
            </div>

            {/* Birth Time (Hour & Minute Selectors) */}
            <div className="space-y-2 md:col-span-3">
              <label
                htmlFor="natal-hour"
                className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#E8C574] uppercase"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Giờ Sinh</span>
              </label>
              <div className="flex items-center gap-2">
                <select
                  id="natal-hour"
                  aria-label="Giờ sinh"
                  value={birthHour}
                  onChange={(e) => handleHourChange(e.target.value)}
                  className="cosmic-input w-full cursor-pointer text-center"
                >
                  {HOURS_LIST.map((h) => (
                    <option key={h} value={h}>
                      {h} giờ
                    </option>
                  ))}
                </select>
                <span className="font-semibold text-[#E8C574]">:</span>
                <select
                  id="natal-minute"
                  aria-label="Phút sinh"
                  value={birthMinute}
                  onChange={(e) => handleMinuteChange(e.target.value)}
                  className="cosmic-input w-full cursor-pointer text-center"
                >
                  {MINUTES_LIST.map((m) => (
                    <option key={m} value={m}>
                      {m} phút
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Birth Location */}
            <div className="space-y-2 md:col-span-3">
              <label
                htmlFor="natal-location"
                className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#E8C574] uppercase"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Nơi Sinh</span>
              </label>
              <input
                id="natal-location"
                type="text"
                value={birthLocation}
                onChange={(e) => handleLocationChange(e.target.value)}
                placeholder="VD: Hà Nội, TP. Hồ Chí Minh..."
                className="cosmic-input w-full"
              />
            </div>

            {/* Submit CTA */}
            <div className="md:col-span-2">
              <button type="submit" className="cosmic-btn-gold w-full text-sm">
                <Orbit className="h-4 w-4" />
                <span>Lập Bản Đồ Sao</span>
              </button>
            </div>
          </div>

          {inputError ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/12 px-3.5 py-2 text-xs text-amber-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" />
              <span>{inputError}</span>
            </div>
          ) : null}

          {/* Quick Preset Location Chips & Active Coordinates Summary */}
          <div className="flex flex-col justify-between gap-3 border-t border-[#E8C574]/14 pt-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">Chọn nhanh nơi sinh:</span>
              {LOCATION_PRESETS.map((city) => {
                const isSelected =
                  birthLocation.trim().toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => handleQuickLocation(city)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                      isSelected
                        ? "border-[#E8C574]/70 bg-[#E8C574]/18 text-[#FFF2C6]"
                        : "border-[#E8C574]/22 bg-[#0B0F29]/70 text-slate-300 hover:border-[#E8C574]/50 hover:text-[#FFF2C6]"
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-[#E8C574]" />
              <span>
                Đang lập lá số:{" "}
                <strong className="text-[#F7E3A8]">{chart.birthDateStr}</strong> •{" "}
                <strong className="text-[#F7E3A8]">{chart.birthTimeStr}</strong> •{" "}
                <strong className="text-slate-200">{chart.birthLocation}</strong>
              </span>
            </div>
          </div>
        </form>
      </section>

      {/* =====================================================================
          BIG THREE COSMIC SUMMARY CARDS (Sun / Rising / Moon)
         ===================================================================== */}
      <motion.section
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="grid grid-cols-1 gap-5 md:grid-cols-3"
      >
        {bigThreeCards.map((item) => {
          const isSelectedOnWheel = activeSignIndex === item.sign.index;
          const elMeta = ELEMENT_META[item.sign.element];

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSignIndex(item.sign.index)}
              className={`cosmic-glass cosmic-glass-hover group relative cursor-pointer overflow-hidden rounded-2xl p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574] ${
                item.borderGlow
              } ${
                isSelectedOnWheel
                  ? "border-[#E8C574]/70 shadow-[0_0_32px_-8px_rgba(232,197,116,0.34)]"
                  : ""
              }`}
            >
              {/* Soft Colored Ambient Corner Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-22 blur-2xl transition-opacity duration-300 group-hover:opacity-45"
                style={{ background: item.accent }}
              />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#E8C574] uppercase">
                    {item.icon}
                    <span>{item.role}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{item.roleSub}</p>
                </div>

                {/* Glowing Zodiac Glyph Medallion */}
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border bg-[#0B0F29]/90 font-serif text-2xl transition-transform duration-300 group-hover:scale-105"
                  style={{
                    borderColor: `${item.accent}66`,
                    color: item.accent,
                    boxShadow: `inset 0 0 14px ${item.accent}33`,
                  }}
                >
                  {toTextGlyph(item.sign.symbol)}
                </div>
              </div>

              <div className="relative z-10 mt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-2xl font-bold text-[#FFF2C6]">
                    {item.sign.nameVi}
                  </h2>
                  <span
                    className="rounded-full border px-2 py-0.5 font-mono text-xs font-medium"
                    style={{
                      borderColor: `${item.accent}55`,
                      color: item.accent,
                      backgroundColor: "rgba(7, 10, 28, 0.78)",
                    }}
                  >
                    {item.glyph} {formatDegreeInSign(item.degree)}
                  </span>
                </div>
                <p className="text-xs tracking-[0.12em] text-slate-400 uppercase">
                  {item.sign.nameEn}
                </p>
              </div>

              {/* Element / Modality / Ruling Planet Metadata Pills */}
              <div className="relative z-10 mt-4 grid grid-cols-3 gap-2 border-t border-[#E8C574]/14 pt-3.5 text-[11px]">
                <div className="rounded-lg bg-[#070A1C]/70 px-2 py-1.5">
                  <span className="block text-[10px] text-slate-400">Nguyên tố</span>
                  <span className={`font-semibold ${elMeta.textClass}`}>
                    {item.sign.element}
                  </span>
                </div>
                <div className="rounded-lg bg-[#070A1C]/70 px-2 py-1.5">
                  <span className="block text-[10px] text-slate-400">Tính chất</span>
                  <span className="font-medium text-slate-200">
                    {item.sign.modality}
                  </span>
                </div>
                <div className="rounded-lg bg-[#070A1C]/70 px-2 py-1.5">
                  <span className="block text-[10px] text-slate-400">Chủ tinh</span>
                  <span className="truncate font-medium text-[#F7E3A8]">
                    {item.sign.rulingPlanet}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </motion.section>

      {/* =====================================================================
          INTERACTIVE NATAL CHART WHEEL + ELEMENTAL BALANCE PANEL
         ===================================================================== */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Luminous Interactive SVG Natal Chart Wheel */}
        <div className="cosmic-glass rounded-3xl p-5 sm:p-7 lg:col-span-7">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-[#E8C574] uppercase">
                Bản Đồ Thiên Thể Cá Nhân
              </p>
              <h2 className="font-display mt-0.5 text-xl font-semibold text-[#FFF2C6]">
                Vòng Tròn 12 Cung Hoàng Đạo & 12 Cung Địa Bàn
              </h2>
            </div>

            {/* Planet Marker Legend */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/12 px-2.5 py-0.5 text-amber-200">
                <span>☉</span>
                <span>Mặt Trời</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-purple-400/35 bg-purple-500/14 px-2.5 py-0.5 text-purple-200">
                <span>☽</span>
                <span>Mặt Trăng</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-teal-400/35 bg-teal-500/12 px-2.5 py-0.5 text-teal-200">
                <span>↑</span>
                <span>ASC</span>
              </span>
            </div>
          </div>

          <NatalChartWheelSVG
            chart={chart}
            activeSignIndex={activeSignIndex}
            onSelectSign={setActiveSignIndex}
          />

          <p className="mt-3 text-center text-xs text-slate-400">
            Di chuột hoặc chạm vào bất kỳ cung nào trên vòng tròn hoàng đạo để xem nguyên tố,
            chủ tinh và từ khóa năng lượng.
          </p>
        </div>

        {/* Right: Overview & Elemental Balance Visualization */}
        <div className="space-y-6 lg:col-span-5">
          {/* Cosmic Overview Card */}
          <div className="cosmic-glass rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#E8C574] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Tổng Quan Bản Đồ Sao</span>
              </p>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${ELEMENT_META[chart.dominantElement].badgeClass}`}
              >
                {renderElementIcon(chart.dominantElement, "h-3.5 w-3.5")}
                <span>Trội {chart.dominantElement}</span>
              </span>
            </div>

            <p className="mt-3.5 text-sm leading-7 text-slate-200/95">
              {chart.overview}
            </p>
          </div>

          {/* 4 Glowing Elemental Balance Progress Bars */}
          <div className="cosmic-glass rounded-2xl p-6">
            <div className="mb-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#E8C574] uppercase">
                Cân Bằng Tứ Nguyên Tố
              </p>
              <h3 className="font-display mt-1 text-lg font-semibold text-[#FFF2C6]">
                Tỷ Trọng Lửa • Đất • Khí • Nước
              </h3>
            </div>

            <div className="space-y-4">
              {elementOrder.map((el) => {
                const value = chart.elementBalance[el];
                const meta = ELEMENT_META[el];
                const isDominant = chart.dominantElement === el;

                return (
                  <div key={el} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className={meta.textClass}>
                          {renderElementIcon(el, "h-4 w-4")}
                        </span>
                        <span className="font-semibold text-slate-100">
                          {meta.label}
                        </span>
                        {isDominant ? (
                          <span className="rounded-full border border-[#E8C574]/45 bg-[#E8C574]/15 px-2 py-0.5 text-[10px] font-medium text-[#FFF2C6]">
                            Trội nhất
                          </span>
                        ) : null}
                      </div>
                      <span className="font-mono font-semibold text-[#F7E3A8]">
                        {value}%
                      </span>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#070A1C] ring-1 ring-white/8">
                      <motion.div
                        initial={false}
                        animate={{ width: value > 0 ? `${Math.max(4, value)}%` : "0%" }}
                        transition={{
                          duration: prefersReducedMotion ? 0.15 : 0.7,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className={`h-full rounded-full bg-gradient-to-r ${meta.barClass}`}
                        style={{ boxShadow: value > 0 ? meta.glow : "none" }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">{meta.subtitle}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          DEEP READING TABS — Personality / Career / Love
         ===================================================================== */}
      <section className="cosmic-glass overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8C574]/18 pb-5 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-[#E8C574] uppercase">
              Giải Mã Chuyên Sâu
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#FFF2C6]">
              Luận Giải Bản Thể, Sứ Mệnh & Tình Yêu
            </h2>
          </div>

          {/* Tab Navigation Pills */}
          <div
            role="tablist"
            aria-label="Các mục luận giải bản đồ sao"
            className="flex flex-wrap gap-2"
          >
            {[
              {
                id: "personality" as const,
                label: "Tính Cách Cốt Lõi",
                icon: <Sparkles className="h-4 w-4" />,
              },
              {
                id: "career" as const,
                label: "Sự Nghiệp & Sứ Mệnh",
                icon: <Briefcase className="h-4 w-4" />,
              },
              {
                id: "love" as const,
                label: "Tình Yêu & Kết Nối",
                icon: <Heart className="h-4 w-4" />,
              },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    isActive
                      ? "border-[#E8C574]/75 bg-[#E8C574]/20 text-[#FFF2C6] shadow-[0_0_22px_-6px_rgba(232,197,116,0.45)]"
                      : "border-[#E8C574]/22 bg-[#0B0F29]/70 text-slate-300 hover:border-[#E8C574]/48 hover:text-[#FFF2C6]"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "personality" ? (
            <motion.div
              key="tab-personality"
              role="tabpanel"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="mt-6 space-y-6"
            >
              <p className="text-sm leading-7 text-slate-200 sm:text-[15px]">
                {chart.personalityReading}
              </p>

              {/* Signature Traits Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium tracking-wider text-[#E8C574] uppercase">
                  Từ khóa khí chất:
                </span>
                {[
                  ...chart.sunSign.traits,
                  ...chart.risingSign.traits.slice(0, 2),
                ]
                  .filter((v, i, arr) => arr.indexOf(v) === i)
                  .map((trait) => (
                    <span
                      key={trait}
                      className="rounded-full border border-[#E8C574]/32 bg-[#0B0F29]/80 px-3 py-1 text-xs font-medium text-[#FFF2C6]"
                    >
                      {trait}
                    </span>
                  ))}
              </div>

              {/* Strengths & Challenges 2-Column Cards */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-emerald-400/22 bg-[#0B0F29]/65 p-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>Điểm Mạnh Nổi Bật ({chart.sunSign.nameVi})</span>
                  </h3>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
                    {chart.sunSign.strengths.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-purple-400/25 bg-[#0B0F29]/65 p-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-purple-200">
                    <AlertCircle className="h-4 w-4 text-purple-400" />
                    <span>Thử Thách Cần Chuyển Hóa</span>
                  </h3>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
                    {chart.sunSign.challenges.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ) : null}

          {activeTab === "career" ? (
            <motion.div
              key="tab-career"
              role="tabpanel"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="mt-6 space-y-6"
            >
              <p className="text-sm leading-7 text-slate-200 sm:text-[15px]">
                {chart.careerReading}
              </p>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[#E8C574]/26 bg-[#0B0F29]/70 p-5">
                  <p className="text-xs font-semibold tracking-wider text-[#E8C574] uppercase">
                    Cung 10 (MC) — Sự Nghiệp & Danh Vọng
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E8C574]/40 bg-[#141942] font-serif text-2xl text-[#FFF2C6]">
                      {toTextGlyph(chart.houses[9].sign.symbol)}
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#FFF2C6]">
                        {chart.houses[9].sign.nameVi} ({chart.houses[9].sign.nameEn})
                      </p>
                      <p className="text-xs text-slate-400">
                        Chủ tinh: {chart.houses[9].sign.rulingPlanet} • Nguyên tố{" "}
                        {chart.houses[9].sign.element}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {chart.houses[9].theme}.
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-400/22 bg-[#0B0F29]/70 p-5">
                  <p className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                    Cung 2 — Tài Lộc & Giá Trị Cá Nhân
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-sky-400/40 bg-[#141942] font-serif text-2xl text-sky-200">
                      {toTextGlyph(chart.houses[1].sign.symbol)}
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#FFF2C6]">
                        {chart.houses[1].sign.nameVi} ({chart.houses[1].sign.nameEn})
                      </p>
                      <p className="text-xs text-slate-400">
                        Chủ tinh: {chart.houses[1].sign.rulingPlanet} • Nguyên tố{" "}
                        {chart.houses[1].sign.element}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {chart.houses[1].theme}.
                  </p>
                </div>
              </div>
            </motion.div>
          ) : null}

          {activeTab === "love" ? (
            <motion.div
              key="tab-love"
              role="tabpanel"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="mt-6 space-y-6"
            >
              <p className="text-sm leading-7 text-slate-200 sm:text-[15px]">
                {chart.loveReading}
              </p>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-rose-400/25 bg-[#0B0F29]/70 p-5">
                  <p className="text-xs font-semibold tracking-wider text-rose-300 uppercase">
                    Cung 7 (DSC) — Hôn Nhân & Đối Tác
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-400/40 bg-[#141942] font-serif text-2xl text-rose-200">
                      {toTextGlyph(chart.houses[6].sign.symbol)}
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#FFF2C6]">
                        {chart.houses[6].sign.nameVi} ({chart.houses[6].sign.nameEn})
                      </p>
                      <p className="text-xs text-slate-400">
                        Chủ tinh: {chart.houses[6].sign.rulingPlanet} • Nguyên tố{" "}
                        {chart.houses[6].sign.element}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {chart.houses[6].theme}.
                  </p>
                </div>

                <div className="rounded-2xl border border-purple-400/25 bg-[#0B0F29]/70 p-5">
                  <p className="text-xs font-semibold tracking-wider text-purple-300 uppercase">
                    Mặt Trăng — Ngôn Ngữ Cảm Xúc
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-purple-400/40 bg-[#141942] font-serif text-2xl text-purple-200">
                      {toTextGlyph(chart.moonSignApprox.symbol)}
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#FFF2C6]">
                        {chart.moonSignApprox.nameVi} ({chart.moonSignApprox.nameEn})
                      </p>
                      <p className="text-xs text-slate-400">
                        {chart.moonSignApprox.traits.join(" • ")}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {chart.moonSignApprox.loveReading}
                  </p>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>

      {/* =====================================================================
          12 HOUSES COMPACT OVERVIEW GRID (Interactive Sync with Wheel)
         ===================================================================== */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-[#E8C574] uppercase">
              Hệ Thống Toàn Cung (Whole-Sign Houses)
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#FFF2C6]">
              Tổng Quan 12 Cung Địa Bàn
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Chạm vào từng cung địa bàn để làm sáng chòm sao tương ứng trên vòng tròn
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {chart.houses.map((h) => {
            const isActive = activeSignIndex === h.sign.index;
            const hasSun = chart.sunSign.index === h.sign.index;
            const hasMoon = chart.moonSignApprox.index === h.sign.index;
            const hasAsc = h.house === 1;
            const elMeta = ELEMENT_META[h.sign.element];

            return (
              <button
                key={h.house}
                type="button"
                onClick={() => setActiveSignIndex(h.sign.index)}
                className={`cosmic-glass cosmic-glass-hover flex cursor-pointer flex-col justify-between rounded-2xl p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574] ${
                  isActive
                    ? "border-[#E8C574]/68 bg-[#151A46]/70 shadow-[0_0_26px_-8px_rgba(232,197,116,0.34)]"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E8C574]/35 bg-[#070A1C] font-display text-xs font-bold text-[#F7E3A8]">
                        {ROMAN_NUMERALS[h.house - 1]}
                      </span>
                      <span className="text-xs font-semibold text-[#FFF2C6]">
                        {h.label}
                      </span>
                    </div>

                    <span className="font-serif text-lg text-[#E8C574]">
                      {toTextGlyph(h.sign.symbol)}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300/90">
                    {h.theme}
                  </p>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8C574]/12 pt-2.5 text-[11px]">
                  <span className="font-medium text-slate-200">
                    {h.sign.nameVi}{" "}
                    <span className={elMeta.textClass}>• {h.sign.element}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    {hasAsc ? (
                      <span className="rounded-full border border-teal-400/45 bg-teal-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-teal-200">
                        ↑ ASC
                      </span>
                    ) : null}
                    {hasSun ? (
                      <span className="rounded-full border border-amber-400/45 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                        ☉ Sun
                      </span>
                    ) : null}
                    {hasMoon ? (
                      <span className="rounded-full border border-purple-400/45 bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-purple-200">
                        ☽ Moon
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default NatalChartClient;
