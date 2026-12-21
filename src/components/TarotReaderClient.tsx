"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Eye,
  Heart,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  drawThreeTarotCards,
  MAJOR_ARCANA,
  type DrawnTarotCard,
  type TarotCard,
} from "@/lib/tarot";
import {
  TarotCardBackSVG,
  TarotCardFrontArtwork,
} from "@/components/TarotCardArtwork";

type RitualPhase = "idle" | "shuffling" | "ready";
type ElementFilter = "Tất cả" | TarotCard["element"];

const ROMAN_SLOTS = ["I", "II", "III"] as const;

const INTENTION_SUGGESTIONS = [
  "Thông điệp vũ trụ dành cho tôi hôm nay",
  "Hướng phát triển công việc & tài lộc sắp tới",
  "Năng lượng tình duyên và kết nối hiện tại",
] as const;

const IDLE_FAN_CARDS = [
  { id: 0, rotate: -24, x: -135, y: 26, z: 1 },
  { id: 1, rotate: -16, x: -90, y: 12, z: 2 },
  { id: 2, rotate: -8, x: -45, y: 3, z: 3 },
  { id: 3, rotate: 0, x: 0, y: 0, z: 4 },
  { id: 4, rotate: 8, x: 45, y: 3, z: 3 },
  { id: 5, rotate: 16, x: 90, y: 12, z: 2 },
  { id: 6, rotate: 24, x: 135, y: 26, z: 1 },
] as const;

const ELEMENT_FILTERS: ElementFilter[] = [
  "Tất cả",
  "Lửa",
  "Đất",
  "Khí",
  "Nước",
  "Tinh Không",
];

const ELEMENT_BADGE_STYLE: Record<TarotCard["element"], string> = {
  Lửa: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  Đất: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  Khí: "border-sky-400/35 bg-sky-500/12 text-sky-200",
  Nước: "border-indigo-400/35 bg-indigo-500/15 text-indigo-200",
  "Tinh Không": "border-[#E8C574]/45 bg-[#E8C574]/15 text-[#FFF2C6]",
};

export function TarotReaderClient() {
  const prefersReducedMotion = useReducedMotion();

  const [intentionInput, setIntentionInput] = useState("");
  const [activeIntention, setActiveIntention] = useState("");
  const [phase, setPhase] = useState<RitualPhase>("idle");
  const [drawRound, setDrawRound] = useState(0);
  const [drawnCards, setDrawnCards] = useState<DrawnTarotCard[] | null>(null);
  const [revealedSlots, setRevealedSlots] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [focusedSlot, setFocusedSlot] = useState<number | null>(null);
  const [readingFilter, setReadingFilter] = useState<"all" | number>("all");

  // Collapsible 22 Major Arcana Library
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [elementFilter, setElementFilter] = useState<ElementFilter>("Tất cả");
  const [inspectedCard, setInspectedCard] = useState<TarotCard | null>(null);
  const [inspectReversed, setInspectReversed] = useState(false);

  const shuffleTimerRef = useRef<number | null>(null);
  const isShufflingRef = useRef(false);
  const readingRefs = useRef<(HTMLElement | null)[]>([null, null, null]);

  useEffect(() => {
    return () => {
      if (shuffleTimerRef.current !== null) {
        window.clearTimeout(shuffleTimerRef.current);
        shuffleTimerRef.current = null;
      }
      isShufflingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!inspectedCard) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInspectedCard(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inspectedCard]);

  const handleDrawCards = useCallback(() => {
    if (isShufflingRef.current) return;
    isShufflingRef.current = true;

    if (shuffleTimerRef.current !== null) {
      window.clearTimeout(shuffleTimerRef.current);
      shuffleTimerRef.current = null;
    }

    const trimmedIntention = intentionInput.trim();
    setActiveIntention(trimmedIntention);
    setPhase("shuffling");
    setRevealedSlots([false, false, false]);
    setFocusedSlot(null);
    setReadingFilter("all");
    setInspectedCard(null);
    readingRefs.current = [null, null, null];

    const delayMs = prefersReducedMotion ? 180 : 780;
    shuffleTimerRef.current = window.setTimeout(() => {
      const nextSpread = drawThreeTarotCards();
      setDrawnCards(nextSpread);
      setDrawRound((r) => r + 1);
      setPhase("ready");
      shuffleTimerRef.current = null;
      isShufflingRef.current = false;
    }, delayMs);
  }, [intentionInput, prefersReducedMotion]);

  const handleCardClick = (index: number) => {
    if (!drawnCards || phase !== "ready" || isShufflingRef.current) return;

    if (!revealedSlots[index]) {
      setRevealedSlots((prev) => {
        const next: [boolean, boolean, boolean] = [...prev];
        next[index] = true;
        return next;
      });
      setFocusedSlot(index);
      if (readingFilter !== "all") {
        setReadingFilter(index);
      }
    } else {
      setFocusedSlot(index);
      if (readingFilter !== "all" && readingFilter !== index) {
        setReadingFilter(index);
      }
      window.requestAnimationFrame(() => {
        const targetEl = readingRefs.current[index];
        if (targetEl) {
          targetEl.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "nearest",
          });
        }
      });
    }
  };

  const handleRevealAll = () => {
    if (!drawnCards || phase !== "ready" || isShufflingRef.current) return;
    setRevealedSlots([true, true, true]);
    setFocusedSlot((prev) => (prev === null ? 1 : prev));
    setReadingFilter("all");
  };

  const revealedCount = revealedSlots.filter(Boolean).length;
  const allRevealed = revealedCount === 3;

  const filteredLibraryCards =
    elementFilter === "Tất cả"
      ? MAJOR_ARCANA
      : MAJOR_ARCANA.filter((c) => c.element === elementFilter);

  const visibleReadingIndices =
    drawnCards === null
      ? []
      : readingFilter === "all"
        ? [0, 1, 2].filter((idx) => revealedSlots[idx])
        : revealedSlots[readingFilter]
          ? [readingFilter]
          : [];

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* =====================================================================
          RITUAL HEADER BAR — Intention Input & Primary Actions
         ===================================================================== */}
      <section className="cosmic-glass cosmic-border-sweep rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1 space-y-2">
            <label
              htmlFor="tarot-intention"
              className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#E8C574] uppercase"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E8C574]" />
              <span>Ý Niệm & Câu Hỏi Gửi Tới Vũ Trụ</span>
            </label>
            <input
              id="tarot-intention"
              type="text"
              value={intentionInput}
              onChange={(e) => setIntentionInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && phase !== "shuffling") {
                  handleDrawCards();
                }
              }}
              placeholder="Nhập điều bạn đang trăn trở (không bắt buộc)..."
              className="cosmic-input w-full"
              maxLength={160}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {phase === "ready" && drawnCards && !allRevealed ? (
              <>
                <button
                  type="button"
                  onClick={handleRevealAll}
                  className="cosmic-btn-gold flex-1 text-sm sm:flex-none"
                >
                  <Eye className="h-4 w-4" />
                  <span>Lật Tất Cả</span>
                </button>
                <button
                  type="button"
                  onClick={handleDrawCards}
                  className="cosmic-btn-ghost flex-1 text-sm sm:flex-none"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Rút Lại Quẻ Mới</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleDrawCards}
                disabled={phase === "shuffling"}
                className="cosmic-btn-gold w-full text-sm sm:w-auto"
              >
                <Shuffle
                  className={`h-4 w-4 ${phase === "shuffling" ? "animate-spin" : ""}`}
                />
                <span>
                  {phase === "shuffling"
                    ? "Đang xáo 22 lá Ẩn Chính..."
                    : drawnCards
                      ? "Rút Lại Quẻ Mới"
                      : "Xáo Bài & Rút 3 Lá"}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Subtle Quick-Intention Suggestion Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E8C574]/12 pt-3.5">
          <span className="text-xs text-slate-400">Gợi ý tĩnh tâm:</span>
          {INTENTION_SUGGESTIONS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setIntentionInput(prompt)}
              className="cursor-pointer rounded-full border border-[#E8C574]/22 bg-[#0B0F29]/70 px-3 py-1 text-xs text-slate-300 transition-all duration-200 hover:border-[#E8C574]/55 hover:bg-[#E8C574]/12 hover:text-[#FFF2C6]"
            >
              {prompt}
            </button>
          ))}
        </div>
      </section>

      {/* =====================================================================
          MAIN TAROT ALTAR STAGE — Idle Fan / Shuffling / 3-Card 3D Spread
         ===================================================================== */}
      <section className="relative">
        <AnimatePresence mode="wait">
          {/* STAGE 1: IDLE ATMOSPHERIC FAN */}
          {phase === "idle" ? (
            <motion.div
              key="idle-stage"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="cosmic-glass relative overflow-hidden rounded-3xl px-5 py-12 text-center sm:px-10 sm:py-16"
            >
              {/* Subtle Altar Radial Halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(232, 197, 116, 0.35) 0%, rgba(168, 85, 247, 0.25) 55%, transparent 75%)",
                }}
              />

              {/* Atmospheric Floating Fan of Sacred Face-Down Tarot Cards */}
              <div
                onClick={handleDrawCards}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleDrawCards();
                  }
                }}
                aria-label="Chạm vào bộ bài Tarot để xáo bài và rút 3 lá"
                className="group relative mx-auto mb-10 flex h-64 w-full max-w-md cursor-pointer items-center justify-center focus:outline-none sm:h-72"
              >
                {IDLE_FAN_CARDS.map((fan, idx) => (
                  <motion.div
                    key={fan.id}
                    initial={false}
                    animate={
                      prefersReducedMotion
                        ? { rotate: fan.rotate, x: fan.x * 0.72, y: fan.y }
                        : {
                            rotate: fan.rotate,
                            x: fan.x * 0.72,
                            y: [fan.y, fan.y - 8, fan.y],
                          }
                    }
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: fan.y - 16, scale: 1.05 }
                    }
                    transition={{
                      y: {
                        duration: 3.4 + (idx % 3) * 0.45,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: idx * 0.16,
                      },
                      rotate: { duration: 0.4 },
                    }}
                    style={{ zIndex: fan.z }}
                    className="absolute h-52 w-32 rounded-[16px] shadow-[0_18px_40px_-10px_rgba(3,4,10,0.92),0_0_24px_-8px_rgba(232,197,116,0.28)] transition-shadow duration-300 group-hover:shadow-[0_22px_48px_-10px_rgba(3,4,10,0.95),0_0_32px_-4px_rgba(232,197,116,0.45)] sm:h-60 sm:w-36"
                  >
                    <TarotCardBackSVG />
                  </motion.div>
                ))}
              </div>

              {/* Mystical Invitation Copy */}
              <div className="relative z-10 mx-auto max-w-xl space-y-3">
                <p className="text-xs font-medium tracking-[0.22em] text-[#E8C574] uppercase">
                  Trải Bài 3 Lá Ẩn Chính — Quá Khứ • Hiện Tại • Tương Lai
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#FFF2C6] sm:text-3xl">
                  Tĩnh Tâm Hít Thở & Lắng Nghe Tiếng Gọi Trực Giác
                </h2>
                <p className="text-sm leading-relaxed text-slate-300/85">
                  Hãy nghĩ về câu hỏi hoặc điều khiến tâm trí bạn trăn trở, sau đó chạm vào
                  bộ bài hoặc nhấn nút bên dưới để xáo 22 lá bài Ẩn Chính và đón nhận 3 thông
                  điệp dẫn lối từ vũ trụ.
                </p>

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={handleDrawCards}
                    disabled={phase !== "idle"}
                    className="cosmic-btn-gold text-sm"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Xáo Bài & Rút 3 Lá Ngay</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}

          {/* STAGE 2: SHUFFLING RITUAL */}
          {phase === "shuffling" ? (
            <motion.div
              key="shuffling-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="cosmic-glass relative flex min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-3xl px-6 py-16 text-center"
            >
              {/* Expanding Golden-Violet Shuffle Vortex */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scale: [0.85, 1.25, 0.95], opacity: [0.35, 0.78, 0.35] }
                }
                transition={{ duration: 0.75, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute h-64 w-64 rounded-full blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(247, 227, 168, 0.45) 0%, rgba(168, 85, 247, 0.38) 55%, transparent 75%)",
                }}
              />

              <div className="relative mb-8 flex h-56 w-48 items-center justify-center">
                {[-1, 0, 1].map((offset) => (
                  <motion.div
                    key={offset}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            x: [0, offset * 52, 0],
                            rotate: [0, offset * 14, 0],
                            scale: offset === 0 ? [1, 1.06, 1] : [0.96, 1, 0.96],
                          }
                    }
                    transition={{
                      duration: 0.65,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: Math.abs(offset) * 0.08,
                    }}
                    className="absolute h-52 w-32 rounded-[16px] shadow-[0_18px_40px_rgba(3,4,10,0.9)]"
                  >
                    <TarotCardBackSVG />
                  </motion.div>
                ))}
              </div>

              <p className="font-display relative z-10 text-xl font-semibold text-[#FFF2C6]">
                Đang Xáo Bộ Bài 22 Lá Ẩn Chính...
              </p>
              <p className="relative z-10 mt-1.5 text-sm text-slate-300/80">
                Vũ trụ đang kết nối năng lượng và sắp đặt 3 lá bài dành riêng cho bạn
              </p>
            </motion.div>
          ) : null}

          {/* STAGE 3: DRAWN 3-CARD SPREAD WITH 3D LEVITATING FLIP */}
          {phase === "ready" && drawnCards ? (
            <motion.div
              key={`spread-round-${drawRound}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              {/* Active Intention Banner & Progress Bar */}
              <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E8C574]/18 bg-[#0B0F29]/55 px-5 py-3.5 text-center backdrop-blur-md sm:flex-row sm:text-left">
                <div className="flex items-center gap-2.5 text-sm text-slate-200">
                  <Star className="h-4 w-4 shrink-0 text-[#E8C574]" />
                  {activeIntention ? (
                    <span>
                      Ý niệm gửi vũ trụ:{" "}
                      <strong className="font-medium text-[#FFF2C6]">
                        &ldquo;{activeIntention}&rdquo;
                      </strong>
                    </span>
                  ) : (
                    <span>
                      Chạm vào từng lá bài để lật mở thông điệp{" "}
                      <strong className="font-medium text-[#FFF2C6]">
                        Quá Khứ — Hiện Tại — Tương Lai
                      </strong>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-[#E8C574]">
                  <span>Đã lật {revealedCount}/3 lá</span>
                  <div className="flex gap-1">
                    {revealedSlots.map((isRev, idx) => (
                      <span
                        key={idx}
                        className={`h-2 w-2 rounded-full transition-all duration-300 ${
                          isRev
                            ? "bg-[#E8C574] shadow-[0_0_8px_rgba(232,197,116,0.9)]"
                            : "bg-slate-600/70"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* 3-Card Elevated Spread Grid */}
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6 lg:gap-10">
                {drawnCards.map((slot, idx) => {
                  const isRevealed = revealedSlots[idx];
                  const isFocused = focusedSlot === idx && isRevealed;

                  return (
                    <motion.div
                      key={`${drawRound}-${slot.position}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 26, scale: 0.94 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.55,
                        delay: prefersReducedMotion ? 0 : idx * 0.12,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="flex flex-col items-center"
                    >
                      {/* Slot Header Label (I. Quá Khứ / II. Hiện Tại / III. Tương Lai) */}
                      <div className="mb-4 text-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/30 bg-[#0B0F29]/75 px-3.5 py-1 text-xs font-semibold tracking-[0.14em] text-[#F7E3A8] uppercase">
                          <span>{ROMAN_SLOTS[idx]}.</span>
                          <span>{slot.positionTitle}</span>
                        </span>
                        <p className="mt-1.5 text-xs text-slate-400">
                          {slot.positionSubtitle}
                        </p>
                      </div>

                      {/* 3D Levitating Card Stage + Radiant Burst Halo */}
                      <div className="relative flex w-full max-w-[260px] items-center justify-center">
                        {/* Ambient Persistent Glow Behind Card */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute -inset-4 rounded-3xl blur-2xl transition-opacity duration-700 ${
                            isRevealed
                              ? isFocused
                                ? "opacity-85"
                                : "opacity-55"
                              : "opacity-25"
                          }`}
                          style={{
                            background: isRevealed
                              ? slot.isReversed
                                ? "radial-gradient(circle, rgba(168, 85, 247, 0.45) 0%, rgba(232, 197, 116, 0.16) 55%, transparent 76%)"
                                : "radial-gradient(circle, rgba(232, 197, 116, 0.45) 0%, rgba(168, 85, 247, 0.2) 55%, transparent 76%)"
                              : "radial-gradient(circle, rgba(129, 140, 248, 0.25) 0%, transparent 70%)",
                          }}
                        />

                        {/* Expanding Radiant Golden/Violet Burst Light Halo on Flip */}
                        <AnimatePresence>
                          {isRevealed && !prefersReducedMotion ? (
                            <motion.div
                              key={`burst-${drawRound}-${idx}`}
                              aria-hidden="true"
                              initial={{ scale: 0.45, opacity: 0.95 }}
                              animate={{ scale: 1.85, opacity: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{
                                duration: 0.95,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className="pointer-events-none absolute inset-0 rounded-full"
                              style={{
                                background: slot.isReversed
                                  ? "radial-gradient(circle, rgba(192, 132, 252, 0.72) 0%, rgba(168, 85, 247, 0.35) 38%, rgba(232, 197, 116, 0.15) 62%, transparent 74%)"
                                  : "radial-gradient(circle, rgba(255, 242, 198, 0.85) 0%, rgba(232, 197, 116, 0.42) 38%, rgba(168, 85, 247, 0.18) 62%, transparent 74%)",
                              }}
                            />
                          ) : null}
                        </AnimatePresence>

                        {/* Levitation Float Wrapper */}
                        <motion.div
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { y: [0, -7, 0] }
                          }
                          transition={{
                            duration: 4.2 + idx * 0.45,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: idx * 0.3,
                          }}
                          whileHover={
                            prefersReducedMotion ? undefined : { y: -10, scale: 1.025 }
                          }
                          className="relative aspect-[3/5] w-full"
                        >
                          <button
                            type="button"
                            onClick={() => handleCardClick(idx)}
                            aria-label={
                              isRevealed
                                ? `${slot.positionTitle}: ${slot.card.nameVi} (${slot.isReversed ? "Ngược" : "Xuôi"}) — Nhấn để xem luận giải chi tiết`
                                : `Lật lá bài ${slot.positionTitle}`
                            }
                            style={{
                              perspective: "1200px",
                              WebkitPerspective: "1200px",
                            }}
                            className={`perspective-1200 relative block h-full w-full cursor-pointer rounded-[20px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574] focus-visible:ring-offset-4 focus-visible:ring-offset-[#03040A] ${
                              isFocused
                                ? "ring-2 ring-[#E8C574]/85 ring-offset-2 ring-offset-[#03040A]"
                                : ""
                            }`}
                          >
                            {/* 3D Flipper Container */}
                            <motion.div
                              initial={false}
                              animate={{ rotateY: isRevealed ? 180 : 0 }}
                              transition={{
                                duration: prefersReducedMotion ? 0.2 : 0.85,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              style={{
                                transformStyle: "preserve-3d",
                                WebkitTransformStyle: "preserve-3d",
                              }}
                              className="preserve-3d relative h-full w-full"
                            >
                              {/* CARD BACK FACE (0 deg) */}
                              <div
                                style={{
                                  backfaceVisibility: "hidden",
                                  WebkitBackfaceVisibility: "hidden",
                                  transform: "rotateY(0deg) translateZ(1px)",
                                }}
                                className="backface-hidden absolute inset-0 overflow-hidden rounded-[18px] shadow-[0_22px_45px_-12px_rgba(3,4,10,0.92)]"
                              >
                                <TarotCardBackSVG />
                                <div className="pointer-events-none absolute inset-x-3 bottom-4 flex justify-center">
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/40 bg-[#050716]/94 px-3 py-1 text-[11px] font-medium text-[#F7E3A8] shadow-lg">
                                    <Sparkles className="h-3 w-3 text-[#E8C574]" />
                                    <span>Chạm để lật bài</span>
                                  </span>
                                </div>
                              </div>

                              {/* CARD FRONT FACE (180 deg) */}
                              <div
                                style={{
                                  backfaceVisibility: "hidden",
                                  WebkitBackfaceVisibility: "hidden",
                                  transform: "rotateY(180deg) translateZ(1px)",
                                }}
                                className="backface-hidden absolute inset-0 overflow-hidden rounded-[18px] shadow-[0_24px_50px_-12px_rgba(3,4,10,0.95)]"
                              >
                                <TarotCardFrontArtwork
                                  card={slot.card}
                                  isReversed={slot.isReversed}
                                  showOrientation
                                />
                              </div>
                            </motion.div>
                          </button>
                        </motion.div>
                      </div>

                      {/* Micro Caption Under Card */}
                      <div className="mt-4 min-h-[28px] text-center">
                        {isRevealed ? (
                          <button
                            type="button"
                            onClick={() => handleCardClick(idx)}
                            className={`cursor-pointer text-xs font-medium transition-colors ${
                              isFocused
                                ? "text-[#FFF2C6]"
                                : "text-[#E8C574]/80 hover:text-[#FFF2C6]"
                            }`}
                          >
                            {slot.card.numeral} • {slot.card.nameVi} (
                            {slot.isReversed ? "Ngược" : "Xuôi"})
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400/80">
                            Đang chờ bạn khai mở...
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>

      {/* =====================================================================
          DETAILED INTERPRETATION SECTION — Revealed Cards Deep Readings
         ===================================================================== */}
      <AnimatePresence>
        {phase === "ready" && drawnCards && revealedCount > 0 ? (
          <motion.section
            key={`readings-${drawRound}`}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            {/* Section Header & Quick Filter Tabs */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#E8C574]/18 pb-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] text-[#E8C574] uppercase">
                  Luận Giải Chi Tiết
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold text-[#FFF2C6]">
                  Thông Điệp Từ Những Lá Bài Đã Lật
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setReadingFilter("all")}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                    readingFilter === "all"
                      ? "border-[#E8C574]/75 bg-[#E8C574]/20 text-[#FFF2C6]"
                      : "border-[#E8C574]/22 bg-[#0B0F29]/65 text-slate-300 hover:border-[#E8C574]/45"
                  }`}
                >
                  Tất cả ({revealedCount})
                </button>
                {drawnCards.map((slot, idx) =>
                  revealedSlots[idx] ? (
                    <button
                      key={slot.position}
                      type="button"
                      onClick={() => {
                        setReadingFilter(idx);
                        setFocusedSlot(idx);
                      }}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                        readingFilter === idx
                          ? "border-[#E8C574]/75 bg-[#E8C574]/20 text-[#FFF2C6]"
                          : "border-[#E8C574]/22 bg-[#0B0F29]/65 text-slate-300 hover:border-[#E8C574]/45"
                      }`}
                    >
                      {ROMAN_SLOTS[idx]}. {slot.positionTitle}
                    </button>
                  ) : null
                )}
              </div>
            </div>

            {/* Stacked Editorial Interpretation Panels */}
            <div className="space-y-6">
              {visibleReadingIndices.map((idx) => {
                const slot = drawnCards[idx];
                const { card, isReversed } = slot;
                const isHighlighted = focusedSlot === idx;
                const summaryText = isReversed
                  ? card.reversedSummary
                  : card.uprightSummary;
                const loveText = isReversed ? card.loveReversed : card.loveUpright;
                const careerText = isReversed
                  ? card.careerReversed
                  : card.careerUpright;

                return (
                  <motion.article
                    key={`${drawRound}-reading-${slot.position}`}
                    ref={(el) => {
                      readingRefs.current[idx] = el;
                    }}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className={`cosmic-glass relative overflow-hidden rounded-2xl p-6 transition-all duration-300 sm:p-7 ${
                      isHighlighted
                        ? "border-[#E8C574]/60 shadow-[0_0_40px_-10px_rgba(232,197,116,0.28)]"
                        : ""
                    }`}
                  >
                    {/* Subtle Accent Corner Glow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full opacity-20 blur-3xl"
                      style={{
                        background: isReversed ? "#A855F7" : card.accentColor,
                      }}
                    />

                    {/* Card Identity Header */}
                    <div className="relative z-10 flex flex-col justify-between gap-4 border-b border-[#E8C574]/16 pb-5 sm:flex-row sm:items-start">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-full border border-[#E8C574]/40 bg-[#E8C574]/14 px-3 py-0.5 text-xs font-semibold tracking-wider text-[#FFF2C6] uppercase">
                            {ROMAN_SLOTS[idx]}. {slot.positionTitle}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              isReversed
                                ? "border-[#A855F7]/55 bg-[#3B0764]/65 text-[#E9D5FF]"
                                : "border-[#E8C574]/45 bg-[#E8C574]/12 text-[#F7E3A8]"
                            }`}
                          >
                            {isReversed ? "Lá Ngược — Chuyển Hóa Nội Tâm" : "Lá Xuôi — Năng Lượng Thuận"}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs ${ELEMENT_BADGE_STYLE[card.element]}`}
                          >
                            Nguyên tố {card.element}
                          </span>
                        </div>

                        <h3 className="font-display text-2xl font-bold text-[#FFF2C6] sm:text-[1.7rem]">
                          {card.numeral}. {card.nameVi}{" "}
                          <span className="font-sans text-base font-normal text-[#E8C574]/75">
                            ({card.nameEn})
                          </span>
                        </h3>
                        <p className="text-xs text-slate-400">
                          Nguyên mẫu:{" "}
                          <span className="text-slate-200">{card.archetype}</span> • Chủ tinh:{" "}
                          <span className="text-slate-200">{card.rulingPlanet}</span>
                        </p>
                      </div>

                      {/* Keywords Energy Pills */}
                      <div className="flex flex-wrap gap-1.5 sm:max-w-xs sm:justify-end">
                        {card.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full border border-[#E8C574]/22 bg-[#070A1C]/75 px-2.5 py-1 text-xs text-[#F7E3A8]/90"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* General Summary */}
                    <div className="relative z-10 mt-5 space-y-2">
                      <h4 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#E8C574] uppercase">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Luận Giải Tổng Quan ({isReversed ? "Chiều Ngược" : "Chiều Xuôi"})
                        </span>
                      </h4>
                      <p className="text-sm leading-7 text-slate-200 sm:text-[15px]">
                        {summaryText}
                      </p>
                    </div>

                    {/* Love & Career Two-Column Panels */}
                    <div className="relative z-10 mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-rose-400/20 bg-[#0B0F29]/65 p-4">
                        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-rose-200">
                          <Heart className="h-4 w-4 text-rose-400" />
                          <span>Tình Duyên & Kết Nối</span>
                        </h4>
                        <p className="text-sm leading-relaxed text-slate-300">
                          {loveText}
                        </p>
                      </div>

                      <div className="rounded-xl border border-sky-400/20 bg-[#0B0F29]/65 p-4">
                        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-sky-200">
                          <Briefcase className="h-4 w-4 text-sky-400" />
                          <span>Công Việc & Sự Nghiệp</span>
                        </h4>
                        <p className="text-sm leading-relaxed text-slate-300">
                          {careerText}
                        </p>
                      </div>
                    </div>

                    {/* Cosmic Advice Gold-Bordered Callout */}
                    <blockquote className="relative z-10 mt-5 rounded-xl border border-[#E8C574]/30 border-l-[3px] border-l-[#E8C574] bg-gradient-to-r from-[#E8C574]/10 via-[#0B0F29]/75 to-transparent px-4 py-3.5">
                      <p className="text-[11px] font-semibold tracking-[0.18em] text-[#E8C574] uppercase">
                        Thông Điệp Vũ Trụ
                      </p>
                      <p className="font-display mt-1 text-base leading-relaxed text-[#FFF2C6] italic">
                        &ldquo;{card.cosmicAdvice}&rdquo;
                      </p>
                    </blockquote>
                  </motion.article>
                );
              })}
            </div>

            {/* Three-Card Synthesis Banner when all 3 cards are revealed */}
            {allRevealed ? (
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="cosmic-glass cosmic-border-sweep rounded-2xl p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#E8C574] uppercase">
                      Tổng Hòa Dòng Chảy 3 Lá Bài
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#FFF2C6]">
                      {drawnCards[0].card.nameVi} → {drawnCards[1].card.nameVi} →{" "}
                      {drawnCards[2].card.nameVi}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border border-[#E8C574]/30 bg-[#0B0F29]/80 px-3 py-1 text-[#F7E3A8]">
                      Xuôi: {drawnCards.filter((c) => !c.isReversed).length} • Ngược:{" "}
                      {drawnCards.filter((c) => c.isReversed).length}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Hành trình của bạn chuyển dịch từ năng lượng{" "}
                  <strong className="text-[#F7E3A8]">
                    {drawnCards[0].card.archetype}
                  </strong>{" "}
                  trong quá khứ, đi qua bài học{" "}
                  <strong className="text-[#F7E3A8]">
                    {drawnCards[1].card.archetype}
                  </strong>{" "}
                  ở hiện tại và mở ra chân trời{" "}
                  <strong className="text-[#F7E3A8]">
                    {drawnCards[2].card.archetype}
                  </strong>{" "}
                  phía trước. Hãy lắng nghe trực giác và bước đi vững vàng theo nhịp điệu
                  riêng của mình.
                </p>
              </motion.div>
            ) : null}
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* =====================================================================
          COLLAPSIBLE 22 MAJOR ARCANA LIBRARY EXPLORER
         ===================================================================== */}
      <section className="cosmic-glass overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={() => setLibraryOpen((prev) => !prev)}
          aria-expanded={libraryOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#E8C574]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]/70"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8C574]/35 bg-[#0B0F29]/80 text-[#E8C574]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#FFF2C6]">
                Thư Viện 22 Lá Ẩn Chính (Major Arcana)
              </h2>
              <p className="text-xs text-slate-400">
                Tra cứu biểu tượng thiêng, nguyên tố và ý nghĩa Xuôi / Ngược của trọn bộ 22
                lá bài cổ điển
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574]/28 bg-[#0B0F29]/75 px-3 py-1.5 text-xs font-medium text-[#E8C574]">
            <span>{libraryOpen ? "Thu gọn" : "Mở thư viện"}</span>
            {libraryOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {libraryOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-[#E8C574]/15"
            >
              <div className="space-y-5 p-6">
                {/* Element Filter Bar */}
                <div className="flex flex-wrap items-center gap-2">
                  {ELEMENT_FILTERS.map((el) => (
                    <button
                      key={el}
                      type="button"
                      onClick={() => setElementFilter(el)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-all ${
                        elementFilter === el
                          ? "border-[#E8C574]/75 bg-[#E8C574]/20 text-[#FFF2C6]"
                          : "border-[#E8C574]/20 bg-[#0B0F29]/65 text-slate-300 hover:border-[#E8C574]/45"
                      }`}
                    >
                      {el}
                    </button>
                  ))}
                </div>

                {/* Compact 22-Card Explorer Grid */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {filteredLibraryCards.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setInspectedCard(card);
                        setInspectReversed(false);
                      }}
                      className="group aspect-[3/5] cursor-pointer rounded-[18px] text-left transition-transform duration-300 hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C574]"
                    >
                      <TarotCardFrontArtwork
                        card={card}
                        showOrientation={false}
                        compact
                        className="transition-shadow duration-300 group-hover:border-[#E8C574] group-hover:shadow-[0_14px_30px_-8px_rgba(232,197,116,0.35)]"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>

      {/* =====================================================================
          LIBRARY CARD INSPECTION MODAL
         ===================================================================== */}
      <AnimatePresence>
        {inspectedCard ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectedCard(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#03040A]/82 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Chi tiết lá bài ${inspectedCard.nameVi}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="cosmic-glass relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-7"
            >
              <button
                type="button"
                onClick={() => setInspectedCard(null)}
                aria-label="Đóng cửa sổ chi tiết lá bài"
                className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E8C574]/30 bg-[#0B0F29]/85 text-slate-300 transition-colors hover:border-[#E8C574] hover:text-[#FFF2C6]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-[210px_1fr]">
                {/* Left: Preview Card + Xuôi / Ngược Toggle */}
                <div className="flex flex-col items-center gap-3">
                  <div className="aspect-[3/5] w-48 sm:w-52">
                    <TarotCardFrontArtwork
                      card={inspectedCard}
                      isReversed={inspectReversed}
                      showOrientation
                    />
                  </div>
                  <div className="inline-flex rounded-full border border-[#E8C574]/28 bg-[#070A1C]/90 p-1">
                    <button
                      type="button"
                      onClick={() => setInspectReversed(false)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                        !inspectReversed
                          ? "bg-[#E8C574]/25 text-[#FFF2C6]"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      Lá Xuôi
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectReversed(true)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                        inspectReversed
                          ? "bg-[#A855F7]/30 text-[#E9D5FF]"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      Lá Ngược
                    </button>
                  </div>
                </div>

                {/* Right: Complete Archetype Details */}
                <div className="space-y-4 pr-2">
                  <div>
                    <p className="text-xs font-medium tracking-[0.18em] text-[#E8C574] uppercase">
                      Ẩn Chính {inspectedCard.numeral} • {inspectedCard.archetype}
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-bold text-[#FFF2C6]">
                      {inspectedCard.nameVi}{" "}
                      <span className="font-sans text-sm font-normal text-slate-400">
                        ({inspectedCard.nameEn})
                      </span>
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Nguyên tố: <strong className="text-slate-200">{inspectedCard.element}</strong> • Chủ
                      tinh: <strong className="text-slate-200">{inspectedCard.rulingPlanet}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {inspectedCard.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-[#E8C574]/25 bg-[#0B0F29]/80 px-2.5 py-0.5 text-xs text-[#F7E3A8]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-3 text-sm leading-relaxed text-slate-300">
                    <div>
                      <p className="mb-1 text-xs font-semibold tracking-wider text-[#E8C574] uppercase">
                        Luận Giải ({inspectReversed ? "Ngược" : "Xuôi"})
                      </p>
                      <p>
                        {inspectReversed
                          ? inspectedCard.reversedSummary
                          : inspectedCard.uprightSummary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-rose-400/20 bg-[#0B0F29]/60 p-3">
                        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-rose-200">
                          <Heart className="h-3.5 w-3.5 text-rose-400" />
                          <span>Tình Duyên</span>
                        </p>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {inspectReversed
                            ? inspectedCard.loveReversed
                            : inspectedCard.loveUpright}
                        </p>
                      </div>

                      <div className="rounded-xl border border-sky-400/20 bg-[#0B0F29]/60 p-3">
                        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-sky-200">
                          <Briefcase className="h-3.5 w-3.5 text-sky-400" />
                          <span>Sự Nghiệp</span>
                        </p>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {inspectReversed
                            ? inspectedCard.careerReversed
                            : inspectedCard.careerUpright}
                        </p>
                      </div>
                    </div>

                    <blockquote className="rounded-xl border border-[#E8C574]/28 border-l-2 border-l-[#E8C574] bg-[#E8C574]/8 px-3.5 py-2.5">
                      <p className="font-display text-sm text-[#FFF2C6] italic">
                        &ldquo;{inspectedCard.cosmicAdvice}&rdquo;
                      </p>
                    </blockquote>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default TarotReaderClient;
