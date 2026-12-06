'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, ShieldCheck, Users } from 'lucide-react';
import { activities, Activity } from '@/data/activities';
import { urlForImage } from '@/lib/sanity/image';

export const CARD_COUNT = 4;
export const HOLD_MS = 850;
export const TRANSITION_MS = 220;
export const SIDE_SCALE = 0.8;
export const SIDE_OFFSET = 0.62;
export const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

interface ActivitiesProps {
  items?: Activity[];
  title?: string;
  highlight?: string;
  subtitle?: string;
}

export default function Activities({
  items,
  title,
  highlight,
  subtitle,
}: ActivitiesProps) {
  const displayActivities = (items && items.length > 0 ? items : activities).slice(
    0,
    CARD_COUNT
  );
  const totalCards = displayActivities.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 767px)');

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
    if (prefersReducedMotion || isPaused || isMobile || totalCards <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalCards);
    }, HOLD_MS + TRANSITION_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, isMobile, totalCards]);

  const sectionTitle = title || 'Backwater';
  const sectionHighlight = highlight || 'Activities';
  const sectionSubtitle =
    subtitle ||
    "Experience thrilling speed boats, eco kayaking, scenic shikaras, and open boats across Kerala's most beautiful backwaters.";

  return (
    <section
      id="activities"
      className="relative py-10 sm:py-16 bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-50 border-t border-slate-100 overflow-hidden"
    >
      {/* Ambient background light spheres */}
      <div className="absolute top-1/4 left-4 sm:left-12 w-72 sm:w-96 h-72 sm:h-96 bg-sky-300/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-4 sm:right-12 w-72 sm:w-96 h-72 sm:h-96 bg-cyan-300/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4 mb-3 sm:mb-6">
          <div>
            <h2 className="font-playfair text-2xl sm:text-4xl md:text-5xl font-semibold text-slate-800 leading-[1.2]">
              {sectionTitle} <span className="text-sky-600">{sectionHighlight}</span>
            </h2>
            <p className="text-slate-500 text-[15px] sm:text-base mt-1.5 max-w-xl leading-[1.7]">
              {sectionSubtitle}
            </p>
          </div>
        </div>

        {/* Coverflow-Style Stacked Card Carousel */}
        {totalCards > 0 && (
          <div
            style={{ touchAction: 'pan-y' }}
            className="relative mx-auto w-full max-w-4xl h-[435px] sm:h-[460px] flex items-end justify-center pt-2 pb-6 select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={(e) => {
              setIsPaused(true);
              if (e.touches.length > 0) {
                touchStartRef.current = {
                  x: e.touches[0].clientX,
                  y: e.touches[0].clientY,
                };
              }
            }}
            onTouchEnd={(e) => {
              const start = touchStartRef.current;
              touchStartRef.current = null;
              if (start && e.changedTouches.length > 0 && totalCards > 1) {
                const deltaX = e.changedTouches[0].clientX - start.x;
                const deltaY = e.changedTouches[0].clientY - start.y;
                if (Math.abs(deltaX) > 30 && Math.abs(deltaX) > Math.abs(deltaY)) {
                  setActiveIndex((prev) =>
                    deltaX < 0
                      ? (prev + 1) % totalCards
                      : (prev - 1 + totalCards) % totalCards
                  );
                }
              }
              setIsPaused(false);
            }}
            onTouchCancel={() => {
              touchStartRef.current = null;
              setIsPaused(false);
            }}
          >
            {displayActivities.map((act, i) => {
              let offset = (i - activeIndex) % totalCards;
              if (offset < -totalCards / 2) offset += totalCards;
              if (offset > totalCards / 2) offset -= totalCards;

              const isCenter = offset === 0;
              const isSide = Math.abs(offset) === 1;
              const dir = offset < 0 ? -1 : 1;

              const activeOffset = isMobile ? 0.34 : SIDE_OFFSET;
              const translateX = isCenter ? 0 : dir * activeOffset * 100;
              const scale = isCenter ? 1 : isSide ? SIDE_SCALE : 0.75;
              const zIndex = isCenter ? 30 : isSide ? 20 : 10;
              const opacity = isCenter || isSide ? 1 : 0;
              const brightness = isCenter ? 1 : 0.88;

              const imgSrc =
                urlForImage(act.image) ||
                (typeof act.image === 'string' ? act.image : '');

              const tag = act.tag || '';
              const duration = act.duration || '';
              const capacity = act.capacity || '';
              const price = act.price || 0;
              const unit = act.unit || '/ boat';
              const desc = act.desc || '';
              const chips = act.chips || [];

              return (
                <div
                  key={act.id || act.slug}
                  style={{
                    transform: `translateX(${translateX}%) scale(${scale})`,
                    transformOrigin: 'bottom center',
                    zIndex,
                    opacity,
                    filter: `brightness(${brightness})`,
                    transition: `transform ${TRANSITION_MS}ms ${EASING}, opacity ${TRANSITION_MS}ms ease, filter ${TRANSITION_MS}ms ease`,
                    willChange: 'transform, opacity',
                    pointerEvents: isCenter || isSide ? 'auto' : 'none',
                  }}
                  className="absolute bottom-6 w-[62vw] sm:w-[30vw] max-w-[320px] min-w-[225px] h-[405px] sm:h-[420px]"
                >
                  <Link
                    href={`/activities/${act.slug}`}
                    onClick={(e) => {
                      if (!isCenter) {
                        e.preventDefault();
                        setActiveIndex(i);
                      }
                    }}
                    aria-label={`View details for ${act.title}`}
                    className="group relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#1c2923] via-[#131d19] to-[#0b120f] text-white shadow-lg shadow-sky-950/15 hover:shadow-xl hover:shadow-sky-950/25 transition-all duration-300 flex flex-col h-full border border-white/15 hover:border-sky-400/50 cursor-pointer"
                  >
                    {/* Photo with natural fade into dark card */}
                    <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-gradient-to-br from-[#1b2621] via-[#141e1a] to-[#0d1411]">
                      {imgSrc && (
                        <Image
                          src={imgSrc}
                          alt={act.title}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-108"
                          sizes="(max-width: 640px) 60vw, 320px"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141e1a] via-[#141e1a]/25 to-transparent" />

                      {/* Duration Badge Top-Left */}
                      {duration && (
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 text-xs font-semibold text-emerald-300 shadow-md">
                          <Clock size={12} className="text-emerald-300 shrink-0" />
                          <span>{duration}</span>
                        </div>
                      )}

                      {/* Tag Pill Top-Right */}
                      {tag && (
                        <span className="absolute top-3 right-3 bg-sky-600/85 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-md border border-white/20">
                          {tag}
                        </span>
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="p-4 sm:p-4.5 flex flex-col flex-1 justify-between gap-3">
                      <div className="space-y-2">
                        {/* Title */}
                        <h3 className="font-semibold text-base sm:text-lg text-white group-hover:text-sky-300 transition-colors tracking-tight leading-snug line-clamp-1">
                          {act.title}
                        </h3>

                        {/* Specs: Capacity & Safety */}
                        <div className="flex items-center gap-2 text-xs text-white/75 flex-wrap font-medium">
                          <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-[11px]">
                            <Users size={12} className="text-sky-400 shrink-0" />
                            <span>{capacity}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-[11px]">
                            <ShieldCheck size={12} className="text-emerald-400 shrink-0" />
                            <span>Safety Gear</span>
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-white/70 text-xs leading-relaxed line-clamp-2">
                          {desc}
                        </p>

                        {/* Frosted Glass Tags / Chips */}
                        {chips && chips.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            {chips.slice(0, 2).map((chip) => (
                              <span
                                key={chip}
                                className="inline-flex items-center bg-white/10 backdrop-blur-sm text-white/90 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium border border-white/10"
                              >
                                {chip}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Bottom Pricing & Action Section */}
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 mt-auto">
                        <div>
                          <span className="text-[10px] text-white/50 block font-normal uppercase tracking-wider">
                            Starts From
                          </span>
                          <div className="text-sky-400 font-bold text-base sm:text-lg leading-tight">
                            ₹{price.toLocaleString('en-IN')}
                            <span className="text-[11px] text-white/60 font-normal">
                              {' '}
                              {unit}
                            </span>
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-xs text-sky-300 font-semibold bg-sky-500/15 group-hover:bg-sky-500/25 border border-sky-400/30 px-3 py-1.5 rounded-full transition-colors shrink-0">
                          <span>View</span>
                          <span className="group-hover:translate-x-0.5 transition-transform">
                            →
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
        <div className="mt-5 sm:mt-8 flex justify-center">
          <Link
            href="/activities"
            className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-semibold text-sm sm:text-base px-8 py-3.5 rounded-full shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:-translate-y-0.5 transition-all duration-300 group"
          >
            <span>Explore All Activities</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
