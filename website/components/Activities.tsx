'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { activities, Activity } from '@/data/activities';
import { urlForImage } from '@/lib/sanity/image';

interface ActivitiesProps {
  items?: Activity[];
  title?: string;
  highlight?: string;
  subtitle?: string;
}

type CardVariant = 'photo' | 'colourBlock' | 'cream';

function getCardVariant(act: Activity, idx: number): CardVariant {
  const slug = (act.slug || '').toLowerCase();
  if (slug.includes('shikara')) return 'colourBlock';
  if (slug.includes('open')) return 'cream';
  if (slug.includes('kayak') || slug.includes('speed')) return 'photo';

  const cycle: CardVariant[] = ['photo', 'photo', 'colourBlock', 'cream'];
  return cycle[idx % cycle.length];
}

function splitHeadline(title: string): { firstWord: string; rest: string } {
  const trimmed = (title || 'Activity').trim();
  const spaceIdx = trimmed.indexOf(' ');
  if (spaceIdx === -1) {
    return { firstWord: trimmed, rest: '' };
  }
  return {
    firstWord: trimmed.slice(0, spaceIdx),
    rest: trimmed.slice(spaceIdx + 1),
  };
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
                const variant = getCardVariant(act, idx);
                const imgSrc =
                  urlForImage(act.image) ||
                  (typeof act.image === 'string' ? act.image : '');
                const price = act.price || 0;
                const unit = act.unit || '/ boat';
                const duration = act.duration || 'Backwater Tour';
                const tag = act.tag || act.capacity || 'Backwater Experience';
                const desc = act.desc || '';
                const { firstWord, rest } = splitHeadline(act.title);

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
                      className={`group block relative w-full h-[460px] sm:h-[508px] rounded-[18px] overflow-hidden transition-opacity duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${
                        prefersReducedMotion || isActive
                          ? 'opacity-100'
                          : 'opacity-75'
                      }`}
                    >
                      {/* 1. PHOTO CARD (Kayaking, Speed Boat style) */}
                      {variant === 'photo' && (
                        <div className="relative w-full h-full bg-[#0b2520] text-white flex flex-col justify-between">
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
                          {/* Bottom Dark Gradient */}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#061814] via-[#061814]/55 to-transparent pointer-events-none" />

                          {/* Top Accent Bar */}
                          <div className="relative z-10 flex items-center justify-between px-4 py-2.5 bg-sky-500 text-slate-950">
                            <span className="font-grotesk text-[11px] font-extrabold uppercase tracking-wider">
                              AquaHolic
                            </span>
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider bg-slate-950/15 px-2 py-0.5 rounded">
                              {duration}
                            </span>
                          </div>

                          {/* Bottom Content */}
                          <div className="relative z-10 p-5 flex flex-col gap-3">
                            <h3 className="text-[28px] sm:text-[30px] leading-[1.02] tracking-tight text-white">
                              <span className="font-serif-italic font-normal block text-[32px] sm:text-[34px] text-sky-300">
                                {firstWord}
                              </span>
                              {rest && (
                                <span className="font-grotesk font-extrabold uppercase block">
                                  {rest}
                                </span>
                              )}
                            </h3>

                            {desc && (
                              <p className="text-xs text-white/85 leading-relaxed line-clamp-3">
                                {desc}
                              </p>
                            )}

                            <div className="pt-2 border-t border-white/20 flex items-center justify-between gap-2">
                              <div>
                                <span className="font-grotesk text-xl font-extrabold text-white">
                                  ₹{price.toLocaleString('en-IN')}
                                </span>
                                <span className="font-mono text-[10px] text-white/75 ml-1">
                                  {unit}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 bg-sky-500 text-slate-950 font-grotesk font-extrabold text-xs px-3.5 py-1.5 rounded-full">
                                View →
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 2. COLOUR-BLOCK CARD (Shikara style) */}
                      {variant === 'colourBlock' && (
                        <div className="relative w-full h-full bg-[#0c3b2e] p-[6px] rounded-[18px]">
                          <div className="w-full h-full rounded-[13px] border border-[#f5efe2]/30 bg-[#0c3b2e] text-[#f5efe2] p-4 flex flex-col justify-between">
                            {/* Top Label & Stacked Title */}
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-300 block mb-2">
                                {tag}
                              </span>
                              <h3 className="leading-[1.02] text-[#f5efe2]">
                                <span className="font-grotesk font-extrabold uppercase text-[26px] sm:text-[28px] block tracking-tight">
                                  {firstWord}
                                </span>
                                <span className="font-serif-italic text-[28px] sm:text-[30px] text-amber-200 block">
                                  {rest || duration}
                                </span>
                              </h3>
                            </div>

                            {/* Framed Middle Photo */}
                            <div className="relative w-full h-44 sm:h-48 rounded-xl overflow-hidden border border-[#f5efe2]/25 my-2">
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
                            </div>

                            {/* Description + Brand Footer */}
                            <div className="space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs text-[#f5efe2]/85 leading-relaxed line-clamp-3">
                                  {desc}
                                </p>
                                <span className="text-amber-300 text-base shrink-0 leading-none pt-0.5">
                                  →
                                </span>
                              </div>

                              <div className="pt-2 border-t border-[#f5efe2]/20 flex items-center justify-between">
                                <span className="font-grotesk text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#f5efe2]/90">
                                  AquaHolic
                                </span>
                                <span className="font-mono text-xs font-semibold text-amber-300">
                                  ₹{price.toLocaleString('en-IN')} {unit}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 3. CREAM CARD (Open Boat style) */}
                      {variant === 'cream' && (
                        <div className="relative w-full h-full bg-[#f6efe2] text-[#035388] p-5 flex flex-col justify-between">
                          {/* Kicker & Big Grotesk Title */}
                          <div>
                            <span className="font-serif-italic text-base sm:text-lg text-[#035388]/90 block mb-1">
                              {duration}
                            </span>
                            <h3 className="font-grotesk font-extrabold uppercase text-[28px] sm:text-[32px] leading-[0.98] tracking-tight text-[#035388] line-clamp-3">
                              {act.title}
                            </h3>
                          </div>

                          {/* Small Centred Photo */}
                          <div className="relative w-44 h-36 sm:w-48 sm:h-40 mx-auto rounded-xl overflow-hidden border border-[#035388]/20 my-2">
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
                          </div>

                          {/* Four Thick Water-Ripple Stripes + Large Price */}
                          <div className="space-y-3">
                            <div className="-mx-5 space-y-1.5" aria-hidden="true">
                              <div className="h-2 w-full bg-[#035388]" />
                              <div className="h-2 w-full bg-[#035388]/80" />
                              <div className="h-2 w-full bg-[#035388]/55" />
                              <div className="h-2 w-full bg-[#035388]/30" />
                            </div>

                            <div className="flex items-baseline justify-between pt-1">
                              <div>
                                <span className="font-grotesk font-extrabold text-2xl sm:text-[26px] text-[#035388]">
                                  ₹{price.toLocaleString('en-IN')}
                                </span>
                                <span className="font-mono text-[11px] text-[#035388]/80 ml-1">
                                  {unit}
                                </span>
                              </div>
                              <span className="font-grotesk text-xs font-extrabold uppercase tracking-wider text-[#035388]">
                                View →
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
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
