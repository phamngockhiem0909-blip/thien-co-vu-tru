"use client";

import type React from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  Droplets,
  Flame,
  Gem,
  Heart,
  HeartHandshake,
  Leaf,
  Mountain,
  Scale,
  ShieldAlert,
  Sparkles,
  Stars,
  Users,
} from "lucide-react";
import {
  calculateCareerAndLove,
  type CompatibilityAnalysis,
  type ElementType,
} from "@/lib/astrology";

const MIN_YEAR = 1930;
const MAX_YEAR = 2030;
const MIN_PARTNER_YEAR = 1940;
const MAX_PARTNER_YEAR = 2030;
const DEFAULT_REFERENCE_YEAR = 2026;

const YEARS_DESC: number[] = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, idx) => MAX_YEAR - idx
);

const MONTHS: number[] = Array.from({ length: 12 }, (_, idx) => idx + 1);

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

interface ElementBadgeStyle {
  accentHex: string;
  glowRgba: string;
  badgeClasses: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ELEMENT_STYLES: Record<ElementType, ElementBadgeStyle> = {
  Kim: {
    accentHex: "#F5D78E",
    glowRgba: "rgba(232, 197, 116, 0.35)",
    badgeClasses: "border-[#E8C574]/40 bg-[#E8C574]/12 text-[#FFF2C6]",
    icon: Gem,
  },
  Mộc: {
    accentHex: "#34D399",
    glowRgba: "rgba(16, 185, 129, 0.35)",
    badgeClasses: "border-emerald-400/40 bg-emerald-500/12 text-emerald-200",
    icon: Leaf,
  },
  Thủy: {
    accentHex: "#38BDF8",
    glowRgba: "rgba(56, 189, 248, 0.35)",
    badgeClasses: "border-sky-400/40 bg-sky-500/12 text-sky-200",
    icon: Droplets,
  },
  Hỏa: {
    accentHex: "#FB923C",
    glowRgba: "rgba(249, 115, 22, 0.35)",
    badgeClasses: "border-orange-400/40 bg-orange-500/12 text-orange-200",
    icon: Flame,
  },
  Thổ: {
    accentHex: "#F59E0B",
    glowRgba: "rgba(245, 158, 11, 0.35)",
    badgeClasses: "border-amber-400/40 bg-amber-500/12 text-amber-200",
    icon: Mountain,
  },
};

type FactorTone = "positive" | "neutral" | "caution";

interface CompatibilityFactorItem {
  id: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  score: number;
  detail: string;
  tone: FactorTone;
  icon: React.ComponentType<{ className?: string }>;
}

const TONE_STYLES: Record<
  FactorTone,
  {
    cardBorder: string;
    badge: string;
    scorePill: string;
    iconBox: string;
    bar: string;
  }
> = {
  positive: {
    cardBorder: "border-emerald-400/28 hover:border-emerald-400/50",
    badge: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
    scorePill: "border-[#E8C574]/40 bg-[#E8C574]/14 text-[#FFF2C6]",
    iconBox: "border-emerald-400/35 bg-emerald-500/12 text-emerald-300",
    bar: "from-emerald-400 to-[#E8C574]",
  },
  neutral: {
    cardBorder: "border-[#E8C574]/22 hover:border-[#E8C574]/45",
    badge: "border-sky-400/30 bg-sky-500/12 text-sky-200",
    scorePill: "border-slate-500/40 bg-slate-800/70 text-slate-200",
    iconBox: "border-[#E8C574]/30 bg-[#E8C574]/10 text-[#F7E3A8]",
    bar: "from-sky-400 to-[#A855F7]",
  },
  caution: {
    cardBorder: "border-rose-400/28 hover:border-rose-400/50",
    badge: "border-rose-400/35 bg-rose-500/12 text-rose-200",
    scorePill: "border-rose-400/35 bg-rose-500/15 text-rose-200",
    iconBox: "border-rose-400/35 bg-rose-500/12 text-rose-300",
    bar: "from-rose-400 to-amber-400",
  },
};

function buildCompatibilityFactors(
  compat: CompatibilityAnalysis
): CompatibilityFactorItem[] {
  const tuHanhXungTone: FactorTone = !compat.tuHanhXungStatus.matched
    ? "positive"
    : "caution";

  const nguHanhTone: FactorTone =
    compat.nguHanhStatus.relation === "Tương Sinh"
      ? "positive"
      : compat.nguHanhStatus.relation === "Bình Hòa"
        ? "neutral"
        : "caution";

  const thienCanTone: FactorTone =
    compat.thienCanStatus.score >= 18
      ? "positive"
      : compat.thienCanStatus.score >= 12
        ? "neutral"
        : "caution";

  return [
    {
      id: "tam-hop",
      title: "Tam Hợp",
      subtitle: "Bộ 3 Địa Chi đồng khí tương cầu",
      statusLabel: compat.tamHopStatus.label,
      score: compat.tamHopStatus.score,
      detail: compat.tamHopStatus.detail,
      tone: compat.tamHopStatus.matched ? "positive" : "neutral",
      icon: Stars,
    },
    {
      id: "nhi-hop",
      title: "Nhị Hợp",
      subtitle: "Lục Hợp Địa Chi gắn kết nhân duyên",
      statusLabel: compat.nhiHopStatus.label,
      score: compat.nhiHopStatus.score,
      detail: compat.nhiHopStatus.detail,
      tone: compat.nhiHopStatus.matched ? "positive" : "neutral",
      icon: HeartHandshake,
    },
    {
      id: "tu-hanh-xung",
      title: "Tứ Hành Xung",
      subtitle: "Đánh giá xung khắc Địa Chi",
      statusLabel: compat.tuHanhXungStatus.label,
      score: compat.tuHanhXungStatus.score,
      detail: compat.tuHanhXungStatus.detail,
      tone: tuHanhXungTone,
      icon: ShieldAlert,
    },
    {
      id: "ngu-hanh",
      title: "Ngũ Hành",
      subtitle: "Tương Sinh · Bình Hòa · Tương Khắc",
      statusLabel: compat.nguHanhStatus.relation,
      score: compat.nguHanhStatus.score,
      detail: compat.nguHanhStatus.detail,
      tone: nguHanhTone,
      icon: Scale,
    },
    {
      id: "thien-can",
      title: "Thiên Can",
      subtitle: "Hòa hợp tư duy & định hướng sống",
      statusLabel: compat.thienCanStatus.label,
      score: compat.thienCanStatus.score,
      detail: compat.thienCanStatus.detail,
      tone: thienCanTone,
      icon: Sparkles,
    },
  ];
}

function getScoreTierBadge(score: number): string {
  if (score >= 85) {
    return "border-emerald-400/45 bg-emerald-500/15 text-emerald-200";
  }
  if (score >= 72) {
    return "border-[#E8C574]/50 bg-[#E8C574]/15 text-[#FFF2C6]";
  }
  if (score >= 56) {
    return "border-violet-400/45 bg-violet-500/15 text-violet-200";
  }
  return "border-rose-400/45 bg-rose-500/15 text-rose-200";
}

function CompatibilityGauge({
  score,
  prefersReducedMotion,
}: {
  score: number;
  prefersReducedMotion: boolean | null;
}) {
  const uniquePrefix = useId().replace(/:/g, "");
  const gradientId = `compat-grad-${uniquePrefix}`;
  const glowId = `compat-glow-${uniquePrefix}`;

  const clampedScore = Math.max(0, Math.min(100, score));
  const size = 216;
  const strokeWidth = 12;
  const radius = (size - strokeWidth * 2 - 20) / 2;
  const circumference = Number((2 * Math.PI * radius).toFixed(2));
  const targetOffset = Number((circumference * (1 - clampedScore / 100)).toFixed(2));

  const ticks = Array.from({ length: 12 }, (_, idx) => idx * 30);

  return (
    <div className="relative flex h-[216px] w-[216px] shrink-0 items-center justify-center">
      {/* Ambient Rose-Violet & Gold Glow */}
      <div
        aria-hidden="true"
        className="animate-pulse-aura pointer-events-none absolute inset-5 rounded-full bg-gradient-to-tr from-[#E8C574]/26 via-pink-500/20 to-[#A855F7]/28 blur-2xl"
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="relative z-10 overflow-visible"
        role="img"
        aria-label={`Điểm độ hợp đôi ${clampedScore} trên 100 điểm`}
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#FFF2C6" />
            <stop offset="38%" stopColor="#E8C574" />
            <stop offset="72%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
          <filter
            id={glowId}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer Decorative 12-Zodiac Celestial Ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius + 14}
          fill="none"
          stroke="rgba(232, 197, 116, 0.2)"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {ticks.map((deg) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          const x1 = Number((size / 2 + (radius + 11) * Math.cos(rad)).toFixed(2));
          const y1 = Number((size / 2 + (radius + 11) * Math.sin(rad)).toFixed(2));
          const x2 = Number((size / 2 + (radius + 16) * Math.cos(rad)).toFixed(2));
          const y2 = Number((size / 2 + (radius + 16) * Math.sin(rad)).toFixed(2));
          return (
            <line
              key={deg}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="rgba(247, 227, 168, 0.35)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          );
        })}

        {/* Track Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(7, 10, 31, 0.78)"
          stroke="rgba(232, 197, 116, 0.14)"
          strokeWidth={strokeWidth}
        />

        {/* Animated Progress Arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          filter={`url(#${glowId})`}
          initial={
            prefersReducedMotion
              ? { strokeDashoffset: targetOffset }
              : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset: targetOffset }}
          transition={{
            duration: prefersReducedMotion ? 0 : 1.15,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </svg>

      {/* Center Numeric Score */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
        <span className="text-[10px] font-semibold tracking-[0.22em] text-[#E8C574]/85 uppercase">
          Độ Hợp Đôi
        </span>
        <span className="font-display text-gold-gradient mt-0.5 text-5xl leading-none font-bold">
          {clampedScore}
        </span>
        <span className="mt-1 text-xs font-medium text-slate-400">
          / 100 điểm
        </span>
      </div>
    </div>
  );
}

interface CareerLoveFormState {
  year: number;
  month: number;
  day: number;
  gender: "nam" | "nu";
  compareEnabled: boolean;
  partnerYearInput: string;
}

interface SubmittedCareerLoveState {
  year: number;
  month: number;
  day: number;
  gender: "nam" | "nu";
  partnerBirthYear?: number;
}

const INITIAL_FORM: CareerLoveFormState = {
  year: 1996,
  month: 4,
  day: 12,
  gender: "nu",
  compareEnabled: true,
  partnerYearInput: "1998",
};

const INITIAL_SUBMITTED: SubmittedCareerLoveState = {
  year: 1996,
  month: 4,
  day: 12,
  gender: "nu",
  partnerBirthYear: 1998,
};

export function CareerLoveClient() {
  const prefersReducedMotion = useReducedMotion();
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const partnerInputRef = useRef<HTMLInputElement | null>(null);

  const [formState, setFormState] = useState<CareerLoveFormState>(INITIAL_FORM);
  const [submittedState, setSubmittedState] =
    useState<SubmittedCareerLoveState>(INITIAL_SUBMITTED);
  const [partnerError, setPartnerError] = useState<string | null>(null);
  const [submissionCount, setSubmissionCount] = useState<number>(0);

  // Hydration-safe current year captured strictly inside useEffect
  const [referenceYear, setReferenceYear] = useState<number>(
    DEFAULT_REFERENCE_YEAR
  );

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const currentYear = new Date().getFullYear();
      if (currentYear >= 2000 && currentYear <= 2100) {
        setReferenceYear(currentYear);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const daysInSelectedMonth = useMemo(() => {
    const count = getDaysInSolarMonth(formState.year, formState.month);
    return Array.from({ length: count }, (_, idx) => idx + 1);
  }, [formState.year, formState.month]);

  const trimmedPartnerInput = formState.partnerYearInput.trim();
  const effectiveDraftPartnerYear =
    formState.compareEnabled && /^\d{4}$/.test(trimmedPartnerInput)
      ? Number.parseInt(trimmedPartnerInput, 10)
      : undefined;

  const hasPendingChanges =
    formState.year !== submittedState.year ||
    formState.month !== submittedState.month ||
    formState.day !== submittedState.day ||
    formState.gender !== submittedState.gender ||
    (formState.compareEnabled &&
      trimmedPartnerInput.length > 0 &&
      effectiveDraftPartnerYear === undefined) ||
    effectiveDraftPartnerYear !== submittedState.partnerBirthYear;

  const result = useMemo(
    () =>
      calculateCareerAndLove({
        year: submittedState.year,
        month: submittedState.month,
        day: submittedState.day,
        gender: submittedState.gender,
        partnerBirthYear: submittedState.partnerBirthYear,
        referenceYear,
      }),
    [submittedState, referenceYear]
  );

  const selfElementStyle = ELEMENT_STYLES[result.profile.element];
  const SelfElementIcon = selfElementStyle.icon;

  const partnerElementStyle = result.compatibility
    ? ELEMENT_STYLES[result.compatibility.partnerProfile.element]
    : null;
  const PartnerElementIcon = partnerElementStyle?.icon ?? Sparkles;

  const compatibilityFactors = useMemo(
    () =>
      result.compatibility
        ? buildCompatibilityFactors(result.compatibility)
        : [],
    [result.compatibility]
  );

  const handleYearChange = (newYear: number) => {
    setFormState((prev) => {
      const maxDay = getDaysInSolarMonth(newYear, prev.month);
      return {
        ...prev,
        year: newYear,
        day: Math.min(prev.day, maxDay),
      };
    });
  };

  const handleMonthChange = (newMonth: number) => {
    setFormState((prev) => {
      const maxDay = getDaysInSolarMonth(prev.year, newMonth);
      return {
        ...prev,
        month: newMonth,
        day: Math.min(prev.day, maxDay),
      };
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    let resolvedPartnerYear: number | undefined;
    if (formState.compareEnabled) {
      const trimmed = formState.partnerYearInput.trim();
      if (trimmed.length > 0) {
        if (!/^\d{4}$/.test(trimmed)) {
          setPartnerError(
            `Vui lòng nhập năm sinh hợp lệ gồm 4 chữ số trong khoảng ${MIN_PARTNER_YEAR} – ${MAX_PARTNER_YEAR}.`
          );
          return;
        }
        const parsed = Number.parseInt(trimmed, 10);
        if (
          !Number.isFinite(parsed) ||
          parsed < MIN_PARTNER_YEAR ||
          parsed > MAX_PARTNER_YEAR
        ) {
          setPartnerError(
            `Vui lòng nhập năm sinh người ấy trong khoảng ${MIN_PARTNER_YEAR} – ${MAX_PARTNER_YEAR}.`
          );
          return;
        }
        resolvedPartnerYear = parsed;
      }
    }

    setPartnerError(null);
    const clampedDay = Math.min(
      formState.day,
      getDaysInSolarMonth(formState.year, formState.month)
    );

    setSubmittedState({
      year: formState.year,
      month: formState.month,
      day: clampedDay,
      gender: formState.gender,
      partnerBirthYear: resolvedPartnerYear,
    });
    setSubmissionCount((prev) => prev + 1);

    resultsRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  };

  const handleQuickEnablePartner = () => {
    setPartnerError(null);
    setFormState((prev) => ({
      ...prev,
      compareEnabled: true,
      partnerYearInput: prev.partnerYearInput.trim() || "1998",
    }));
    window.requestAnimationFrame(() => {
      partnerInputRef.current?.focus();
      partnerInputRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
    });
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Sleek Glassmorphic Input Form */}
      <section aria-labelledby="career-love-form-heading">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="cosmic-glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-60 w-60 rounded-full bg-pink-500/14 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-60 w-60 rounded-full bg-[#E8C574]/12 blur-3xl"
          />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8C574]/15 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8C574]/30 bg-[#E8C574]/10 text-[#F7E3A8]">
                  <HeartHandshake className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="career-love-form-heading"
                    className="font-display text-lg font-semibold text-[#F7E3A8] sm:text-xl"
                  >
                    Thiết Lập Luận Giải Công Danh & Nhân Duyên
                  </h2>
                  <p className="text-xs text-slate-400">
                    Nhập ngày sinh của bạn và tùy chọn năm sinh người ấy để chấm điểm hợp đôi
                  </p>
                </div>
              </div>
              {hasPendingChanges ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/35 bg-[#E8C574]/10 px-3 py-1 text-xs font-medium text-[#F7E3A8]">
                  <Sparkles className="h-3 w-3" />
                  <span>Nhấn Luận Giải để cập nhật</span>
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Ngày sinh Dương lịch */}
              <div className="lg:col-span-7">
                <span className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-slate-200 uppercase">
                  <Calendar className="h-3.5 w-3.5 text-[#E8C574]" />
                  <span>Ngày sinh Dương lịch của bạn</span>
                </span>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <div>
                    <label htmlFor="career-day" className="sr-only">
                      Ngày sinh
                    </label>
                    <select
                      id="career-day"
                      value={formState.day}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          day: Number(e.target.value),
                        }))
                      }
                      className="cosmic-input w-full"
                    >
                      {daysInSelectedMonth.map((d) => (
                        <option key={d} value={d}>
                          Ngày {String(d).padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="career-month" className="sr-only">
                      Tháng sinh
                    </label>
                    <select
                      id="career-month"
                      value={formState.month}
                      onChange={(e) => handleMonthChange(Number(e.target.value))}
                      className="cosmic-input w-full"
                    >
                      {MONTHS.map((m) => (
                        <option key={m} value={m}>
                          Tháng {String(m).padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="career-year" className="sr-only">
                      Năm sinh
                    </label>
                    <select
                      id="career-year"
                      value={formState.year}
                      onChange={(e) => handleYearChange(Number(e.target.value))}
                      className="cosmic-input w-full"
                    >
                      {YEARS_DESC.map((y) => (
                        <option key={y} value={y}>
                          Năm {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Giới tính segmented pill */}
              <div className="lg:col-span-5">
                <span
                  id="career-gender-label"
                  className="mb-2 block text-xs font-medium tracking-wide text-slate-200 uppercase"
                >
                  Giới tính
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="career-gender-label"
                  className="grid grid-cols-2 rounded-xl border border-[#E8C574]/25 bg-[#080B1E]/85 p-1"
                >
                  {(
                    [
                      { value: "nam", label: "Nam" },
                      { value: "nu", label: "Nữ" },
                    ] as const
                  ).map((option) => {
                    const active = formState.gender === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            gender: option.value,
                          }))
                        }
                        className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                          active
                            ? "bg-gradient-to-r from-[#E8C574]/28 via-[#F7E3A8]/22 to-[#A855F7]/24 text-[#FFF2C6] shadow-[inset_0_0_0_1px_rgba(232,197,116,0.55),0_0_16px_-4px_rgba(232,197,116,0.35)]"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Optional Couple Compatibility Toggle & Partner Birth Year */}
            <div className="rounded-2xl border border-[#E8C574]/20 bg-[#080B20]/68 p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-pink-400/30 bg-pink-500/12 text-pink-300">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-slate-100">
                      So sánh độ hợp đôi với người ấy
                    </span>
                    <span className="block text-xs text-slate-400">
                      Tùy chọn · Chấm điểm thang 100 theo Tam Hợp, Nhị Hợp, Tứ Hành Xung, Ngũ Hành & Thiên Can
                    </span>
                  </div>
                </div>

                {/* Accessible Switch Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={formState.compareEnabled}
                  aria-label="So sánh độ hợp đôi với người ấy"
                  onClick={() => {
                    setPartnerError(null);
                    setFormState((prev) => ({
                      ...prev,
                      compareEnabled: !prev.compareEnabled,
                    }));
                  }}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-250 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/80 ${
                    formState.compareEnabled
                      ? "border-[#E8C574]/60 bg-gradient-to-r from-[#E8C574]/55 to-[#A855F7]/65"
                      : "border-slate-600/70 bg-slate-800/80"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-[#FFF2C6] shadow transition-transform duration-250 ${
                      formState.compareEnabled
                        ? "translate-x-6"
                        : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {formState.compareEnabled ? (
                  <motion.div
                    key="partner-year-input"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, height: 0 }
                    }
                    animate={{ opacity: 1, height: "auto" }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, height: 0 }
                    }
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 grid grid-cols-1 items-end gap-4 border-t border-[#E8C574]/12 pt-4 sm:grid-cols-12">
                      <div className="sm:col-span-6 lg:col-span-5">
                        <label
                          htmlFor="partner-birth-year"
                          className="mb-1.5 block text-xs font-medium tracking-wide text-[#F7E3A8] uppercase"
                        >
                          Năm sinh người thứ hai ({MIN_PARTNER_YEAR}–{MAX_PARTNER_YEAR})
                        </label>
                        <input
                          ref={partnerInputRef}
                          id="partner-birth-year"
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          aria-invalid={partnerError ? true : undefined}
                          value={formState.partnerYearInput}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setFormState((prev) => ({
                              ...prev,
                              partnerYearInput: raw,
                            }));
                            const trimmed = raw.trim();
                            if (trimmed.length === 0) {
                              setPartnerError(null);
                            } else if (!/^\d*$/.test(trimmed)) {
                              setPartnerError(
                                `Vui lòng chỉ nhập chữ số năm sinh trong khoảng ${MIN_PARTNER_YEAR} – ${MAX_PARTNER_YEAR}.`
                              );
                            } else if (trimmed.length === 4) {
                              const parsed = Number.parseInt(trimmed, 10);
                              if (
                                parsed < MIN_PARTNER_YEAR ||
                                parsed > MAX_PARTNER_YEAR
                              ) {
                                setPartnerError(
                                  `Vui lòng nhập năm sinh người ấy trong khoảng ${MIN_PARTNER_YEAR} – ${MAX_PARTNER_YEAR}.`
                                );
                              } else {
                                setPartnerError(null);
                              }
                            } else {
                              setPartnerError(null);
                            }
                          }}
                          placeholder="VD: 1998 (để trống nếu chỉ xem cá nhân)"
                          className="cosmic-input w-full"
                        />
                      </div>

                      <div className="sm:col-span-6 lg:col-span-7">
                        <p className="text-xs leading-relaxed text-slate-400">
                          Nhập năm sinh Dương lịch của đối phương (từ {MIN_PARTNER_YEAR} đến {MAX_PARTNER_YEAR}) để kích hoạt bảng phân tích duyên số chi tiết.
                        </p>
                      </div>
                    </div>

                    {partnerError ? (
                      <p
                        role="alert"
                        className="mt-3 flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/12 px-3.5 py-2 text-xs font-medium text-rose-200"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{partnerError}</span>
                      </p>
                    ) : null}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Submit CTA */}
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="submit"
                className="cosmic-btn-gold w-full py-3 text-sm sm:w-auto sm:min-w-[280px] sm:text-[15px]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Luận Giải Sự Nghiệp & Tình Duyên</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Results Container */}
      <div ref={resultsRef} aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${submissionCount}-${submittedState.year}-${submittedState.month}-${submittedState.day}-${submittedState.gender}-${submittedState.partnerBirthYear ?? "solo"}`}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 18, scale: 0.99 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 sm:space-y-8"
          >
            {/* 1. Compact User Mệnh Banner */}
            <section className="cosmic-glass relative overflow-hidden rounded-2xl p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full opacity-35 blur-3xl"
                style={{ backgroundColor: selfElementStyle.accentHex }}
              />
              <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="flex items-center gap-4">
                  <div
                    className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border bg-[#070B22]/90"
                    style={{
                      borderColor: `color-mix(in srgb, ${selfElementStyle.accentHex} 50%, transparent)`,
                      color: selfElementStyle.accentHex,
                      boxShadow: `inset 0 0 16px ${selfElementStyle.glowRgba}`,
                    }}
                  >
                    <SelfElementIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${selfElementStyle.badgeClasses}`}
                      >
                        Hành {result.profile.element}
                      </span>
                      <span className="text-xs text-slate-400">
                        {result.profile.gender === "nam"
                          ? "Nam Mệnh"
                          : "Nữ Mệnh"}{" "}
                        · {result.profile.solarDateStr} ·{" "}
                        {result.profile.lunarDateStr}
                      </span>
                    </div>
                    <h3 className="font-display text-gold-gradient mt-1 text-xl font-bold sm:text-2xl">
                      {result.profile.naYin}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8C574]/25 bg-[#080B1F]/80 px-3 py-1.5 font-medium text-[#F7E3A8]">
                    <Stars className="h-3.5 w-3.5 text-[#E8C574]" />
                    <span>
                      Năm {result.profile.yearGanZhi} — Tuổi{" "}
                      {result.profile.zodiacAnimal}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/25 bg-violet-950/35 px-3 py-1.5 text-violet-200">
                    <Compass className="h-3.5 w-3.5 text-violet-300" />
                    <span>Cung {result.profile.cungMenh}</span>
                  </span>
                </div>
              </div>
            </section>

            {/* 2. Two-Column Cosmic Insight Cards: Career & Love */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Column 1: Định Hướng Sự Nghiệp */}
              <article className="cosmic-glass cosmic-border-sweep relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[#E8C574]/12 blur-3xl"
                />

                <div className="relative z-10 space-y-6">
                  {/* Card Header */}
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E8C574]/40 bg-[#E8C574]/12 text-[#F7E3A8] shadow-[0_0_20px_-6px_rgba(232,197,116,0.45)]">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.2em] text-[#E8C574] uppercase">
                        Công Danh & Tài Lộc
                      </p>
                      <h3 className="font-display mt-0.5 text-2xl font-bold text-[#F7E3A8]">
                        Định Hướng Sự Nghiệp
                      </h3>
                    </div>
                  </div>

                  {/* Element Career Role Badge */}
                  <div className="rounded-2xl border border-[#E8C574]/30 bg-gradient-to-r from-[#E8C574]/14 via-[#0E1334]/80 to-transparent px-4 py-3">
                    <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#E8C574]/85 uppercase">
                      Vai Trò Năng Lượng Bản Mệnh
                    </span>
                    <p className="mt-1 text-sm font-semibold text-[#FFF2C6]">
                      {result.careerOrientation.elementRole}
                    </p>
                  </div>

                  {/* Ngành Nghề & Lĩnh Vực Lý Tưởng */}
                  <div>
                    <h4 className="mb-3 text-xs font-semibold tracking-[0.16em] text-slate-300 uppercase">
                      Ngành Nghề & Lĩnh Vực Lý Tưởng
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {result.careerOrientation.idealFields.map((field) => (
                        <span
                          key={field}
                          className="inline-flex items-center rounded-full border border-[#E8C574]/38 bg-[#090D26]/85 px-3.5 py-1.5 text-xs font-medium text-[#F7E3A8] shadow-[inset_0_1px_0_rgba(247,227,168,0.16)] sm:text-[13px]"
                        >
                          {field}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Điểm Mạnh Cốt Lõi */}
                  <div>
                    <h4 className="mb-3 text-xs font-semibold tracking-[0.16em] text-emerald-200 uppercase">
                      Điểm Mạnh Cốt Lõi
                    </h4>
                    <ul className="space-y-2.5">
                      {result.careerOrientation.strengths.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200/92"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Thử Thách Cần Lưu Ý */}
                  <div className="rounded-2xl border border-amber-400/22 bg-amber-950/15 p-4">
                    <h4 className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-amber-200 uppercase">
                      <AlertCircle className="h-3.5 w-3.5 text-amber-300" />
                      <span>Thử Thách Cần Lưu Ý</span>
                    </h4>
                    <ul className="space-y-2">
                      {result.careerOrientation.watchOuts.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-sm leading-relaxed text-slate-300"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300/80"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Lời Khuyên Vàng Cho Công Danh */}
                <div className="relative z-10 mt-6 rounded-2xl border border-[#E8C574]/35 bg-gradient-to-br from-[#E8C574]/14 via-[#11153A]/75 to-transparent p-4 sm:p-5">
                  <div className="mb-1.5 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#F7E3A8]" />
                    <h4 className="text-xs font-semibold tracking-[0.16em] text-[#FFF2C6] uppercase">
                      Lời Khuyên Vàng Cho Công Danh
                    </h4>
                  </div>
                  <p className="text-sm leading-relaxed text-[#FFF2C6]/90">
                    {result.careerOrientation.goldenAdvice}
                  </p>
                </div>
              </article>

              {/* Column 2: Đường Tình Duyên */}
              <article className="cosmic-glass cosmic-border-sweep relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-pink-500/15 blur-3xl"
                />

                <div className="relative z-10 space-y-6">
                  {/* Card Header */}
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-pink-400/40 bg-pink-500/14 text-pink-200 shadow-[0_0_20px_-6px_rgba(244,114,182,0.45)]">
                      <Heart className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.2em] text-pink-300 uppercase">
                        Nhân Duyên & Cảm Xúc
                      </p>
                      <h3 className="font-display mt-0.5 text-2xl font-bold text-[#F7E3A8]">
                        Đường Tình Duyên
                      </h3>
                    </div>
                  </div>

                  {/* Romantic Energy Header */}
                  <div className="rounded-2xl border border-pink-400/30 bg-gradient-to-r from-pink-500/15 via-violet-500/12 to-transparent px-4 py-3">
                    <span className="block text-[10px] font-semibold tracking-[0.18em] text-pink-200/90 uppercase">
                      Tần Số Lãng Mạn Bản Mệnh
                    </span>
                    <p className="mt-1 text-sm font-semibold text-pink-100">
                      {result.loveOrientation.romanticEnergy}
                    </p>
                  </div>

                  {/* Phong Cách Yêu */}
                  <div className="rounded-2xl border border-slate-700/50 bg-[#070B22]/65 p-4 sm:p-5">
                    <h4 className="mb-2 text-xs font-semibold tracking-[0.16em] text-[#E8C574] uppercase">
                      Phong Cách Yêu
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-200/92 sm:text-[15px] sm:leading-7">
                      {result.loveOrientation.loveStyle}
                    </p>
                  </div>

                  {/* Mẫu Người Đồng Hành Lý Tưởng */}
                  <div>
                    <h4 className="mb-3 text-xs font-semibold tracking-[0.16em] text-pink-200 uppercase">
                      Mẫu Người Đồng Hành Lý Tưởng
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {result.loveOrientation.idealPartnerTraits.map(
                        (trait) => (
                          <span
                            key={trait}
                            className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/32 bg-pink-500/10 px-3.5 py-1.5 text-xs font-medium text-pink-100 sm:text-[13px]"
                          >
                            <Sparkles className="h-3 w-3 shrink-0 text-pink-300" />
                            <span>{trait}</span>
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Bí Quyết Giữ Lửa & Hài Hòa */}
                <div className="relative z-10 mt-6 rounded-2xl border border-violet-400/35 bg-gradient-to-br from-pink-500/12 via-violet-950/55 to-transparent p-4 sm:p-5">
                  <div className="mb-1.5 flex items-center gap-2">
                    <HeartHandshake className="h-4 w-4 text-pink-300" />
                    <h4 className="text-xs font-semibold tracking-[0.16em] text-pink-100 uppercase">
                      Bí Quyết Giữ Lửa & Hài Hòa
                    </h4>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200/92">
                    {result.loveOrientation.relationshipAdvice}
                  </p>
                </div>
              </article>
            </section>

            {/* 3. Độ Hợp Đôi (Couple Compatibility Section) */}
            {result.compatibility && partnerElementStyle ? (
              <section
                aria-labelledby="compatibility-heading"
                className="space-y-6"
              >
                {/* Compatibility Gauge & Couple Comparison Hero */}
                <div className="cosmic-glass cosmic-border-sweep relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#E8C574]/14 via-pink-500/16 to-[#A855F7]/18 blur-3xl"
                  />

                  <div className="relative z-10">
                    <div className="mb-8 text-center">
                      <p className="text-xs font-medium tracking-[0.22em] text-[#E8C574] uppercase">
                        Chấm Điểm Nhân Duyên Đông Phương
                      </p>
                      <h3
                        id="compatibility-heading"
                        className="font-display text-gold-gradient mt-1.5 text-2xl font-bold sm:text-3xl"
                      >
                        Độ Hợp Đôi Theo Can Chi & Ngũ Hành
                      </h3>
                    </div>

                    {/* Side-by-Side Mini Profiles + Center Animated SVG Gauge */}
                    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-8">
                      {/* Left Mini Profile: Bạn */}
                      <div className="rounded-2xl border border-[#E8C574]/26 bg-[#080C24]/80 p-5 text-center lg:text-right">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C574]/30 bg-[#E8C574]/10 px-3 py-1 text-xs font-semibold text-[#FFF2C6]">
                          <SelfElementIcon className="h-3.5 w-3.5" />
                          <span>Bạn · Hành {result.profile.element}</span>
                        </div>
                        <h4 className="font-display mt-3 text-xl font-bold text-[#F7E3A8]">
                          {result.profile.naYin}
                        </h4>
                        <p className="mt-1 text-sm font-medium text-slate-200">
                          Năm {result.profile.yearGanZhi} — Tuổi{" "}
                          {result.profile.zodiacAnimal}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-400">
                          {result.profile.gender === "nam"
                            ? "Nam Mệnh"
                            : "Nữ Mệnh"}{" "}
                          · Sinh ngày {result.profile.solarDateStr}
                        </p>
                      </div>

                      {/* Center Gauge + Verdict Badge */}
                      <div className="flex flex-col items-center">
                        <CompatibilityGauge
                          score={result.compatibility.totalScore}
                          prefersReducedMotion={prefersReducedMotion}
                        />
                        <div
                          className={`mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-center text-xs font-semibold sm:text-sm ${getScoreTierBadge(
                            result.compatibility.totalScore
                          )}`}
                        >
                          <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          <span>{result.compatibility.ratingLabel}</span>
                        </div>
                      </div>

                      {/* Right Mini Profile: Người ấy */}
                      <div className="rounded-2xl border border-pink-400/26 bg-[#080C24]/80 p-5 text-center lg:text-left">
                        <div
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${partnerElementStyle.badgeClasses}`}
                        >
                          <PartnerElementIcon className="h-3.5 w-3.5" />
                          <span>
                            Người ấy · Hành{" "}
                            {result.compatibility.partnerProfile.element}
                          </span>
                        </div>
                        <h4 className="font-display mt-3 text-xl font-bold text-[#F7E3A8]">
                          {result.compatibility.partnerProfile.naYin}
                        </h4>
                        <p className="mt-1 text-sm font-medium text-slate-200">
                          Năm {result.compatibility.partnerProfile.yearGanZhi} —
                          Tuổi{" "}
                          {result.compatibility.partnerProfile.zodiacAnimal}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-400">
                          {result.compatibility.partnerProfile.gender === "nam"
                            ? "Nam Mệnh"
                            : "Nữ Mệnh"}{" "}
                          · Năm sinh {submittedState.partnerBirthYear}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5 Structured Compatibility Factor Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
                  {compatibilityFactors.map((factor, idx) => {
                    const toneStyle = TONE_STYLES[factor.tone];
                    const FactorIcon = factor.icon;
                    const colSpanClass =
                      idx < 3 ? "lg:col-span-2" : "lg:col-span-3";
                    const formattedScore =
                      factor.score > 0
                        ? `+${factor.score} điểm`
                        : `${factor.score} điểm`;

                    return (
                      <motion.article
                        key={factor.id}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 14 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.4,
                          delay: prefersReducedMotion ? 0 : idx * 0.06,
                        }}
                        className={`cosmic-glass flex flex-col justify-between rounded-2xl border p-5 transition-colors duration-300 ${toneStyle.cardBorder} ${colSpanClass}`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${toneStyle.iconBox}`}
                              >
                                <FactorIcon className="h-4 w-4" />
                              </div>
                              <div>
                                <h4 className="font-display text-lg font-semibold text-[#F7E3A8]">
                                  {factor.title}
                                </h4>
                                <p className="text-[11px] text-slate-400">
                                  {factor.subtitle}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${toneStyle.scorePill}`}
                            >
                              {formattedScore}
                            </span>
                          </div>

                          <div className="mt-3.5">
                            <span
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${toneStyle.badge}`}
                            >
                              {factor.statusLabel}
                            </span>
                          </div>

                          <p className="mt-3 text-sm leading-relaxed text-slate-300/92">
                            {factor.detail}
                          </p>
                        </div>

                        {/* Subtle Sentiment Bar */}
                        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-slate-800/80">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${toneStyle.bar}`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(24, Math.abs(factor.score) * 3)
                              )}%`,
                            }}
                          />
                        </div>
                      </motion.article>
                    );
                  })}
                </div>

                {/* Overall Relationship Advice Callout */}
                <div className="cosmic-glass rounded-3xl border border-[#E8C574]/32 bg-gradient-to-r from-[#E8C574]/10 via-[#151034]/80 to-pink-500/10 p-6 sm:p-7">
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E8C574]/40 bg-[#E8C574]/14 text-[#FFF2C6]">
                      <HeartHandshake className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-display text-lg font-bold text-[#F7E3A8] sm:text-xl">
                        Lời Khuyên Duyên Phận Cho Hai Bạn
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-200/92 sm:text-[15px] sm:leading-7">
                        {result.compatibility.overallAdvice}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              /* Subtle Prompt Card When Partner Birth Year Is Omitted */
              <section className="cosmic-glass relative overflow-hidden rounded-3xl border border-dashed border-[#E8C574]/30 p-7 text-center sm:p-9">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#E8C574]/5 via-pink-500/8 to-[#A855F7]/6"
                />
                <div className="relative z-10 mx-auto max-w-xl space-y-3.5">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-pink-400/35 bg-pink-500/12 text-pink-200">
                    <HeartHandshake className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#F7E3A8] sm:text-2xl">
                    Khám Phá Độ Hợp Đôi Với Người Ấy?
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300/85">
                    Bật tùy chọn so sánh và nhập năm sinh của người thương ({MIN_PARTNER_YEAR}–{MAX_PARTNER_YEAR}) để mở khóa thang điểm hợp đôi 0–100 cùng luận giải chi tiết 5 yếu tố: Tam Hợp, Nhị Hợp, Tứ Hành Xung, Ngũ Hành & Thiên Can.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleQuickEnablePartner}
                      className="cosmic-btn-ghost text-sm"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Nhập năm sinh người ấy ngay</span>
                    </button>
                  </div>
                </div>
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default CareerLoveClient;
