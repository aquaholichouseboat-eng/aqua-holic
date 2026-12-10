'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BedDouble, Users } from 'lucide-react';
import { houseboats, Houseboat } from '@/data/houseboats';
import { urlForImage } from '@/lib/sanity/image';
import { normalizeSlug } from '@/lib/slug';

interface HouseboatBookingsProps {
  boats?: Houseboat[];
  title?: string;
  highlight?: string;
  subtitle?: string;
}

export default function HouseboatBookings({
  boats,
  title,
  highlight,
  subtitle,
}: HouseboatBookingsProps) {
  const [activeCategory, setActiveCategory] = useState<'private' | 'sharing'>('private');

  const allBoats = boats && boats.length > 0 ? boats : houseboats;

  // Split into Private and Sharing categories
  const privateBoats = allBoats.filter((b) => b.category === 'private' || !b.category).slice(0, 4);
  const sharingBoats =
    allBoats.filter((b) => b.category === 'sharing').length > 0
      ? allBoats.filter((b) => b.category === 'sharing').slice(0, 4)
      : houseboats.filter((b) => b.category === 'sharing').slice(0, 4);

  const currentBoats = activeCategory === 'private' ? privateBoats : sharingBoats;

  const sectionTitle = title || 'Houseboat';
  const sectionHighlight = highlight || 'Bookings';
  const sectionSubtitle =
    subtitle ||
    'Select your private and sharing houseboat in Alleppey. All bookings include private chef, fuel, government permits, and meals.';

  const renderBoatCard = (boat: Houseboat) => {
    const imgSrc =
      urlForImage(boat.image) ||
      (typeof boat.image === 'string' ? boat.image : '');

    const hasRating = typeof boat.rating === 'number' && boat.rating > 0;
    const hasReviews = typeof boat.reviews === 'number' && boat.reviews > 0;
    const bedrooms = boat.bedrooms || 1;
    const capacity = boat.capacity || '';
    const tag = boat.tag || '';
    const overnightPrice = boat.overnightPrice || boat.price || 0;
    const dayCruisePrice = boat.dayCruisePrice || 0;
    const desc = boat.desc || '';
    const chips = boat.chips || [];

    return (
      <div
        key={boat.id || boat.slug}
        className="flex-none w-[80vw] max-w-[310px] sm:w-[280px] md:w-auto snap-start flex flex-col first:ml-4 sm:first:ml-6 md:first:ml-0 last:mr-4 sm:last:mr-6 md:last:mr-0"
      >
        <Link
          href={`/houseboats/${normalizeSlug(boat.slug)}`}
          aria-label={`View details for ${boat.title}`}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#1c2923] via-[#131d19] to-[#0b120f] text-white shadow-lg shadow-sky-950/15 border border-white/15 hover:border-sky-400/50 flex flex-col h-full group hover:shadow-xl hover:shadow-sky-950/25 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
        >
          {/* Photo with natural fade into dark card */}
          <div className="relative h-48 sm:h-52 md:h-44 lg:h-48 w-full overflow-hidden bg-gradient-to-br from-[#1b2621] via-[#141e1a] to-[#0d1411]">
            {imgSrc && (
              <Image
                src={imgSrc}
                alt={boat.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-108"
                sizes="(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 25vw"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#141e1a] via-[#141e1a]/25 to-transparent" />

            {/* Rating Pill Top-Left */}
            {hasRating && (
              <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 text-xs font-semibold text-amber-300 shadow-md">
                <span>★</span>
                <span>{boat.rating}</span>
                {hasReviews && (
                  <span className="text-white/60 font-normal text-[10px]">({boat.reviews})</span>
                )}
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
                {boat.title}
              </h3>

              {/* Specs: Bedrooms & Capacity */}
              <div className="flex items-center gap-2 text-xs text-white/75 flex-wrap font-medium">
                <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-[11px]">
                  <BedDouble size={12} className="text-sky-400 shrink-0" />
                  <span>{bedrooms} {bedrooms === 1 ? 'Bed' : 'Beds'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-[11px]">
                  <Users size={12} className="text-sky-400 shrink-0" />
                  <span>{capacity}</span>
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
              {(overnightPrice > 0 || dayCruisePrice > 0) ? (
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                  {overnightPrice > 0 && (
                    <div>
                      <span className="text-[10px] text-white/50 block font-medium uppercase tracking-wider">
                        Overnight
                      </span>
                      <div className="text-sky-400 font-bold text-base sm:text-lg leading-tight">
                        ₹{overnightPrice.toLocaleString('en-IN')}
                      </div>
                    </div>
                  )}
                  {dayCruisePrice > 0 && (
                    <div className={overnightPrice > 0 ? 'pl-3 border-l border-white/10' : ''}>
                      <span className="text-[10px] text-white/50 block font-medium uppercase tracking-wider">
                        Day Cruise
                      </span>
                      <div className="text-emerald-300 font-bold text-sm sm:text-base leading-tight">
                        ₹{dayCruisePrice.toLocaleString('en-IN')}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <span className="text-xs text-white/60 font-medium">
                  View Cruise Details
                </span>
              )}

              <div className="inline-flex items-center gap-1.5 text-xs text-sky-300 font-semibold bg-sky-500/15 group-hover:bg-sky-500/25 border border-sky-400/30 px-3 py-1.5 rounded-full transition-colors shrink-0">
                <span>View</span>
                <span className="group-hover:translate-x-0.5 transition-transform">→</span>
              </div>
            </div>
          </div>
        </Link>
      </div>
    );
  };

  return (
    <section id="houseboats" className="relative py-[15px] bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-50 overflow-hidden">
      {/* Ambient background light spheres */}
      <div className="absolute top-1/4 right-4 sm:right-12 w-72 sm:w-96 h-72 sm:h-96 bg-blue-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-4 sm:left-12 w-72 sm:w-96 h-72 sm:h-96 bg-sky-300/25 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Main Section Header */}
        <div className="mb-8 sm:mb-10 text-center max-w-3xl mx-auto">
          <h2 className="font-playfair text-2xl sm:text-4xl md:text-5xl font-semibold text-slate-800 leading-[1.2]">
            {sectionTitle} <span className="text-sky-600">{sectionHighlight}</span>
          </h2>
          <p className="text-slate-500 text-[15px] sm:text-base mt-2 leading-[1.7]">
            {sectionSubtitle}
          </p>
        </div>

        {/* Modern Segmented Category Tab Switcher: Side-by-Side on Mobile & Desktop */}
        <div className="flex justify-center mb-6 sm:mb-8 px-3 sm:px-0">
          <div className="bg-slate-100/95 p-1 sm:p-1.5 rounded-full inline-flex items-center w-full max-w-[390px] sm:max-w-none sm:w-auto border border-slate-200/90 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveCategory('private')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
                activeCategory === 'private'
                  ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-md shadow-sky-500/25'
                  : 'text-slate-600 hover:text-sky-600 hover:bg-white/60'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  activeCategory === 'private' ? 'bg-white' : 'bg-sky-600'
                }`}
              />
              <span className="truncate">
                <span className="inline sm:hidden">Private</span>
                <span className="hidden sm:inline">Private Houseboats</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory('sharing')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
                activeCategory === 'sharing'
                  ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-md shadow-sky-500/25'
                  : 'text-slate-600 hover:text-sky-600 hover:bg-white/60'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  activeCategory === 'sharing' ? 'bg-white' : 'bg-sky-600'
                }`}
              />
              <span className="truncate">
                <span className="inline sm:hidden">Sharing</span>
                <span className="hidden sm:inline">Sharing Houseboats</span>
              </span>
            </button>
          </div>
        </div>

        {/* Selected Category Header & Cards Carousel */}
        <div className="mb-10 sm:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4 sm:mb-5 pb-3 border-b border-slate-200/80">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                <h3 className="font-playfair text-xl sm:text-2xl md:text-3xl font-semibold text-slate-800 leading-[1.2]">
                  {activeCategory === 'private' ? (
                    <>
                      Private <span className="text-sky-600">Houseboats</span>
                    </>
                  ) : (
                    <>
                      Sharing <span className="text-sky-600">Houseboats</span>
                    </>
                  )}
                </h3>
              </div>
              <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-xl">
                {activeCategory === 'private'
                  ? 'Exclusive full-vessel charter for couples, families, and private groups. Dedicated captain, private chef, and customized cruise itinerary.'
                  : 'Book private AC bedrooms on a shared luxury cruiser. Enjoy the full backwater experience with personal bedroom privacy at budget-friendly rates.'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-sky-600 font-medium md:hidden shrink-0">
              <span>← Swipe left to right to explore →</span>
            </div>
          </div>

          {/* Cards Carousel / Grid */}
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto pb-5 pt-1 -mx-4 sm:-mx-6 md:mx-0 scroll-pl-4 sm:scroll-pl-6 md:scroll-pl-0 scrollbar-none snap-x snap-mandatory">
            {currentBoats.map(renderBoatCard)}
          </div>
        </div>

        {/* Bottom Button: Explore All Houseboats */}
        <div className="mt-8 sm:mt-10 flex justify-center">
          <Link
            href="/houseboats"
            className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-semibold text-sm sm:text-base px-8 py-3.5 rounded-full shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:-translate-y-0.5 transition-all duration-300 group"
          >
            <span>Explore All Houseboats</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
