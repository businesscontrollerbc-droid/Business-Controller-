import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  resolveMediaSrc,
  type WebsiteFeatureCard,
  type WebsiteHeroSlide,
  type WebsiteLang,
  type WebsitePhoneScreen,
} from '../lib/websiteSchema';

/** Shortest signed modular offset in [-total/2, total/2] */
function wrapSigned(value: number, total: number): number {
  if (total <= 1) return 0;
  return ((((value + total / 2) % total) + total) % total) - total / 2;
}

function useContainerStepWidth(breakpoints: { mobile: number; tablet: number; desktop: number }) {
  const [stepW, setStepW] = useState<number>(() => {
    if (typeof window === 'undefined') return breakpoints.desktop;
    const w = window.innerWidth;
    return w < 640 ? breakpoints.mobile : w < 1024 ? breakpoints.tablet : breakpoints.desktop;
  });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setStepW(w < 640 ? breakpoints.mobile : w < 1024 ? breakpoints.tablet : breakpoints.desktop);
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, [breakpoints.desktop, breakpoints.mobile, breakpoints.tablet]);

  return stepW;
}

interface CircularSwipeEngine {
  dragPx: MotionValue<number>;
  stepTo: (targetIdx: number, directionHint?: number) => void;
  stepBy: (delta: 1 | -1, startingOffsetPx?: number) => void;
  swipeHandlers: {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => void;
  };
  barHandlers: {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => void;
  };
  wasDraggedRecently: () => boolean;
  pauseAutoPlay: (ms?: number) => void;
}

function useCircularSwipeEngine(
  count: number,
  activeIdx: number,
  onChange: (nextIdx: number) => void,
  stepWidth: number,
  autoPlayMs?: number
): CircularSwipeEngine {
  const prefersReduced = useReducedMotion();
  const dragPx = useMotionValue(0);
  const activeAnimRef = useRef<ReturnType<typeof animate> | null>(null);
  const pausedUntilRef = useRef<number>(0);
  const lastDragAtRef = useRef<number>(0);

  // Stage pointer state
  const gestureRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    locked: 'x' | 'y' | null;
    samples: Array<{ t: number; x: number }>;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    locked: null,
    samples: [],
  });

  // Indicator bar scrub state
  const barRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    moved: false,
  });

  const pauseAutoPlay = useCallback((ms = 7500) => {
    pausedUntilRef.current = Date.now() + ms;
  }, []);

  const settleToZero = useCallback(
    (velocityPxPerSec = 0) => {
      activeAnimRef.current?.stop();
      if (prefersReduced) {
        dragPx.set(0);
        return;
      }
      activeAnimRef.current = animate(dragPx, 0, {
        type: 'spring',
        stiffness: 265,
        damping: 29,
        mass: 0.85,
        velocity: velocityPxPerSec,
      });
    },
    [dragPx, prefersReduced]
  );

  const stepBy = useCallback(
    (delta: 1 | -1, startingOffsetPx?: number) => {
      if (count <= 1) {
        settleToZero();
        return;
      }
      pauseAutoPlay();
      const next = (((activeIdx + delta) % count) + count) % count;
      const basePx = startingOffsetPx ?? 0;
      // If moving to +1 (next card from right), previous 0px becomes +stepWidth relative to new activeIdx
      dragPx.set(basePx + delta * stepWidth);
      onChange(next);
      settleToZero();
    },
    [activeIdx, count, dragPx, onChange, pauseAutoPlay, settleToZero, stepWidth]
  );

  const stepTo = useCallback(
    (targetIdx: number, directionHint?: number) => {
      if (count <= 1) return;
      const normalized = (((targetIdx % count) + count) % count);
      if (normalized === activeIdx) {
        settleToZero();
        return;
      }
      pauseAutoPlay();
      let delta = directionHint ?? wrapSigned(normalized - activeIdx, count);
      if (delta === 0) delta = 1;
      dragPx.set(dragPx.get() + delta * stepWidth);
      onChange(normalized);
      settleToZero();
    },
    [activeIdx, count, dragPx, onChange, pauseAutoPlay, settleToZero, stepWidth]
  );

  useEffect(() => {
    if (!autoPlayMs || count <= 1) return;
    const timer = window.setInterval(() => {
      if (gestureRef.current.active || barRef.current.active) return;
      if (Date.now() < pausedUntilRef.current) return;
      stepBy(1, 0);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [autoPlayMs, count, stepBy]);

  useEffect(() => {
    return () => activeAnimRef.current?.stop();
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (count <= 1 || e.button > 0) return;
      // Allow clicking real buttons/links without starting drag capture prematurely
      activeAnimRef.current?.stop();
      const now = performance.now();
      gestureRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        locked: null,
        samples: [{ t: now, x: e.clientX }],
      };
      pauseAutoPlay();
    },
    [count, pauseAutoPlay]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const g = gestureRef.current;
      if (!g.active || e.pointerId !== g.pointerId) return;

      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;

      if (g.locked === null) {
        if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx) * 1.1) {
          g.locked = 'y';
          g.active = false;
          return;
        }
        if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) {
          g.locked = 'x';
          lastDragAtRef.current = Date.now();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        } else {
          return;
        }
      }

      if (g.locked === 'x') {
        lastDragAtRef.current = Date.now();
        dragPx.set(dx);
        const now = performance.now();
        g.samples.push({ t: now, x: e.clientX });
        if (g.samples.length > 6) g.samples.shift();
      }
    },
    [dragPx]
  );

  const finishStageGesture = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const g = gestureRef.current;
      if (!g.active || e.pointerId !== g.pointerId) return;
      g.active = false;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }

      if (g.locked !== 'x') {
        if (Math.abs(dragPx.get()) > 0.5) settleToZero();
        return;
      }

      lastDragAtRef.current = Date.now();
      const dx = e.clientX - g.startX;
      const samples = g.samples;
      let vx = 0;
      if (samples.length >= 2) {
        const first = samples[0];
        const last = samples[samples.length - 1];
        const dt = (last.t - first.t) / 1000;
        if (dt > 0.005) vx = (last.x - first.x) / dt;
      }

      const threshold = Math.min(82, stepWidth * 0.18);
      if (dx < -threshold || vx < -260) {
        const stepShift: 1 | -1 = count === 2 && activeIdx === 1 ? -1 : 1;
        stepBy(stepShift, dx);
      } else if (dx > threshold || vx > 260) {
        const stepShift: 1 | -1 = count === 2 && activeIdx === 0 ? 1 : -1;
        stepBy(stepShift, dx);
      } else {
        settleToZero(vx);
      }
    },
    [activeIdx, count, dragPx, settleToZero, stepBy, stepWidth]
  );

  // Scrubbable / swipeable indicator bar handlers
  const onBarPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (count <= 1 || e.button > 0) return;
      activeAnimRef.current?.stop();
      barRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        moved: false,
      };
      pauseAutoPlay();
    },
    [count, pauseAutoPlay]
  );

  const onBarPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const b = barRef.current;
      if (!b.active || e.pointerId !== b.pointerId) return;
      const dx = e.clientX - b.startX;
      if (!b.moved && Math.abs(dx) > 4) {
        b.moved = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      if (!b.moved) return;

      // Map bar swipe sensitively so 44px finger slide = 1 full slide transition smoothly
      const barStepPx = 44;
      const scaledDrag = -dx * (stepWidth / barStepPx);
      if (Math.abs(scaledDrag) >= stepWidth * 0.65) {
        const dir: 1 | -1 = scaledDrag < 0 ? 1 : -1;
        b.startX = e.clientX;
        stepBy(dir, 0);
      } else {
        dragPx.set(scaledDrag);
      }
    },
    [dragPx, stepBy, stepWidth]
  );

  const onBarPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const b = barRef.current;
      if (!b.active || e.pointerId !== b.pointerId) return;
      b.active = false;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      if (!b.moved) return;
      const dx = e.clientX - b.startX;
      if (dx < -14) {
        stepBy(1, dragPx.get());
      } else if (dx > 14) {
        stepBy(-1, dragPx.get());
      } else {
        settleToZero();
      }
    },
    [dragPx, settleToZero, stepBy]
  );

  const wasDraggedRecently = useCallback(() => {
    return Date.now() - lastDragAtRef.current < 180;
  }, []);

  return {
    dragPx,
    stepTo,
    stepBy,
    swipeHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishStageGesture,
      onPointerCancel: finishStageGesture,
    },
    barHandlers: {
      onPointerDown: onBarPointerDown,
      onPointerMove: onBarPointerMove,
      onPointerUp: onBarPointerUp,
      onPointerCancel: onBarPointerUp,
    },
    wasDraggedRecently,
    pauseAutoPlay,
  };
}

/** Smooth finger-scrubbable & tappable bottom dot/pill progress strip */
function SwipeableBarStrip({
  count,
  activeIdx,
  primaryColor,
  barHandlers,
  onSelect,
  labelPrefix = 'Slide',
}: {
  count: number;
  activeIdx: number;
  primaryColor: string;
  barHandlers: CircularSwipeEngine['barHandlers'];
  onSelect: (idx: number) => void;
  labelPrefix?: string;
}) {
  if (count <= 1) return null;
  return (
    <div
      {...barHandlers}
      className="mx-auto mt-3 inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-full bg-white/95 border border-slate-200/90 shadow-xs touch-none select-none cursor-grab active:cursor-grabbing"
      aria-label="Swipe or tap indicator bar"
    >
      {Array.from({ length: count }).map((_, idx) => {
        const isActive = idx === activeIdx;
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(idx);
            }}
            aria-label={`${labelPrefix} ${idx + 1}`}
            className="h-5 flex items-center justify-center px-0.5 cursor-pointer focus:outline-none"
          >
            <motion.span
              layout
              transition={{ type: 'spring', stiffness: 430, damping: 32 }}
              className="block h-2 rounded-full"
              style={{
                width: isActive ? 34 : 9,
                backgroundColor: isActive ? primaryColor : '#CBD5E1',
              }}
            />
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 1. ULTRA-WIDE PURE-COLOR HERO POSTER CAROUSEL (ZERO NAVY OVERLAY!)
 * ============================================================================ */
function HeroSlideCard({
  slide,
  idx,
  total,
  activeIdx,
  stepWidth,
  dragPx,
  lang,
  primaryColor,
  fallbackImg,
  onActivate,
  onSelect,
}: {
  slide: WebsiteHeroSlide;
  idx: number;
  total: number;
  activeIdx: number;
  stepWidth: number;
  dragPx: MotionValue<number>;
  lang: WebsiteLang;
  primaryColor: string;
  fallbackImg: string;
  onActivate: () => void;
  onSelect: () => void;
}) {
  const rel = useTransform(dragPx, (d) => {
    const progress = d / stepWidth;
    if (total === 2) return idx - activeIdx + progress;
    return wrapSigned(idx - activeIdx + progress, total);
  });

  const x = useTransform(rel, (r) => r * stepWidth);
  const scale = useTransform(rel, [-2, -1, 0, 1, 2], [0.82, 0.91, 1, 0.91, 0.82]);
  const rotateY = useTransform(rel, [-2, -1, 0, 1, 2], [8, 4.5, 0, -4.5, -8]);
  const opacity = useTransform(rel, [-2, -1.35, -1, 0, 1, 1.35, 2], [0, 0.65, 0.86, 1, 0.86, 0.65, 0]);
  const zIndex = useTransform(rel, (r) => Math.round(40 - Math.abs(r) * 10));

  const title = (lang === 'en' ? slide.titleEn : slide.titleBn).trim();
  const subtitle = (lang === 'en' ? slide.subtitleEn : slide.subtitleBn).trim();
  const kicker = (lang === 'en' ? slide.kickerEn : slide.kickerBn).trim();
  const cta = (lang === 'en' ? slide.ctaEn : slide.ctaBn).trim();
  const hasFooterText = Boolean(title || subtitle || kicker || cta);
  const isCenter = idx === activeIdx;

  return (
    <motion.div
      style={{ x, scale, rotateY, opacity, zIndex, willChange: 'transform, opacity' }}
      whileTap={{ scale: 0.985 }}
      onClick={() => {
        if (isCenter) onActivate();
        else onSelect();
      }}
      className={`absolute w-[91vw] sm:w-[76vw] md:w-[68vw] max-w-[850px] rounded-2xl sm:rounded-3xl overflow-hidden bg-white border transition-shadow duration-300 select-none cursor-grab active:cursor-grabbing ${
        isCenter ? 'border-slate-200/90 shadow-xl' : 'border-slate-200/60 shadow-sm'
      }`}
    >
      {/* Pure, Crystal-Clear Poster Canvas — ZERO navy tint / gradient scrim */}
      <div className="relative w-full h-[250px] sm:h-[360px] md:h-[430px] bg-white flex items-center justify-center overflow-hidden">
        <img
          src={resolveMediaSrc(slide.imageUrl, fallbackImg)}
          alt={title || 'Business Controller Poster'}
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-contain bg-white opacity-100 select-none pointer-events-none"
        />
      </div>

      {/* Optional clean white editorial bar ONLY below the poster when admin enters text */}
      {hasFooterText && (
        <div className="px-5 sm:px-7 py-4 bg-white border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            {kicker && (
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                {kicker}
              </p>
            )}
            {title && (
              <h2 className="font-display font-extrabold text-[#0A192F] text-base sm:text-xl leading-snug text-balance">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                {subtitle}
              </p>
            )}
          </div>
          {cta && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onActivate();
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold shrink-0 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: primaryColor }}
            >
              <span>{cta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}

export function UltraWideHeroCarousel({
  slides,
  activeIdx,
  onChange,
  lang,
  primaryColor,
  fallbackImg,
  onAction,
}: {
  slides: WebsiteHeroSlide[];
  activeIdx: number;
  onChange: (idx: number) => void;
  lang: WebsiteLang;
  primaryColor: string;
  fallbackImg: string;
  onAction: (actionType: string, target: string) => void;
}) {
  const stepWidth = useContainerStepWidth({ mobile: 356, tablet: 585, desktop: 865 });
  const engine = useCircularSwipeEngine(slides.length, activeIdx, onChange, stepWidth, 5800);

  if (slides.length === 0) return null;

  const hasAnyFooterText = slides.some(
    (s) =>
      (lang === 'en' ? s.titleEn : s.titleBn).trim() ||
      (lang === 'en' ? s.subtitleEn : s.subtitleBn).trim() ||
      (lang === 'en' ? s.ctaEn : s.ctaBn).trim()
  );

  return (
    <section className="w-full pt-4 sm:pt-6 pb-2 overflow-x-clip">
      <div
        {...engine.swipeHandlers}
        className={`relative w-full flex items-center justify-center touch-pan-y [perspective:1400px] ${
          hasAnyFooterText
            ? 'h-[365px] sm:h-[470px] md:h-[535px]'
            : 'h-[268px] sm:h-[378px] md:h-[448px]'
        }`}
      >
        {slides.map((slide, idx) => (
          <HeroSlideCard
            key={slide.id}
            slide={slide}
            idx={idx}
            total={slides.length}
            activeIdx={activeIdx}
            stepWidth={stepWidth}
            dragPx={engine.dragPx}
            lang={lang}
            primaryColor={primaryColor}
            fallbackImg={fallbackImg}
            onActivate={() => {
              if (!engine.wasDraggedRecently()) onAction(slide.actionType, slide.target);
            }}
            onSelect={() => {
              if (!engine.wasDraggedRecently()) engine.stepTo(idx);
            }}
          />
        ))}

        {slides.length > 1 && (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => engine.stepBy(-1)}
              aria-label="Previous Poster"
              className="hidden lg:flex absolute left-6 top-1/2 -translate-y-1/2 z-50 w-11 h-11 rounded-full bg-white/95 border border-slate-200 shadow-lg text-slate-800 hover:bg-white items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => engine.stepBy(1)}
              aria-label="Next Poster"
              className="hidden lg:flex absolute right-6 top-1/2 -translate-y-1/2 z-50 w-11 h-11 rounded-full bg-white/95 border border-slate-200 shadow-lg text-slate-800 hover:bg-white items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </>
        )}
      </div>

      <div className="flex justify-center px-4">
        <SwipeableBarStrip
          count={slides.length}
          activeIdx={activeIdx}
          primaryColor={primaryColor}
          barHandlers={engine.barHandlers}
          onSelect={(idx) => engine.stepTo(idx)}
          labelPrefix="Poster"
        />
      </div>
    </section>
  );
}

/* ============================================================================
 * 2. ULTRA-WIDE 3D FEATURE SHOWCASE CAROUSEL (NO NAVY OVERLAY, 120FPS SWIPE)
 * ============================================================================ */
function ShowcaseDeckCard({
  card,
  idx,
  total,
  activeIdx,
  stepWidth,
  dragPx,
  lang,
  primaryColor,
  fallbackImg,
  onActivate,
  onSelect,
}: {
  card: WebsiteFeatureCard;
  idx: number;
  total: number;
  activeIdx: number;
  stepWidth: number;
  dragPx: MotionValue<number>;
  lang: WebsiteLang;
  primaryColor: string;
  fallbackImg: string;
  onActivate: () => void;
  onSelect: () => void;
}) {
  const rel = useTransform(dragPx, (d) => {
    const progress = d / stepWidth;
    if (total === 2) return idx - activeIdx + progress;
    return wrapSigned(idx - activeIdx + progress, total);
  });

  const x = useTransform(rel, (r) => r * stepWidth);
  const y = useTransform(rel, [-2, -1, 0, 1, 2], [14, 6, 0, 6, 14]);
  const scale = useTransform(rel, [-2, -1, 0, 1, 2], [0.74, 0.87, 1, 0.87, 0.74]);
  const rotateY = useTransform(rel, [-2, -1, 0, 1, 2], [18, 9, 0, -9, -18]);
  const opacity = useTransform(rel, [-2.35, -2, -1, 0, 1, 2, 2.35], [0, 0.36, 0.65, 1, 0.65, 0.36, 0]);
  const zIndex = useTransform(rel, (r) => Math.round(40 - Math.abs(r) * 10));

  const isCenter = idx === activeIdx;
  const tagText = (lang === 'en' ? card.tagEn : card.tagBn).trim();
  const metricText = (lang === 'en' ? card.metricEn : card.metricBn).trim();
  const titleText = (lang === 'en' ? card.titleEn : card.titleBn).trim();
  const descText = (lang === 'en' ? card.descEn : card.descBn).trim();

  return (
    <motion.div
      style={{ x, y, scale, rotateY, opacity, zIndex, willChange: 'transform, opacity' }}
      whileTap={{ scale: isCenter ? 0.98 : 0.92 }}
      onClick={() => {
        if (isCenter) onActivate();
        else onSelect();
      }}
      className={`absolute w-[244px] sm:w-[295px] md:w-[330px] rounded-3xl overflow-hidden bg-white border transition-shadow duration-300 select-none cursor-grab active:cursor-grabbing ${
        isCenter ? 'border-[#002764]/20 shadow-[0_22px_50px_-14px_rgba(10,25,47,0.22)]' : 'border-slate-200/80 shadow-md'
      }`}
    >
      {/* Pure crisp image surface — ZERO dark navy wash, ZERO opacity-85, ZERO overlapping badge */}
      <div className="w-full h-40 sm:h-48 relative overflow-hidden bg-white border-b border-slate-100">
        <img
          src={resolveMediaSrc(card.imageUrl, fallbackImg)}
          alt={titleText || 'Showcase Card'}
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-contain bg-white opacity-100 select-none pointer-events-none"
        />
      </div>

      <div className="p-4 sm:p-5 space-y-2 bg-white">
        {(tagText || metricText) && (
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 truncate">
            {tagText}
            {tagText && metricText ? ' · ' : ''}
            {metricText}
          </p>
        )}
        <h3 className="font-display text-base sm:text-lg font-bold text-[#0A192F] leading-snug line-clamp-1">
          {titleText}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 min-h-[34px]">
          {descText}
        </p>
        <div
          className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold"
          style={{ color: primaryColor }}
        >
          <span>{lang === 'en' ? 'Read Full Story' : 'পুরো আর্টিকেল পড়ুন'}</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </motion.div>
  );
}

export function UltraWideShowcaseCarousel({
  sectionRef,
  cards,
  activeIdx,
  onChange,
  lang,
  primaryColor,
  accentColor,
  fallbackImg,
  onAction,
  onBrowseAll,
}: {
  sectionRef?: React.RefObject<HTMLElement | null>;
  cards: WebsiteFeatureCard[];
  activeIdx: number;
  onChange: (idx: number) => void;
  lang: WebsiteLang;
  primaryColor: string;
  accentColor: string;
  fallbackImg: string;
  onAction: (actionType: string, target: string) => void;
  onBrowseAll?: () => void;
}) {
  const stepWidth = useContainerStepWidth({ mobile: 108, tablet: 185, desktop: 238 });
  const engine = useCircularSwipeEngine(cards.length, activeIdx, onChange, stepWidth);

  if (cards.length === 0) return null;

  return (
    <section ref={sectionRef} className="w-full pt-10 sm:pt-14 scroll-mt-24 overflow-x-clip">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
        <div className="text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
            {lang === 'en' ? 'EDITORIAL STORIES & MODULES' : 'নির্বাচিত আর্টিকেল ও ফিচার'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight mt-1">
            {lang === 'en' ? 'Explore What Drives Business Controller' : 'ব্যবসা নিয়ন্ত্রণের আধুনিক ফিচারসমূহ'}
          </h2>
          {onBrowseAll && (
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.96 }}
              onClick={onBrowseAll}
              className="mt-1.5 inline-flex items-center gap-1 text-xs sm:text-sm font-bold cursor-pointer"
              style={{ color: accentColor }}
            >
              <span>{lang === 'en' ? 'Browse all guides' : 'সব গাইড দেখুন'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => engine.stepBy(-1)}
            className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            style={{ color: primaryColor }}
            aria-label="Previous Showcase Card"
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => engine.stepBy(1)}
            className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            style={{ color: primaryColor }}
            aria-label="Next Showcase Card"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Ultra-Wide Full-Viewport 3D Pyramid Fan Stage */}
      <div
        {...engine.swipeHandlers}
        className="relative w-full h-[365px] sm:h-[405px] flex items-center justify-center touch-pan-y [perspective:1400px]"
      >
        {cards.map((card, idx) => (
          <ShowcaseDeckCard
            key={card.id}
            card={card}
            idx={idx}
            total={cards.length}
            activeIdx={activeIdx}
            stepWidth={stepWidth}
            dragPx={engine.dragPx}
            lang={lang}
            primaryColor={primaryColor}
            fallbackImg={fallbackImg}
            onActivate={() => {
              if (!engine.wasDraggedRecently()) onAction(card.actionType, card.target);
            }}
            onSelect={() => {
              if (!engine.wasDraggedRecently()) engine.stepTo(idx);
            }}
          />
        ))}
      </div>

      <div className="flex justify-center px-4">
        <SwipeableBarStrip
          count={cards.length}
          activeIdx={activeIdx}
          primaryColor={primaryColor}
          barHandlers={engine.barHandlers}
          onSelect={(idx) => engine.stepTo(idx)}
          labelPrefix="Feature Card"
        />
      </div>
    </section>
  );
}

/* ============================================================================
 * 3. ULTRA-SMOOTH 3D PHONE SHOWCASE CAROUSEL (120FPS SWIPE + SCRUB BAR)
 * ============================================================================ */
function PhoneMockupCard({
  screen,
  idx,
  total,
  activeIdx,
  stepWidth,
  dragPx,
  lang,
  primaryColor,
  accentColor,
  onSelect,
}: {
  screen: WebsitePhoneScreen;
  idx: number;
  total: number;
  activeIdx: number;
  stepWidth: number;
  dragPx: MotionValue<number>;
  lang: WebsiteLang;
  primaryColor: string;
  accentColor: string;
  onSelect: () => void;
}) {
  const rel = useTransform(dragPx, (d) => {
    const progress = d / stepWidth;
    if (total === 2) return idx - activeIdx + progress;
    return wrapSigned(idx - activeIdx + progress, total);
  });

  const x = useTransform(rel, (r) => r * stepWidth);
  const y = useTransform(rel, [-2, -1, 0, 1, 2], [16, 7, 0, 7, 16]);
  const scale = useTransform(rel, [-2, -1, 0, 1, 2], [0.72, 0.86, 1, 0.86, 0.72]);
  const rotateY = useTransform(rel, [-2, -1, 0, 1, 2], [16, 8, 0, -8, -16]);
  const opacity = useTransform(rel, [-2.35, -2, -1, 0, 1, 2, 2.35], [0, 0.4, 0.75, 1, 0.75, 0.4, 0]);
  const zIndex = useTransform(rel, (r) => Math.round(40 - Math.abs(r) * 10));

  const isCenter = idx === activeIdx;

  return (
    <motion.div
      style={{ x, y, scale, rotateY, opacity, zIndex, willChange: 'transform, opacity' }}
      whileTap={{ scale: isCenter ? 0.98 : 0.92 }}
      onClick={onSelect}
      className={`absolute w-[196px] sm:w-[222px] rounded-[28px] border-[6px] border-[#0F172A] bg-white shadow-2xl overflow-hidden text-left select-none cursor-grab active:cursor-grabbing ${
        isCenter ? 'ring-2 ring-[#0284C7]/40' : ''
      }`}
    >
      <div className="h-5 bg-[#0F172A] flex items-center justify-center">
        <span className="w-12 h-1.5 rounded-full bg-slate-700" />
      </div>
      <div className="p-3.5 space-y-3 bg-[#F8FAFC] min-h-[268px]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: primaryColor }}>
            {lang === 'en' ? screen.labelEn : screen.labelBn}
          </span>
          <span className="text-[9px] font-mono font-bold" style={{ color: accentColor }}>
            {screen.badge}
          </span>
        </div>
        <div className="rounded-xl text-white p-3 space-y-1" style={{ backgroundColor: primaryColor }}>
          <p className="text-[10px] text-cyan-200">{lang === 'en' ? screen.headlineEn : screen.headlineBn}</p>
          <p className="font-display text-lg font-extrabold leading-tight tabular-nums">{screen.amount}</p>
          <p className="text-[9.5px] text-slate-300 leading-snug">
            {lang === 'en' ? screen.subMetricEn : screen.subMetricBn}
          </p>
        </div>
        <div className="space-y-1.5">
          {screen.rows.map((row, rIdx) => (
            <div
              key={`${row.value}-${rIdx}`}
              className="flex items-center justify-between rounded-lg bg-white border border-slate-200 px-2.5 py-2"
            >
              <span className="text-[10px] text-slate-600 truncate pr-2">
                {lang === 'en' ? row.titleEn : row.titleBn}
              </span>
              <span className="text-[10px] font-bold text-[#0A192F] shrink-0 tabular-nums">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function UltraWidePhoneCarousel({
  screens,
  activeIdx,
  onChange,
  lang,
  primaryColor,
  accentColor,
}: {
  screens: WebsitePhoneScreen[];
  activeIdx: number;
  onChange: (idx: number) => void;
  lang: WebsiteLang;
  primaryColor: string;
  accentColor: string;
}) {
  const stepWidth = useContainerStepWidth({ mobile: 72, tablet: 116, desktop: 150 });
  const engine = useCircularSwipeEngine(screens.length, activeIdx, onChange, stepWidth);

  if (screens.length === 0) return null;

  return (
    <div className="w-full overflow-x-clip">
      <div
        {...engine.swipeHandlers}
        className="relative h-[345px] sm:h-[375px] flex items-center justify-center touch-pan-y [perspective:1200px]"
      >
        {screens.map((scr, idx) => (
          <PhoneMockupCard
            key={scr.id}
            screen={scr}
            idx={idx}
            total={screens.length}
            activeIdx={activeIdx}
            stepWidth={stepWidth}
            dragPx={engine.dragPx}
            lang={lang}
            primaryColor={primaryColor}
            accentColor={accentColor}
            onSelect={() => {
              if (!engine.wasDraggedRecently()) engine.stepTo(idx);
            }}
          />
        ))}
      </div>

      <div className="flex justify-center">
        <SwipeableBarStrip
          count={screens.length}
          activeIdx={activeIdx}
          primaryColor={primaryColor}
          barHandlers={engine.barHandlers}
          onSelect={(idx) => engine.stepTo(idx)}
          labelPrefix="Screen"
        />
      </div>
    </div>
  );
}
