"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Compass, Moon, Sun } from "lucide-react";
import {
  getTodaySummary,
  type AuspiciousHour,
  type DayStatusSummary,
} from "@/lib/astrology";
import { CELESTIAL_BODIES } from "@/lib/universe-data";

function MiniStarCrest() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
      fill="none"
    >
      <defs>
        <linearGradient
          id="topBarGold"
          x1="4"
          y1="4"
          x2="24"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFF8DC" />
          <stop offset="50%" stopColor="#E8C574" />
          <stop offset="100%" stopColor="#C49642" />
        </linearGradient>
      </defs>
      <circle
        cx="14"
        cy="14"
        r="11.5"
        stroke="url(#topBarGold)"
        strokeOpacity="0.58"
        strokeWidth="0.9"
      />
      <path
        d="M14 5.5 L15.6 12.4 L22.5 14 L15.6 15.6 L14 22.5 L12.4 15.6 L5.5 14 L12.4 12.4 Z"
        fill="url(#topBarGold)"
      />
      <circle cx="14" cy="14" r="1.6" fill="#FFFDF5" />
    </svg>
  );
}

function HeaderShimmer({ widthClass }: { widthClass: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-3.5 ${widthClass} animate-pulse rounded bg-gradient-to-r from-[#E8C574]/10 via-[#E8C574]/24 to-[#A855F7]/12`}
    />
  );
}

function AuspiciousHourItem({
  hour,
  index,
  total,
  isSelected,
  onToggle,
  onClose,
}: {
  hour: AuspiciousHour;
  index: number;
  total: number;
  isSelected: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const positionClass =
    index === 0
      ? "left-0 sm:left-1/2 sm:-translate-x-1/2"
      : index >= total - 2
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <span className="group/hour relative inline-flex">
      <button
        type="button"
        onClick={onToggle}
        onBlur={onClose}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        title={`Giờ ${hour.zhi} (${hour.timeRange}) · ${hour.ganZhi} · ${hour.tianShen}`}
        aria-label={`Giờ ${hour.zhi}, từ ${hour.timeRange}, trực thần ${hour.tianShen}`}
        aria-pressed={isSelected}
        className={`cursor-pointer px-1 py-0.5 text-[11px] leading-none font-medium transition-colors duration-200 focus:outline-none focus-visible:underline ${
          isSelected
            ? "text-[#FFF5D4] [text-shadow:0_0_10px_rgba(232,197,116,0.8)]"
            : "text-[#F7E3A8]/88 hover:text-[#FFF5D4] hover:[text-shadow:0_0_10px_rgba(232,197,116,0.65)]"
        }`}
      >
        {hour.zhi}
      </button>

      {/* Positioned below top bar so it never clips at top viewport edge */}
      <span
        role="tooltip"
        className={`pointer-events-none absolute top-full z-50 mt-2 whitespace-nowrap text-[11px] leading-tight text-slate-100 transition-all duration-200 [text-shadow:0_1px_10px_rgba(3,4,10,0.98),0_0_14px_rgba(3,4,10,0.95)] ${positionClass} ${
          isSelected
            ? "translate-y-0 opacity-100"
            : "-translate-y-1 opacity-0 group-hover/hour:translate-y-0 group-hover/hour:opacity-100 group-focus-within/hour:translate-y-0 group-focus-within/hour:opacity-100"
        }`}
      >
        <span className="font-semibold text-[#F7E3A8]">Giờ {hour.zhi}</span>
        <span className="mx-1.5 text-[#E8C574]/55">•</span>
        <span className="text-slate-100">{hour.timeRange}</span>
        <span className="mx-1.5 text-[#E8C574]/55">•</span>
        <span className="text-[#D8B4FE]">{hour.tianShen}</span>
      </span>
    </span>
  );
}

export function HomePortalView() {
  const router = useRouter();
  const [todaySummary, setTodaySummary] = useState<DayStatusSummary | null>(
    null,
  );
  const [selectedHourZhi, setSelectedHourZhi] = useState<string | null>(null);

  // Hydration-safe real-time lunar/solar telemetry computed strictly on client mount
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setTodaySummary(getTodaySummary(new Date()));
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Prefetch all 6 subpages so post-warp transitions arrive instantaneously
  useEffect(() => {
    for (const body of CELESTIAL_BODIES) {
      router.prefetch(body.href);
    }
  }, [router]);

  return (
    <div className="pointer-events-none flex min-h-[100dvh] w-full flex-col justify-between overflow-x-clip">
      {/* 1. Ultra-Translucent Minimalist Top Edge Bar */}
      <header
        data-ui-overlay="true"
        className="pointer-events-auto relative z-40 w-full border-b border-[#E8C574]/10 bg-[#03040A]/20 backdrop-blur-md"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-1.5 px-3 py-2 sm:px-5 lg:h-[54px] lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:py-0">
          {/* Left: Golden Star Crest + Brand Title (+ Mobile Can Chi telemetry) */}
          <div className="flex items-center justify-between gap-2 lg:shrink-0">
            <div className="flex items-center gap-2">
              <MiniStarCrest />
              <h1 className="font-display text-gold-gradient text-lg leading-none font-bold tracking-tight whitespace-nowrap sm:text-xl lg:text-[1.28rem]">
                Thiên Cơ Vũ Trụ
              </h1>
            </div>

            {/* Mobile-only compact Can Chi + Hoàng Đạo / Hắc Đạo inline indicator */}
            <div className="flex items-center gap-1.5 lg:hidden">
              {todaySummary ? (
                <span
                  title={`Ngày ${todaySummary.dayGanZhi} · Trực thần ${todaySummary.dayTianShen}`}
                  className={`inline-flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap ${
                    todaySummary.isHoangDao
                      ? "text-[#F7E3A8]"
                      : "text-purple-200"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      todaySummary.isHoangDao
                        ? "bg-[#E8C574] shadow-[0_0_8px_#E8C574]"
                        : "bg-purple-400 shadow-[0_0_8px_#A855F7]"
                    }`}
                  />
                  {todaySummary.dayGanZhi} ·{" "}
                  {todaySummary.isHoangDao ? "Hoàng Đạo" : "Hắc Đạo"}
                </span>
              ) : (
                <HeaderShimmer widthClass="w-28" />
              )}
            </div>
          </div>

          {/* Right: Real-Time Solar / Lunar / Can Chi / Giờ Hoàng Đạo Telemetry */}
          <section
            aria-label="Thông tin lịch vạn niên hôm nay"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs lg:flex-nowrap lg:gap-x-0 lg:divide-x lg:divide-[#E8C574]/14"
          >
            {/* Ngày Dương Lịch */}
            <div className="flex items-center gap-1.5 whitespace-nowrap lg:pr-3">
              <Sun className="h-3.5 w-3.5 shrink-0 text-[#E8C574]" />
              {todaySummary ? (
                <span className="font-medium text-slate-100">
                  <span className="hidden xl:inline">
                    {todaySummary.solarWeekday},{" "}
                  </span>
                  {todaySummary.solarDateStr}
                </span>
              ) : (
                <HeaderShimmer widthClass="w-24" />
              )}
            </div>

            {/* Ngày Âm Lịch */}
            <div className="flex items-center gap-1.5 whitespace-nowrap lg:px-3">
              <Moon className="h-3.5 w-3.5 shrink-0 text-[#C084FC]" />
              {todaySummary ? (
                <span
                  className="font-medium text-[#F7E3A8]"
                  title={`Năm ${todaySummary.yearGanZhi} (${todaySummary.zodiacAnimal}) · Tháng ${todaySummary.monthGanZhi}`}
                >
                  <span className="text-slate-400">ÂL </span>
                  {todaySummary.lunarDateStr}
                </span>
              ) : (
                <HeaderShimmer widthClass="w-24" />
              )}
            </div>

            {/* Can Chi Ngày + Hoàng Đạo / Hắc Đạo inline indicator (Desktop) */}
            <div className="hidden items-center gap-1.5 whitespace-nowrap lg:flex lg:px-3">
              <Compass className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]" />
              {todaySummary ? (
                <>
                  <span className="font-medium text-slate-100">
                    {todaySummary.dayGanZhi}
                  </span>
                  <span
                    title={`Trực thần ${todaySummary.dayTianShen} · Nạp âm ${todaySummary.naYin}`}
                    className={`inline-flex items-center gap-1.5 pl-1 text-[11px] leading-none font-medium ${
                      todaySummary.isHoangDao
                        ? "text-[#F7E3A8]"
                        : "text-purple-200"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        todaySummary.isHoangDao
                          ? "bg-[#E8C574] shadow-[0_0_8px_#E8C574]"
                          : "bg-purple-400 shadow-[0_0_8px_#A855F7]"
                      }`}
                    />
                    {todaySummary.isHoangDao ? "Hoàng Đạo" : "Hắc Đạo"}
                  </span>
                </>
              ) : (
                <HeaderShimmer widthClass="w-32" />
              )}
            </div>

            {/* Giờ Hoàng Đạo Hôm Nay */}
            <div className="flex items-center gap-1.5 lg:pl-3">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#E8C574]" />
              <span className="hidden text-[11px] text-slate-400 xl:inline">
                Giờ Hoàng Đạo:
              </span>
              <div className="flex flex-wrap items-center gap-0.5">
                {todaySummary
                  ? todaySummary.hoangDaoHours.map((hour, idx) => (
                      <AuspiciousHourItem
                        key={hour.zhi}
                        hour={hour}
                        index={idx}
                        total={todaySummary.hoangDaoHours.length}
                        isSelected={selectedHourZhi === hour.zhi}
                        onToggle={() =>
                          setSelectedHourZhi((prev) =>
                            prev === hour.zhi ? null : hour.zhi,
                          )
                        }
                        onClose={() =>
                          setSelectedHourZhi((prev) =>
                            prev === hour.zhi ? null : prev,
                          )
                        }
                      />
                    ))
                  : [0, 1, 2, 3, 4, 5].map((slot) => (
                      <span
                        key={slot}
                        aria-hidden="true"
                        className="inline-block h-3.5 w-6 animate-pulse rounded bg-gradient-to-r from-[#E8C574]/10 via-[#E8C574]/22 to-[#A855F7]/12"
                      />
                    ))}
              </div>
            </div>
          </section>
        </div>
      </header>

      {/* 2. Open Middle Viewport — Unobstructed 3D Interactive Miniature Universe */}
      <main
        aria-label="Không gian vũ trụ 3D tương tác Thiên Cơ Vũ Trụ"
        className="pointer-events-none flex-1"
      />

      {/* 3. Whisper-Quiet Borderless Single-Line Bottom Interaction Hint */}
      <footer className="pointer-events-none relative z-30 flex w-full justify-center px-3 pb-3 sm:px-5 sm:pb-4">
        <p className="select-none text-center text-[10.5px] leading-none tracking-[0.03em] text-slate-300/72 [text-shadow:0_1px_10px_rgba(3,4,10,0.98),0_0_16px_rgba(3,4,10,0.92)] sm:text-[11.5px] sm:whitespace-nowrap">
          Kéo chuột để xoay góc nhìn • Cuộn để thu phóng • Chạm thiên thể để bước vào
        </p>
      </footer>
    </div>
  );
}

export default HomePortalView;
