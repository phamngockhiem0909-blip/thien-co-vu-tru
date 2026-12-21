"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeftRight,
  Calendar,
  Clock,
  Compass,
  Droplets,
  Flame,
  Gem,
  Hash,
  Leaf,
  Mountain,
  Palette,
  ScrollText,
  Sparkles,
  User,
} from "lucide-react";
import {
  calculateDestinyProfile,
  VIETNAMESE_HOURS,
  type ElementType,
} from "@/lib/astrology";

const MIN_YEAR = 1930;
const MAX_YEAR = 2030;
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

interface ElementVisualConfig {
  label: string;
  poeticTag: string;
  accentHex: string;
  secondaryHex: string;
  glowRgba: string;
  auraBg: string;
  badgeClasses: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ELEMENT_VISUALS: Record<ElementType, ElementVisualConfig> = {
  Kim: {
    label: "Hành Kim",
    poeticTag: "Bạch Kim Tinh Tú · Sắc Bén & Kiên Định",
    accentHex: "#F5D78E",
    secondaryHex: "#E2E8F0",
    glowRgba: "rgba(232, 197, 116, 0.42)",
    auraBg:
      "radial-gradient(circle at 30% 25%, rgba(247, 227, 168, 0.22), rgba(203, 213, 225, 0.08) 45%, transparent 72%)",
    badgeClasses: "border-[#E8C574]/45 bg-[#E8C574]/12 text-[#FFF2C6]",
    icon: Gem,
  },
  Mộc: {
    label: "Hành Mộc",
    poeticTag: "Thanh Long Sinh Khí · Nhân Hậu & Vươn Cao",
    accentHex: "#34D399",
    secondaryHex: "#10B981",
    glowRgba: "rgba(16, 185, 129, 0.42)",
    auraBg:
      "radial-gradient(circle at 30% 25%, rgba(52, 211, 153, 0.22), rgba(16, 185, 129, 0.08) 45%, transparent 72%)",
    badgeClasses: "border-emerald-400/45 bg-emerald-500/12 text-emerald-200",
    icon: Leaf,
  },
  Thủy: {
    label: "Hành Thủy",
    poeticTag: "Huyền Vũ Trí Tuệ · Uyển Chuyển & Sâu Sắc",
    accentHex: "#38BDF8",
    secondaryHex: "#3B82F6",
    glowRgba: "rgba(56, 189, 248, 0.42)",
    auraBg:
      "radial-gradient(circle at 30% 25%, rgba(56, 189, 248, 0.22), rgba(37, 99, 235, 0.1) 45%, transparent 72%)",
    badgeClasses: "border-sky-400/45 bg-sky-500/12 text-sky-200",
    icon: Droplets,
  },
  Hỏa: {
    label: "Hành Hỏa",
    poeticTag: "Chu Tước Nhật Quang · Nhiệt Huyết & Tiên Phong",
    accentHex: "#FB923C",
    secondaryHex: "#EF4444",
    glowRgba: "rgba(249, 115, 22, 0.44)",
    auraBg:
      "radial-gradient(circle at 30% 25%, rgba(251, 146, 60, 0.24), rgba(239, 68, 68, 0.1) 45%, transparent 72%)",
    badgeClasses: "border-orange-400/45 bg-orange-500/14 text-orange-200",
    icon: Flame,
  },
  Thổ: {
    label: "Hành Thổ",
    poeticTag: "Hậu Thổ Vững Bền · Bao Dung & Tín Nghĩa",
    accentHex: "#F59E0B",
    secondaryHex: "#D97706",
    glowRgba: "rgba(245, 158, 11, 0.42)",
    auraBg:
      "radial-gradient(circle at 30% 25%, rgba(245, 158, 11, 0.22), rgba(180, 83, 9, 0.1) 45%, transparent 72%)",
    badgeClasses: "border-amber-400/45 bg-amber-500/14 text-amber-200",
    icon: Mountain,
  },
};

const ELEMENT_COLOR_EXPLANATIONS: Record<
  ElementType,
  { favorable: string; neutral: string; unfavorable: string }
> = {
  Kim: {
    favorable:
      "Thổ sinh Kim (vàng, nâu hổ phách) tiếp thêm cát khí bền vững; sắc trắng, bạc bản mệnh Kim giúp tăng sự minh mẫn và khí chất sắc sảo.",
    neutral:
      "Kim sinh Thủy (xanh lam, đen huyền) tạo cảm giác hài hòa, thích hợp làm điểm nhấn tinh tế.",
    unfavorable:
      "Hỏa khắc Kim — nên tiết chế đỏ son, cam lửa hoặc hồng đậm làm tông màu chủ đạo trong trang phục và không gian sống.",
  },
  Mộc: {
    favorable:
      "Thủy sinh Mộc (xanh dương thẳm, đen tuyền) nuôi dưỡng sinh khí; sắc xanh lục bảo, ngọc bích bản mệnh Mộc kích hoạt tài lộc và sự sáng tạo.",
    neutral:
      "Mộc sinh Hỏa (đỏ ruby, tím) mang sắc thái ấm áp vừa phải, có thể phối nhẹ để tạo điểm nhấn nổi bật.",
    unfavorable:
      "Kim khắc Mộc — hạn chế dùng quá nhiều trắng ánh kim, xám bạc hoặc vàng kim loại ở vật dụng quan trọng.",
  },
  Thủy: {
    favorable:
      "Kim sinh Thủy (trắng tinh khôi, bạc ánh sao) trợ lực quý nhân; sắc xanh đại dương, đen vũ trụ bản mệnh Thủy tăng chiều sâu trí tuệ.",
    neutral:
      "Thủy sinh Mộc (xanh lục, ngọc lam) dịu mắt, phù hợp để cân bằng không gian làm việc sáng tạo.",
    unfavorable:
      "Thổ khắc Thủy — nên tránh lạm dụng vàng đất, nâu trầm làm gam màu chủ đạo để giữ dòng vận khí hanh thông.",
  },
  Hỏa: {
    favorable:
      "Mộc sinh Hỏa (xanh lục bảo) tiếp nguồn năng lượng bền bỉ; đỏ san hô, cam hoàng hôn, tím tinh vân bản mệnh Hỏa khơi dậy nhiệt huyết và vận may.",
    neutral:
      "Hỏa sinh Thổ (vàng mật ong, nâu ấm) giúp tiết chế sự nóng vội và tạo cảm giác vững chãi.",
    unfavorable:
      "Thủy khắc Hỏa — nên tiết chế xanh biển đậm và đen tuyền khi chọn vật phẩm phong thủy hoặc màu sắc chủ đạo.",
  },
  Thổ: {
    favorable:
      "Hỏa sinh Thổ (đỏ rượu vang, tím thạch anh) tăng cường phúc khí; vàng hoàng kim, nâu đất ấm bản mệnh Thổ củng cố nền tảng tài lộc bền lâu.",
    neutral:
      "Thổ sinh Kim (trắng kem, bạc dịu) tạo vẻ thanh lịch và giúp không gian thêm thoáng sáng.",
    unfavorable:
      "Mộc khắc Thổ — nên hạn chế xanh lá đậm, xanh lục tươi làm tông màu chủ đạo để bảo toàn sinh khí ổn định.",
  },
};

const DIRECTION_STAR_MEANING: Record<string, string> = {
  "Sinh Khí": "Tài lộc & Danh vọng",
  "Thiên Y": "Sức khỏe & Quý nhân",
  "Diên Niên": "Gia đạo & Hòa thuận",
  "Phục Vị": "Bình an & Tĩnh tâm",
};

function parseDirectionLabel(raw: string): {
  direction: string;
  star: string | null;
  meaning: string | null;
} {
  const match = /^([^(]+?)\s*\(([^)]+)\)\s*$/.exec(raw.trim());
  if (!match) {
    return { direction: raw.trim(), star: null, meaning: null };
  }
  const direction = match[1].trim();
  const star = match[2].trim();
  return {
    direction,
    star,
    meaning: DIRECTION_STAR_MEANING[star] ?? null,
  };
}

interface DestinyFormState {
  fullName: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  gender: "nam" | "nu";
}

const INITIAL_FORM_STATE: DestinyFormState = {
  fullName: "",
  year: 1995,
  month: 9,
  day: 20,
  hour: 8,
  gender: "nam",
};

export function DestinyProfileClient() {
  const prefersReducedMotion = useReducedMotion();
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const [formState, setFormState] =
    useState<DestinyFormState>(INITIAL_FORM_STATE);
  const [submittedState, setSubmittedState] =
    useState<DestinyFormState>(INITIAL_FORM_STATE);
  const [submissionCount, setSubmissionCount] = useState<number>(0);

  // Hydration-safe current year captured strictly on client mount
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

  const hasPendingChanges =
    formState.fullName.trim() !== submittedState.fullName.trim() ||
    formState.year !== submittedState.year ||
    formState.month !== submittedState.month ||
    formState.day !== submittedState.day ||
    formState.hour !== submittedState.hour ||
    formState.gender !== submittedState.gender;

  const profile = useMemo(
    () =>
      calculateDestinyProfile({
        fullName: submittedState.fullName,
        year: submittedState.year,
        month: submittedState.month,
        day: submittedState.day,
        hour: submittedState.hour,
        gender: submittedState.gender,
        referenceYear,
      }),
    [submittedState, referenceYear]
  );

  const elementVisual = ELEMENT_VISUALS[profile.element];
  const ElementIcon = elementVisual.icon;

  const selectedHourInfo = useMemo(
    () =>
      VIETNAMESE_HOURS.find((item) => item.hourValue === submittedState.hour) ??
      VIETNAMESE_HOURS[4],
    [submittedState.hour]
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
    const clampedDay = Math.min(
      formState.day,
      getDaysInSolarMonth(formState.year, formState.month)
    );
    setSubmittedState({
      ...formState,
      day: clampedDay,
    });
    setSubmissionCount((prev) => prev + 1);
    resultsRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  };

  const fourPillars = [
    {
      title: "Trụ Năm",
      subtitle: "Niên Trụ · Gốc rễ & Gia đạo",
      value: profile.yearGanZhi,
      accent: "border-[#E8C574]/35 bg-[#E8C574]/8",
    },
    {
      title: "Trụ Tháng",
      subtitle: "Nguyệt Trụ · Sự nghiệp & Vận khí",
      value: profile.monthGanZhi,
      accent: "border-violet-400/30 bg-violet-500/8",
    },
    {
      title: "Trụ Ngày",
      subtitle: "Nhật Trụ · Bản thể & Tình cảm",
      value: profile.dayGanZhi,
      accent: "border-teal-400/30 bg-teal-500/8",
    },
    {
      title: "Trụ Giờ",
      subtitle: `Thời Trụ · ${selectedHourInfo.range}`,
      value: profile.hourGanZhi,
      accent: "border-amber-400/30 bg-amber-500/8",
    },
  ];

  const hasCustomName = submittedState.fullName.trim().length > 0;

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Glassmorphic Cosmic Input Form */}
      <section aria-labelledby="destiny-form-heading">
        <form
          onSubmit={handleSubmit}
          className="cosmic-glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#A855F7]/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#E8C574]/10 blur-3xl"
          />

          <div className="relative z-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E8C574]/15 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8C574]/30 bg-[#E8C574]/10 text-[#F7E3A8]">
                  <ScrollText className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="destiny-form-heading"
                    className="font-display text-lg font-semibold text-[#F7E3A8] sm:text-xl"
                  >
                    Thông Tin Khai Lập Bản Mệnh
                  </h2>
                  <p className="text-xs text-slate-400">
                    Nhập ngày sinh Dương lịch (1930–2030) và giờ sinh để giải mã Tứ Trụ & Ngũ Hành
                  </p>
                </div>
              </div>
              {hasPendingChanges ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/35 bg-[#E8C574]/10 px-3 py-1 text-xs font-medium text-[#F7E3A8]">
                  <Sparkles className="h-3 w-3" />
                  <span>Nhấn Giải Mã Bản Mệnh để cập nhật</span>
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
              {/* Họ và tên (không bắt buộc) */}
              <div className="lg:col-span-5">
                <label
                  htmlFor="destiny-fullname"
                  className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-slate-200 uppercase"
                >
                  <User className="h-3.5 w-3.5 text-[#E8C574]" />
                  <span>Họ và tên</span>
                  <span className="text-[11px] font-normal tracking-normal text-slate-400 normal-case">
                    (không bắt buộc)
                  </span>
                </label>
                <input
                  id="destiny-fullname"
                  type="text"
                  value={formState.fullName}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      fullName: e.target.value,
                    }))
                  }
                  placeholder="Nguyễn Minh Anh (không bắt buộc)"
                  maxLength={80}
                  className="cosmic-input w-full"
                />
              </div>

              {/* Ngày / Tháng / Năm sinh Dương lịch */}
              <div className="lg:col-span-7">
                <span className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-slate-200 uppercase">
                  <Calendar className="h-3.5 w-3.5 text-[#E8C574]" />
                  <span>Ngày / Tháng / Năm sinh Dương lịch</span>
                </span>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <div>
                    <label htmlFor="destiny-day" className="sr-only">
                      Ngày sinh
                    </label>
                    <select
                      id="destiny-day"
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
                    <label htmlFor="destiny-month" className="sr-only">
                      Tháng sinh
                    </label>
                    <select
                      id="destiny-month"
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
                    <label htmlFor="destiny-year" className="sr-only">
                      Năm sinh
                    </label>
                    <select
                      id="destiny-year"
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

              {/* Giờ sinh */}
              <div className="lg:col-span-5">
                <label
                  htmlFor="destiny-hour"
                  className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-slate-200 uppercase"
                >
                  <Clock className="h-3.5 w-3.5 text-[#E8C574]" />
                  <span>Giờ sinh (12 Canh Giờ)</span>
                </label>
                <select
                  id="destiny-hour"
                  value={formState.hour}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      hour: Number(e.target.value),
                    }))
                  }
                  className="cosmic-input w-full"
                >
                  {VIETNAMESE_HOURS.map((item) => (
                    <option key={item.zhi} value={item.hourValue}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Giới tính segmented toggle */}
              <div className="lg:col-span-3">
                <span
                  id="destiny-gender-label"
                  className="mb-2 block text-xs font-medium tracking-wide text-slate-200 uppercase"
                >
                  Giới tính
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="destiny-gender-label"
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
                        className={`cursor-pointer rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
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

              {/* CTA Submit Button */}
              <div className="flex items-end md:col-span-2 lg:col-span-4">
                <button
                  type="submit"
                  className="cosmic-btn-gold h-[46px] w-full text-sm sm:text-[15px]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Giải Mã Bản Mệnh</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* Decoded Destiny Profile Results */}
      <div ref={resultsRef} aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${submissionCount}-${profile.solarDateStr}-${profile.hourGanZhi}-${profile.gender}`}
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
            {/* 1. Hero Identity & Mệnh Ngũ Hành Nạp Âm Card */}
            <section className="cosmic-glass cosmic-border-sweep relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
              {/* Elemental Ambient Aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-90"
                style={{ background: elementVisual.auraBg }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
                style={{ backgroundColor: elementVisual.accentHex }}
              />

              <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                {/* Left: Glowing Elemental Medallion + Identity */}
                <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left lg:col-span-8">
                  {/* Glowing Elemental Medallion */}
                  <div className="relative flex h-32 w-32 shrink-0 items-center justify-center sm:h-36 sm:w-36">
                    <div
                      aria-hidden="true"
                      className="animate-pulse-aura absolute inset-2 rounded-full blur-2xl"
                      style={{ backgroundColor: elementVisual.glowRgba }}
                    />
                    <div
                      aria-hidden="true"
                      className="animate-orbit-slow absolute inset-0 rounded-full border border-dashed opacity-50"
                      style={{ borderColor: elementVisual.accentHex }}
                    />
                    <div
                      aria-hidden="true"
                      className="animate-orbit-reverse absolute inset-2.5 rounded-full border opacity-30"
                      style={{ borderColor: elementVisual.secondaryHex }}
                    />
                    <div
                      className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border bg-[#070A1F]/90 backdrop-blur-md sm:h-28 sm:w-28"
                      style={{
                        borderColor: `color-mix(in srgb, ${elementVisual.accentHex} 58%, transparent)`,
                        boxShadow: `inset 0 0 24px ${elementVisual.glowRgba}, 0 0 32px -4px ${elementVisual.glowRgba}`,
                      }}
                    >
                      <span style={{ color: elementVisual.accentHex }}>
                        <ElementIcon className="h-9 w-9 sm:h-10 sm:w-10" />
                      </span>
                      <span
                        className="mt-1 text-[11px] font-semibold tracking-[0.16em] uppercase"
                        style={{ color: elementVisual.accentHex }}
                      >
                        {profile.element}
                      </span>
                    </div>
                  </div>

                  {/* Identity Text Block */}
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${elementVisual.badgeClasses}`}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{elementVisual.poeticTag}</span>
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[#E8C574]/25 bg-[#0B0F29]/75 px-3 py-1 text-xs font-medium text-slate-300">
                        {profile.gender === "nam" ? "Nam Mệnh" : "Nữ Mệnh"}
                      </span>
                    </div>

                    {hasCustomName ? (
                      <p className="text-sm font-medium tracking-wide text-[#F7E3A8]/90 sm:text-base">
                        Bản mệnh của{" "}
                        <span className="font-semibold text-[#FFF2C6]">
                          {profile.fullName}
                        </span>
                      </p>
                    ) : null}

                    <div>
                      <p className="text-[11px] font-medium tracking-[0.2em] text-slate-400 uppercase">
                        Mệnh Ngũ Hành Nạp Âm
                      </p>
                      <h3 className="font-display text-gold-gradient mt-1 text-3xl leading-tight font-bold sm:text-4xl lg:text-[2.6rem]">
                        {profile.naYin}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-0.5 text-sm sm:justify-start">
                      <span className="inline-flex items-center gap-2 rounded-xl border border-[#E8C574]/25 bg-[#080B1E]/75 px-3.5 py-1.5 font-medium text-[#F7E3A8]">
                        <span>
                          Năm {profile.yearGanZhi} — Tuổi {profile.zodiacAnimal}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/25 bg-violet-950/35 px-3.5 py-1.5 text-xs font-medium text-violet-200 sm:text-sm">
                        <Compass className="h-3.5 w-3.5 text-violet-300" />
                        <span>Cung {profile.cungMenh}</span>
                      </span>
                    </div>

                    <blockquote className="mt-3 rounded-2xl border-l-2 border-[#E8C574]/60 bg-[#070B22]/55 px-4 py-3 text-sm leading-relaxed text-slate-200/90 italic">
                      “{profile.naYinMeaning}”
                    </blockquote>
                  </div>
                </div>

                {/* Right: Solar ↔ Lunar Conversion + Tuổi Dương & Tuổi Mụ Metrics */}
                <div className="space-y-3.5 lg:col-span-4">
                  {/* Solar ↔ Lunar Conversion Card */}
                  <div className="rounded-2xl border border-[#E8C574]/22 bg-[#070A1F]/78 p-4 shadow-inner">
                    <p className="mb-3 text-[11px] font-medium tracking-[0.18em] text-[#E8C574]/85 uppercase">
                      Quy Đổi Dương Lịch ↔ Âm Lịch
                    </p>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <div className="rounded-xl border border-slate-700/50 bg-[#0B0F29]/80 px-3 py-2.5 text-center">
                        <span className="block text-[11px] text-slate-400">
                          Dương lịch
                        </span>
                        <span className="mt-0.5 block text-sm font-semibold text-slate-100 sm:text-[15px]">
                          {profile.solarDateStr}
                        </span>
                      </div>

                      <div
                        aria-hidden="true"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8C574]/35 bg-[#E8C574]/10 text-[#E8C574]"
                      >
                        <ArrowLeftRight className="h-3.5 w-3.5" />
                      </div>

                      <div className="rounded-xl border border-[#E8C574]/30 bg-[#E8C574]/8 px-3 py-2.5 text-center">
                        <span className="block text-[11px] text-[#E8C574]/80">
                          Âm lịch
                        </span>
                        <span className="mt-0.5 block text-sm font-semibold text-[#FFF2C6] sm:text-[15px]">
                          {profile.lunarDateStr}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tuổi Dương & Tuổi Mụ Side-by-Side Gold Metrics */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-[#E8C574]/25 bg-gradient-to-b from-[#0E1436]/85 to-[#070A1F]/90 p-4 text-center">
                      <span className="block text-[11px] font-medium tracking-[0.15em] text-slate-400 uppercase">
                        Tuổi Dương
                      </span>
                      <div className="mt-1.5 flex items-baseline justify-center gap-1">
                        <span className="font-display text-gold-gradient text-3xl font-bold sm:text-4xl">
                          {profile.solarAge}
                        </span>
                        <span className="text-xs font-medium text-[#E8C574]/80">
                          tuổi
                        </span>
                      </div>
                      <span className="mt-1 block text-[11px] text-slate-400">
                        {submittedState.year > referenceYear
                          ? `Dự kiến sinh năm ${submittedState.year}`
                          : submittedState.year === referenceYear
                            ? `Sinh trong năm ${referenceYear}`
                            : `Tính theo năm ${referenceYear}`}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#E8C574]/38 bg-gradient-to-b from-[#1A153A]/85 to-[#090B20]/90 p-4 text-center shadow-[0_0_24px_-10px_rgba(232,197,116,0.35)]">
                      <span className="block text-[11px] font-medium tracking-[0.15em] text-[#E8C574] uppercase">
                        Tuổi Mụ
                      </span>
                      <div className="mt-1.5 flex items-baseline justify-center gap-1">
                        <span className="font-display text-gold-gradient text-3xl font-bold sm:text-4xl">
                          {profile.lunarAge}
                        </span>
                        <span className="text-xs font-medium text-[#F7E3A8]">
                          tuổi
                        </span>
                      </div>
                      <span className="mt-1 block text-[11px] text-slate-300/80">
                        {submittedState.year > referenceYear
                          ? "Tuổi Âm khi chào đời"
                          : "Tuổi Âm truyền thống"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Tứ Trụ Can Chi Strip */}
            <section
              aria-labelledby="tu-tru-heading"
              className="cosmic-glass rounded-3xl p-6 sm:p-8"
            >
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-medium tracking-[0.2em] text-[#E8C574] uppercase">
                    Bát Tự Thiên Can – Địa Chi
                  </p>
                  <h3
                    id="tu-tru-heading"
                    className="font-display mt-1 text-2xl font-bold text-[#F7E3A8]"
                  >
                    Tứ Trụ Can Chi
                  </h3>
                </div>
                <p className="text-xs text-slate-400 sm:text-sm">
                  Bốn trụ năng lượng định hình khí chất tại thời khắc sinh ra
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
                {fourPillars.map((pillar, idx) => {
                  const [can, chi] = pillar.value.split(" ");
                  return (
                    <motion.div
                      key={pillar.title}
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
                      className={`group relative overflow-hidden rounded-2xl border p-4 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E8C574]/55 sm:p-5 ${pillar.accent}`}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#E8C574]/60 to-transparent"
                      />
                      <span className="inline-block rounded-full border border-[#E8C574]/25 bg-[#070A1F]/70 px-2.5 py-0.5 text-[11px] font-medium tracking-[0.14em] text-[#E8C574] uppercase">
                        {pillar.title}
                      </span>

                      <div className="mt-3.5 flex items-center justify-center gap-2">
                        <span className="font-display text-gold-gradient text-2xl font-bold sm:text-[1.7rem]">
                          {can ?? pillar.value}
                        </span>
                        {chi ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rotate-45 bg-[#E8C574]/60"
                            />
                            <span className="font-display text-2xl font-bold text-slate-100 sm:text-[1.7rem]">
                              {chi}
                            </span>
                          </>
                        ) : null}
                      </div>

                      <p className="mt-2.5 text-xs text-slate-400">
                        {pillar.subtitle}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* 3. Màu Sắc Phong Thủy */}
            <section
              aria-labelledby="fengshui-colors-heading"
              className="cosmic-glass rounded-3xl p-6 sm:p-8"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E8C574]/15 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8C574]/35 bg-[#E8C574]/10 text-[#F7E3A8]">
                    <Palette className="h-5 w-5" />
                  </div>
                  <div>
                    <h3
                      id="fengshui-colors-heading"
                      className="font-display text-2xl font-bold text-[#F7E3A8]"
                    >
                      Màu Sắc Phong Thủy
                    </h3>
                    <p className="text-xs text-slate-400 sm:text-sm">
                      Ứng dụng nguyên lý Ngũ Hành Tương Sinh – Tương Khắc cho người mệnh{" "}
                      <span className="font-medium text-slate-200">
                        {profile.naYin} ({profile.element})
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* Màu Hợp (Tương Sinh & Bản Mệnh) */}
                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                    <h4 className="text-sm font-semibold tracking-wide text-emerald-200 uppercase">
                      Màu Hợp (Tương Sinh & Bản Mệnh)
                    </h4>
                  </div>
                  <p className="mb-3 text-xs leading-relaxed text-slate-300/85">
                    {ELEMENT_COLOR_EXPLANATIONS[profile.element].favorable}
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {profile.favorableColors.map((color) => (
                      <div
                        key={color.name}
                        className="group flex items-center gap-3 rounded-2xl border border-emerald-400/22 bg-[#080C24]/75 p-3.5 transition-all duration-300 hover:border-[#E8C574]/45 hover:bg-[#0D1333]/85"
                      >
                        <span
                          aria-hidden="true"
                          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25"
                          style={{
                            backgroundColor: color.hex,
                            boxShadow: `0 0 18px -2px ${color.hex}`,
                          }}
                        >
                          <span className="h-full w-full rounded-full bg-gradient-to-tr from-black/20 via-transparent to-white/30" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-100">
                            {color.name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400 uppercase">
                            {color.hex}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Màu Bình Hòa & Màu Kỵ side-by-side on md+ */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {/* Màu Bình Hòa */}
                  {profile.neutralColors.length > 0 ? (
                    <div className="rounded-2xl border border-slate-700/50 bg-[#070B20]/60 p-4 sm:p-5">
                      <div className="mb-1.5 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-sky-400/90" />
                        <h4 className="text-xs font-semibold tracking-wider text-sky-200 uppercase">
                          Màu Bình Hòa (Cân Bằng)
                        </h4>
                      </div>
                      <p className="mb-3 text-xs leading-relaxed text-slate-400">
                        {ELEMENT_COLOR_EXPLANATIONS[profile.element].neutral}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {profile.neutralColors.map((color) => (
                          <div
                            key={color.name}
                            className="flex items-center gap-3 rounded-xl border border-slate-700/50 bg-[#0B0F29]/75 px-3 py-2.5"
                          >
                            <span
                              aria-hidden="true"
                              className="h-8 w-8 shrink-0 rounded-full border border-white/25"
                              style={{
                                backgroundColor: color.hex,
                                boxShadow: `0 0 12px -3px ${color.hex}`,
                              }}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-200">
                                {color.name}
                              </p>
                              <p className="font-mono text-[11px] text-slate-400 uppercase">
                                {color.hex}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Màu Kỵ (Tương Khắc) */}
                  <div className="rounded-2xl border border-rose-500/22 bg-rose-950/15 p-4 sm:p-5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-300" />
                        <h4 className="text-xs font-semibold tracking-wider text-rose-200 uppercase">
                          Màu Kỵ (Tương Khắc)
                        </h4>
                      </div>
                      <span className="rounded-full border border-rose-400/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-200">
                        Nên tiết chế
                      </span>
                    </div>
                    <p className="mb-3 text-xs leading-relaxed text-rose-200/75">
                      {ELEMENT_COLOR_EXPLANATIONS[profile.element].unfavorable}
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {profile.unfavorableColors.map((color) => (
                        <div
                          key={color.name}
                          className="flex items-center gap-3 rounded-xl border border-rose-500/20 bg-[#0C0A1E]/75 px-3 py-2.5"
                        >
                          <span
                            aria-hidden="true"
                            className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rose-300/40"
                            style={{ backgroundColor: color.hex }}
                          >
                            <span className="h-px w-6 -rotate-45 bg-rose-200/80 shadow" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-200">
                              {color.name}
                            </p>
                            <p className="font-mono text-[11px] text-rose-300/70 uppercase">
                              {color.hex}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. Con Số May Mắn & Hướng Tốt */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Con Số May Mắn */}
              <div className="cosmic-glass flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-5">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8C574]/35 bg-[#E8C574]/10 text-[#F7E3A8]">
                      <Hash className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F7E3A8]">
                        Con Số May Mắn
                      </h3>
                      <p className="text-xs text-slate-400">
                        Cộng hưởng cát khí cho bản mệnh {profile.element}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3.5">
                    {profile.luckyNumbers.map((num) => (
                      <div
                        key={num}
                        className="group relative flex h-15 w-15 items-center justify-center"
                      >
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-[#E8C574]/25 blur-md transition-opacity duration-300 group-hover:opacity-100"
                        />
                        <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#E8C574]/55 bg-gradient-to-b from-[#1B1840]/95 to-[#090C22]/95 font-display text-2xl font-bold text-[#FFF2C6] shadow-[inset_0_1px_0_rgba(255,242,198,0.35),0_0_20px_-4px_rgba(232,197,116,0.45)] transition-transform duration-300 group-hover:scale-105">
                          {num}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-6 border-t border-[#E8C574]/15 pt-4 text-xs leading-relaxed text-slate-400">
                  Phù hợp ứng dụng khi chọn số điện thoại, số nhà, tầng lầu hoặc các cột mốc khai mở quan trọng.
                </p>
              </div>

              {/* Hướng Tốt (Bát Trạch) */}
              <div className="cosmic-glass rounded-3xl p-6 sm:p-7 lg:col-span-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/35 bg-teal-500/10 text-teal-200">
                      <Compass className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F7E3A8]">
                        Hướng Tốt Xuất Hành & An Cư
                      </h3>
                      <p className="text-xs text-slate-400">
                        Bốn phương vị cát tường theo Cung Phi Bát Trạch
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#E8C574]/28 bg-[#0B0F29]/80 px-3 py-1 text-xs font-medium text-[#F7E3A8]">
                    Cung {profile.cungMenh}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {profile.luckyDirections.map((rawDir) => {
                    const parsed = parseDirectionLabel(rawDir);
                    return (
                      <div
                        key={rawDir}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8C574]/20 bg-[#080C24]/78 px-4 py-3.5 transition-colors duration-200 hover:border-[#E8C574]/45"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E8C574]/30 bg-[#E8C574]/10 text-[#E8C574]">
                            <Compass className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-slate-100">
                              Hướng {parsed.direction}
                            </p>
                            {parsed.meaning ? (
                              <p className="text-xs text-slate-400">
                                {parsed.meaning}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        {parsed.star ? (
                          <span className="shrink-0 rounded-full border border-teal-400/30 bg-teal-500/12 px-2.5 py-1 text-[11px] font-medium text-teal-200">
                            {parsed.star}
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 5. Luận Giải Bản Mệnh & Lời Khuyên */}
            <section
              aria-labelledby="destiny-reading-heading"
              className="cosmic-glass cosmic-border-sweep relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-9"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 right-10 h-48 w-48 rounded-full bg-[#E8C574]/10 blur-3xl"
              />

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8C574]/35 bg-[#E8C574]/10 text-[#F7E3A8]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium tracking-[0.2em] text-[#E8C574] uppercase">
                      Chiêm Nghiệm Thiên Cơ
                    </p>
                    <h3
                      id="destiny-reading-heading"
                      className="font-display text-2xl font-bold text-[#F7E3A8]"
                    >
                      Luận Giải Bản Mệnh & Lời Khuyên
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="rounded-2xl border border-slate-700/50 bg-[#070B22]/65 p-5 sm:p-6 lg:col-span-7">
                    <h4 className="mb-2.5 text-xs font-semibold tracking-[0.18em] text-[#E8C574] uppercase">
                      Khí Chất & Tổng Quan Bản Mệnh
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-200/92 sm:text-[15px] sm:leading-7">
                      {profile.personalitySummary}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E8C574]/35 bg-gradient-to-br from-[#E8C574]/12 via-[#151236]/80 to-[#A855F7]/12 p-5 sm:p-6 lg:col-span-5">
                    <div className="mb-2.5 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#F7E3A8]" />
                      <h4 className="text-xs font-semibold tracking-[0.18em] text-[#FFF2C6] uppercase">
                        Lời Khuyên Thiên Cơ
                      </h4>
                    </div>
                    <p className="text-sm leading-relaxed text-[#FFF2C6]/90 sm:text-[15px] sm:leading-7">
                      {profile.destinyAdvice}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default DestinyProfileClient;
