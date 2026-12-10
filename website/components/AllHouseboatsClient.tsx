'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, BedDouble, Users } from 'lucide-react';
import { houseboats, Houseboat, HouseboatFaqItem } from '@/data/houseboats';
import { urlForImage } from '@/lib/sanity/image';
import { normalizeSlug } from '@/lib/slug';
import HouseboatDetailClient from './HouseboatDetailClient';

interface AllHouseboatsClientProps {
  initialBoats: Houseboat[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  services?: any[];
  globalFaqs?: HouseboatFaqItem[];
  whatsappNumber?: string | null;
  supportPhone?: string | null;
}

export default function AllHouseboatsClient({
  initialBoats,
  services = [],
  globalFaqs = [],
  whatsappNumber,
  supportPhone,
}: AllHouseboatsClientProps) {
  const [activeCategory, setActiveCategory] = useState<'private' | 'sharing'>('private');

  const boats = useMemo(
    () => (initialBoats && initialBoats.length > 0 ? initialBoats : houseboats),
    [initialBoats]
  );
  const privateBoats = useMemo(
    () => boats.filter((b) => b.category === 'private' || !b.category),
    [boats]
  );
  const sharingBoats = useMemo(
    () =>
      boats.filter((b) => b.category === 'sharing').length > 0
        ? boats.filter((b) => b.category === 'sharing')
        : houseboats.filter((b) => b.category === 'sharing'),
    [boats]
  );

  const currentBoats = activeCategory === 'private' ? privateBoats : sharingBoats;

  const [selectedSlug, setSelectedSlug] = useState<string>(
    privateBoats[0]?.slug || boats[0]?.slug || ''
  );

  const selectedBoat = useMemo(() => {
    return (
      boats.find((b) => b.slug === selectedSlug) ||
      currentBoats[0] ||
      boats[0]
    );
  }, [boats, selectedSlug, currentBoats]);

  const handleCategoryChange = (cat: 'private' | 'sharing') => {
    setActiveCategory(cat);
    const list = cat === 'private' ? privateBoats : sharingBoats;
    if (list[0]) {
      setSelectedSlug(list[0].slug);
    }
  };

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
    const isSelectedBelow = selectedBoat?.slug === boat.slug;

    return (
      <div key={boat.id || boat.slug} className="flex flex-col">
        <div
          className={`relative rounded-3xl overflow-hidden bg-white text-slate-800 shadow-sm border transition-all duration-300 flex flex-col h-full group hover:shadow-xl hover:-translate-y-1 ${
            isSelectedBelow
              ? 'border-sky-600 ring-2 ring-sky-500/20'
              : 'border-slate-200/90 hover:border-sky-300'
          }`}
        >
          {/* Photo links directly to full boat page */}
          <Link
            href={`/houseboats/${normalizeSlug(boat.slug)}`}
            aria-label={`View details for ${boat.title}`}
            className="relative h-48 sm:h-52 md:h-44 lg:h-48 w-full overflow-hidden block bg-gradient-to-br from-slate-100 via-sky-50 to-slate-100"
          >
            {imgSrc && (
              <Image
                src={imgSrc}
                alt={boat.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

            {hasRating && (
              <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 text-xs font-semibold text-amber-300 shadow-md">
                <span>★</span>
                <span>{boat.rating}</span>
                {hasReviews && (
                  <span className="text-white/75 font-normal text-[10px]">
                    ({boat.reviews})
                  </span>
                )}
              </div>
            )}

            {tag && (
              <span className="absolute top-3 right-3 bg-sky-600/90 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-md">
                {tag}
              </span>
            )}
          </Link>

          {/* Card Body */}
          <div className="p-4 flex flex-col flex-1 justify-between gap-3">
            <div className="space-y-2">
              <Link href={`/houseboats/${normalizeSlug(boat.slug)}`} className="block">
                <h3 className="font-semibold text-base sm:text-lg text-slate-800 group-hover:text-sky-600 transition-colors leading-snug line-clamp-1">
                  {boat.title}
                </h3>
              </Link>

              <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap font-medium">
                <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md text-[11px]">
                  <BedDouble size={12} className="text-sky-600 shrink-0" />
                  <span>{bedrooms} {bedrooms === 1 ? 'Bed' : 'Beds'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md text-[11px]">
                  <Users size={12} className="text-sky-600 shrink-0" />
                  <span>{capacity}</span>
                </span>
              </div>

              <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                {desc}
              </p>

              {chips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {chips.slice(0, 2).map((chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Pricing & Action Section */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto">
              {(overnightPrice > 0 || dayCruisePrice > 0) ? (
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                  {overnightPrice > 0 && (
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium uppercase tracking-wider">
                        Overnight
                      </span>
                      <div className="text-slate-800 font-bold text-base sm:text-lg leading-tight">
                        ₹{overnightPrice.toLocaleString('en-IN')}
                      </div>
                    </div>
                  )}
                  {dayCruisePrice > 0 && (
                    <div className={overnightPrice > 0 ? 'pl-3 border-l border-slate-200' : ''}>
                      <span className="text-[10px] text-slate-400 block font-medium uppercase tracking-wider">
                        Day Cruise
                      </span>
                      <div className="text-sky-700 font-bold text-sm sm:text-base leading-tight">
                        ₹{dayCruisePrice.toLocaleString('en-IN')}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <span className="text-xs text-slate-500 font-medium">
                  View Cruise Details
                </span>
              )}

              <Link
                href={`/houseboats/${normalizeSlug(boat.slug)}`}
                className="inline-flex items-center gap-1.5 text-xs text-sky-700 font-semibold bg-sky-50 hover:bg-sky-100 border border-sky-200 px-3 py-1.5 rounded-full transition-colors shrink-0"
              >
                <span>View</span>
                <span className="group-hover:translate-x-0.5 transition-transform">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-10 flex-1 w-full pb-20">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-sky-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">All Houseboats</span>
        </nav>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-sky-600 transition-colors bg-white hover:bg-sky-50 px-3.5 py-1.5 rounded-full border border-slate-200 shadow-xs"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Section Header */}
      <div className="mb-8 sm:mb-10">
        <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 leading-[1.2]">
          Explore All <span className="text-sky-600">Houseboats</span>
        </h1>
        <p className="text-slate-600 text-[15px] sm:text-base mt-2 max-w-2xl leading-[1.7]">
          Select your private charter or sharing houseboat package in Alleppey. Compare bedrooms, view full itineraries & food menus below, and book directly on WhatsApp.
        </p>
      </div>

      {/* Category Tab Switcher: Private & Sharing */}
      <div className="flex justify-start mb-6 sm:mb-8">
        <div className="bg-white p-1 sm:p-1.5 rounded-full inline-flex items-center w-full max-w-[390px] sm:max-w-none sm:w-auto border border-slate-200 shadow-xs">
          <button
            type="button"
            onClick={() => handleCategoryChange('private')}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
              activeCategory === 'private'
                ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-md shadow-sky-500/25'
                : 'text-slate-600 hover:text-sky-600'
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
            onClick={() => handleCategoryChange('sharing')}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
              activeCategory === 'sharing'
                ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-md shadow-sky-500/25'
                : 'text-slate-600 hover:text-sky-600'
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

      {/* Selected Category Header & Cards Grid */}
      <div className="mb-14">
        <div className="flex items-center gap-2.5 mb-2 pb-2 border-b border-slate-200">
          <span className="w-3 h-3 rounded-full bg-sky-600" />
          <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-800 leading-[1.2]">
            {activeCategory === 'private' ? (
              <>
                Private <span className="text-sky-600">Houseboats</span>
              </>
            ) : (
              <>
                Sharing <span className="text-sky-600">Houseboats</span>
              </>
            )}
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold ml-auto bg-sky-50 text-sky-700 border border-sky-200">
            {currentBoats.length} {activeCategory === 'private' ? 'Vessels' : 'Packages'}
          </span>
        </div>

        <p className="text-slate-600 text-xs sm:text-sm mb-6">
          {activeCategory === 'private'
            ? 'Exclusive entire-vessel charters for couples, private families, and luxury VIP groups. Dedicated captain and private chef included.'
            : 'Individual AC bedroom bookings on a luxury multi-bedroom cruiser with private ensuite bathroom and shared sundeck.'}
        </p>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {currentBoats.map(renderBoatCard)}
        </div>
      </div>

      {/* FULL INTERACTIVE DETAILS & LIVE BOOKING EXPERIENCE DIRECTLY AFTER PRIVATE / SHARING */}
      {selectedBoat && (
        <section
          id="houseboat-full-details"
          className="pt-10 border-t border-slate-200"
        >
          <div className="mb-6">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-sky-600 block mb-1">
              Full Details, Live Price & Booking
            </span>
            <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-800 leading-[1.2]">
              {activeCategory === 'sharing'
                ? 'Sharing Houseboat Details & Live Rate Calculator'
                : 'Private Houseboat Details & Live Rate Calculator'}
            </h2>
          </div>

          <HouseboatDetailClient
            embedded={true}
            boat={selectedBoat}
            similarBoats={[]}
            services={services}
            globalFaqs={globalFaqs}
            whatsappNumber={whatsappNumber}
            supportPhone={supportPhone}
          />
        </section>
      )}
    </main>
  );
}
