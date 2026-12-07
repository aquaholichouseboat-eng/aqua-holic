'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, ShieldCheck, Users } from 'lucide-react';
import { activities, Activity } from '@/data/activities';
import { urlForImage } from '@/lib/sanity/image';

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
  const displayActivities = items && items.length > 0 ? items : activities;
  const totalCards = displayActivities.length;

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const resumeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const autoplayPlugin = useRef(
    Autoplay({
      delay: 1800,
      stopOnInteraction: true,
      stopOnMouseEnter: false,
    })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: totalCards > 1,
      align: 'center',
      duration: 28,
      skipSnaps: false,
    },
    prefersReducedMotion ? [] : [autoplayPlugin.current]
  );

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const pauseAutoplay = useCallback(() => {
    clearResumeTimer();
    if (prefersReducedMotion) return;
    autoplayPlugin.current?.stop();
  }, [clearResumeTimer, prefersReducedMotion]);

  const scheduleResumeAutoplay = useCallback(() => {
    clearResumeTimer();
    if (prefersReducedMotion || totalCards <= 1) return;
    resumeTimerRef.current = window.setTimeout(() => {
      autoplayPlugin.current?.play();
    }, 2000);
  }, [clearResumeTimer, prefersReducedMotion, totalCards]);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };
    const onPointerDown = () => {
      pauseAutoplay();
    };
    const onSettle = () => {
      scheduleResumeAutoplay();
    };

    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('pointerDown', onPointerDown);
    emblaApi.on('settle', onSettle);

    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('pointerDown', onPointerDown);
      emblaApi.off('settle', onSettle);
    };
  }, [emblaApi, pauseAutoplay, scheduleResumeAutoplay]);

  useEffect(() => {
    return () => clearResumeTimer();
  }, [clearResumeTimer]);

  const scrollPrev = useCallback(() => {
    pauseAutoplay();
    emblaApi?.scrollPrev();
    scheduleResumeAutoplay();
  }, [emblaApi, pauseAutoplay, scheduleResumeAutoplay]);

  const scrollNext = useCallback(() => {
    pauseAutoplay();
    emblaApi?.scrollNext();
    scheduleResumeAutoplay();
  }, [emblaApi, pauseAutoplay, scheduleResumeAutoplay]);

  const scrollTo = useCallback(
    (index: number) => {
      pauseAutoplay();
      emblaApi?.scrollTo(index);
      scheduleResumeAutoplay();
    },
    [emblaApi, pauseAutoplay, scheduleResumeAutoplay]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollNext();
      }
    },
    [scrollPrev, scrollNext]
  );

  const sectionTitle = title || 'Backwater';
  const sectionHighlight = highlight || 'Activities';
  const sectionSubtitle =
    subtitle ||
    "Experience thrilling speed boats, eco kayaking, scenic shikaras, and open boats across Kerala's most beautiful backwaters.";

  return (
    <section
      id="activities"
      className="relative py-12 sm:py-16 bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-50 border-t border-slate-100 overflow-hidden"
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

      {/* Story-Cards Carousel */}
      {totalCards > 0 && (
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Backwater Activities"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseEnter={pauseAutoplay}
          onMouseLeave={scheduleResumeAutoplay}
          onFocusCapture={pauseAutoplay}
          onBlurCapture={scheduleResumeAutoplay}
          onTouchStart={pauseAutoplay}
          onTouchEnd={scheduleResumeAutoplay}
          className="relative w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
        >
          {/* Prev / Next Controls (Desktop & Tablet) */}
          {totalCards > 1 && (
            <>
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Previous activity"
                className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/95 border border-slate-200 text-slate-700 hover:text-sky-600 hover:border-sky-300 transition-colors absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={scrollNext}
                aria-label="Next activity"
                className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/95 border border-slate-200 text-slate-700 hover:text-sky-600 hover:border-sky-300 transition-colors absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {/* Embla Viewport (or Snap Scroll on reduced-motion) */}
          <div
            ref={prefersReducedMotion ? undefined : emblaRef}
            className={
              prefersReducedMotion
                ? 'w-full overflow-x-auto snap-x snap-mandatory scrollbar-none px-6'
                : 'w-full overflow-hidden'
            }
          >
            <div
              className={
                prefersReducedMotion
                  ? 'flex items-center gap-10 sm:gap-14 py-2'
                  : 'flex items-center select-none'
              }
            >
              {displayActivities.map((act, idx) => {
                const isActive = idx === selectedIndex;
                const imgSrc =
                  urlForImage(act.image) ||
                  (typeof act.image === 'string' ? act.image : '');
                const price = act.price || 0;
                const unit = act.unit || '/ boat';
                const duration = act.duration || 'Backwater Tour';
                const tag = act.tag || '';
                const capacity = act.capacity || '';
                const desc = act.desc || '';

                return (
                  <div
                    key={act.id || act.slug || idx}
                    className={`flex-none w-[74vw] max-w-[287px] sm:w-[287px] mx-[18px] sm:mx-[28px] ${
                      prefersReducedMotion ? 'snap-center' : ''
                    }`}
                  >
                    <Link
                      href={`/activities/${act.slug}`}
                      aria-label={`${act.title} — ₹${price.toLocaleString('en-IN')} ${unit}`}
                      className={`group block relative w-full h-[460px] sm:h-[508px] rounded-[18px] overflow-hidden border border-white/15 transition-opacity duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${
                        prefersReducedMotion || isActive
                          ? 'opacity-100'
                          : 'opacity-75'
                      }`}
                    >
                      <div className="relative w-full h-full bg-[#0a1b17] text-white flex flex-col justify-between">
                        {imgSrc && (
                          <Image
                            src={imgSrc}
                            alt={act.title}
                            fill
                            priority={idx === 0}
                            sizes="(max-width: 640px) 74vw, 287px"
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

                          {desc && (
                            <p className="text-xs text-white/80 leading-relaxed line-clamp-2">
                              {desc}
                            </p>
                          )}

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
          </div>

          {/* Mobile Prev/Next + Dots Pagination */}
          {totalCards > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Previous activity"
                className="sm:hidden flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-sky-600 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <ChevronLeft size={17} />
              </button>

              <div className="flex items-center gap-2" role="tablist" aria-label="Activity slides">
                {displayActivities.map((act, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <button
                      key={act.id || act.slug || idx}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Go to ${act.title}`}
                      onClick={() => scrollTo(idx)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                        isActive ? 'w-7 bg-sky-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={scrollNext}
                aria-label="Next activity"
                className="sm:hidden flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-sky-600 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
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
