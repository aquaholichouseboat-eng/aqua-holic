'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, ShieldCheck, Users } from 'lucide-react';
import { activities, Activity } from '@/data/activities';
import { urlForImage } from '@/lib/sanity/image';

interface ActivitiesProps {
  items?: Activity[];
  title?: string;
  highlight?: string;
  subtitle?: string;
}

type CardPosition = 'active' | 'prev' | 'next' | 'hidden-left' | 'hidden-right';

const AUTOPLAY_MS = 2500;
const TRANSITION_MS = 650;
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const DRAG_THRESHOLD_PX = 50;

export default function Activities({
  items,
  title,
  highlight,
  subtitle,
}: ActivitiesProps) {
  const sourceActivities = items && items.length > 0 ? items : activities;

  // Ensure at least 3 virtual cards so the 3-slot coverflow loop always works
  const displayActivities = useMemo(() => {
    if (sourceActivities.length === 0) return [];
    if (sourceActivities.length >= 3) return sourceActivities;
    const expanded: Activity[] = [];
    while (expanded.length < 3) {
      expanded.push(...sourceActivities);
    }
    return expanded;
  }, [sourceActivities]);

  const totalCards = displayActivities.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const didDragRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 639px)');

    setPrefersReducedMotion(reducedMq.matches);
    setIsMobile(mobileMq.matches);

    const onReducedChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);

    reducedMq.addEventListener('change', onReducedChange);
    mobileMq.addEventListener('change', onMobileChange);
    return () => {
      reducedMq.removeEventListener('change', onReducedChange);
      mobileMq.removeEventListener('change', onMobileChange);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || totalCards <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalCards);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, totalCards]);

  const goPrev = useCallback(() => {
    if (totalCards <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalCards) % totalCards);
  }, [totalCards]);

  const goNext = useCallback(() => {
    if (totalCards <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalCards);
  }, [totalCards]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    },
    [goPrev, goNext]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsPaused(true);
    didDragRef.current = false;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (start) {
      const deltaX = e.clientX - start.x;
      const deltaY = e.clientY - start.y;
      if (Math.abs(deltaX) >= DRAG_THRESHOLD_PX && Math.abs(deltaX) > Math.abs(deltaY)) {
        didDragRef.current = true;
        if (deltaX < 0) {
          goNext();
        } else {
          goPrev();
        }
      }
    }
    setIsPaused(false);
  };

  const getPositionForIndex = (index: number): CardPosition => {
    let offset = (index - activeIndex) % totalCards;
    if (offset < -totalCards / 2) offset += totalCards;
    if (offset > totalCards / 2) offset -= totalCards;

    if (offset === 0) return 'active';
    if (offset === -1) return 'prev';
    if (offset === 1) return 'next';
    return offset < 0 ? 'hidden-left' : 'hidden-right';
  };

  const getSlotStyles = (pos: CardPosition): React.CSSProperties => {
    const sideX = isMobile ? 26 : 62;
    const hiddenX = isMobile ? 48 : 92;

    const transition = prefersReducedMotion
      ? 'opacity 150ms linear'
      : `transform ${TRANSITION_MS}ms ${EASING}, opacity ${TRANSITION_MS}ms ${EASING}`;

    switch (pos) {
      case 'active':
        return {
          transform: 'translateX(0%) scale(1)',
          opacity: 1,
          zIndex: 30,
          pointerEvents: 'auto',
          willChange: 'transform',
          transition,
        };
      case 'prev':
        return {
          transform: `translateX(-${sideX}%) scale(0.83)`,
          opacity: 1,
          zIndex: 20,
          pointerEvents: 'auto',
          willChange: 'transform',
          transition,
        };
      case 'next':
        return {
          transform: `translateX(${sideX}%) scale(0.83)`,
          opacity: 1,
          zIndex: 20,
          pointerEvents: 'auto',
          willChange: 'transform',
          transition,
        };
      case 'hidden-left':
        return {
          transform: `translateX(-${hiddenX}%) scale(0.7)`,
          opacity: 0,
          zIndex: 10,
          pointerEvents: 'none',
          willChange: 'transform',
          transition,
        };
      case 'hidden-right':
        return {
          transform: `translateX(${hiddenX}%) scale(0.7)`,
          opacity: 0,
          zIndex: 10,
          pointerEvents: 'none',
          willChange: 'transform',
          transition,
        };
    }
  };

  const sectionTitle = title || 'Backwater';
  const sectionHighlight = highlight || 'Activities';
  const sectionSubtitle =
    subtitle ||
    "Experience thrilling speed boats, eco kayaking, scenic shikaras, and open boats across Kerala's most beautiful backwaters.";

  return (
    <section
      id="activities"
      className="relative py-[15px] bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-50 border-t border-slate-100 overflow-x-clip"
    >
      {/* Section Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-8 sm:mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4">
          <div>
            <h2 className="font-playfair text-2xl sm:text-4xl md:text-5xl font-semibold text-slate-800 leading-[1.2]">
              {sectionTitle} <span className="text-sky-600">{sectionHighlight}</span>
            </h2>
            <p className="text-slate-500 text-[15px] sm:text-base mt-1.5 max-w-xl leading-[1.7]">
              {sectionSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Stacked Coverflow Carousel */}
      {totalCards > 0 && (
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Backwater Activities"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragStartRef.current = null;
            setIsPaused(false);
          }}
          style={{ touchAction: 'pan-y' }}
          className="relative w-full h-[460px] sm:h-[508px] flex items-center justify-center overflow-visible select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
        >
          {/* Minimal Round Prev / Next Arrow Buttons at Far Left / Right Edges */}
          {totalCards > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous activity"
                className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-100/90 hover:bg-slate-200 border border-slate-200 text-slate-600 transition-colors absolute left-2 sm:left-4 lg:left-8 top-1/2 -translate-y-1/2 z-40 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next activity"
                className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-100/90 hover:bg-slate-200 border border-slate-200 text-slate-600 transition-colors absolute right-2 sm:right-4 lg:right-8 top-1/2 -translate-y-1/2 z-40 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}

          {/* Overlapping Card Stack */}
          {displayActivities.map((act, idx) => {
            const pos = getPositionForIndex(idx);
            const isActive = pos === 'active';
            const slotStyle = getSlotStyles(pos);
            const imgSrc =
              urlForImage(act.image) ||
              (typeof act.image === 'string' ? act.image : '');
            const price = act.price || 0;
            const unit = act.unit || '/ boat';
            const duration = act.duration || 'Backwater Tour';
            const tag = act.tag || '';
            const capacity = act.capacity || '';

            return (
              <div
                key={`${act.id || act.slug || idx}-${idx}`}
                data-position={pos}
                aria-hidden={!isActive}
                style={{
                  ...slotStyle,
                  transformOrigin: 'center center',
                }}
                className="absolute w-[72vw] max-w-[287px] sm:w-[287px]"
              >
                <Link
                  href={`/activities/${act.slug}`}
                  tabIndex={isActive ? 0 : -1}
                  draggable={false}
                  onClick={(e) => {
                    if (didDragRef.current) {
                      e.preventDefault();
                      return;
                    }
                    if (!isActive) {
                      e.preventDefault();
                      setActiveIndex(idx);
                    }
                  }}
                  aria-label={`${act.title} — ₹${price.toLocaleString('en-IN')} ${unit}`}
                  className="group block relative w-full h-[460px] sm:h-[508px] rounded-[18px] overflow-hidden border border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <div className="relative w-full h-full bg-[#0a1b17] text-white flex flex-col justify-between">
                    {imgSrc && (
                      <Image
                        src={imgSrc}
                        alt={act.title}
                        fill
                        priority={idx === 0}
                        sizes="(max-width: 640px) 72vw, 287px"
                        className="object-cover"
                      />
                    )}
                    {/* Top & Bottom Gradients */}
                    <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent pointer-events-none" />
                    <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#071512] via-[#071512]/80 to-transparent pointer-events-none" />

                    {/* Top Frosted Pills */}
                    <div className="relative z-10 flex items-center justify-between gap-2 p-4">
                      <span className="inline-flex items-center gap-1.5 bg-black/45 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-full text-[11px] font-semibold text-emerald-300">
                        <Clock size={11} className="shrink-0" />
                        <span>{duration}</span>
                      </span>
                      {tag && (
                        <span className="bg-sky-500/85 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white truncate max-w-[130px]">
                          {tag}
                        </span>
                      )}
                    </div>

                    {/* Bottom Content */}
                    <div className="relative z-10 p-5 flex flex-col gap-2.5">
                      <h3 className="font-playfair font-semibold text-2xl sm:text-[26px] leading-tight text-white">
                        {act.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-white/85">
                        {capacity && (
                          <span className="inline-flex items-center gap-1 bg-white/10 backdrop-blur-sm border border-white/15 px-2.5 py-0.5 rounded-full">
                            <Users size={11} className="text-sky-300 shrink-0" />
                            <span>{capacity}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 bg-white/10 backdrop-blur-sm border border-white/15 px-2.5 py-0.5 rounded-full">
                          <ShieldCheck size={11} className="text-emerald-300 shrink-0" />
                          <span>Safety Gear</span>
                        </span>
                      </div>

                      <div className="pt-3 mt-0.5 border-t border-white/15 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xl font-bold text-white">
                            ₹{price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[11px] text-white/70 ml-1">
                            {unit}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 bg-white text-slate-900 group-hover:bg-sky-500 group-hover:text-white font-semibold text-xs px-4 py-1.5 rounded-full transition-colors">
                          <span>View</span>
                          <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Button: Explore All Activities */}
      <div className="mt-8 sm:mt-10 flex justify-center px-4">
        <Link
          href="/activities"
          className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-semibold text-sm sm:text-base px-8 py-3.5 rounded-full transition-all duration-300 group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
        >
          <span>Explore All Activities</span>
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
