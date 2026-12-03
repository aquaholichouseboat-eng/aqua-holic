'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { houseboats, Houseboat, HouseboatFaqItem } from '@/data/houseboats';
import { urlForImage } from '@/lib/sanity/image';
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
    const fallbackBoat = houseboats.find((h) => h.slug === boat.slug || h.id === boat.id);
    const fallbackImg =
      fallbackBoat?.image ||
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop';
    const imgSrc =
      urlForImage(boat.image) ||
      (typeof boat.image === 'string' ? boat.image : fallbackImg);

    const hasRating = typeof boat.rating === 'number' && boat.rating > 0;
    const hasReviews = typeof boat.reviews === 'number' && boat.reviews > 0;
    const bedrooms = boat.bedrooms || fallbackBoat?.bedrooms || 1;
    const capacity = boat.capacity || fallbackBoat?.capacity || '2–4 Guests';
    const tag = boat.tag || fallbackBoat?.tag || '';
    const price = boat.price || fallbackBoat?.price || 0;
    const unit = boat.unit || fallbackBoat?.unit || '/ night';
    const desc = boat.desc || fallbackBoat?.desc || '';
    const chips =
      boat.chips && boat.chips.length > 0
        ? boat.chips
        : fallbackBoat?.chips || [];
    const isSelectedBelow = selectedBoat?.slug === boat.slug;

    return (
      <div key={boat.id || boat.slug} className="flex flex-col">
        <div
          className={`relative rounded-2xl overflow-hidden bg-white text-slate-800 shadow-xs border transition-all duration-300 flex flex-col h-full group hover:shadow-lg ${
            isSelectedBelow
              ? 'border-[#0f8a4b] ring-2 ring-[#0f8a4b]/15'
              : 'border-slate-200/90 hover:border-emerald-300'
          }`}
        >
          {/* Photo links directly to full boat page */}
          <Link
            href={`/houseboats/${boat.slug}`}
            aria-label={`View details for ${boat.title}`}
            className="relative h-48 sm:h-52 md:h-44 lg:h-48 w-full overflow-hidden block"
          >
            <Image
              src={imgSrc}
              alt={boat.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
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
              <span className="absolute top-3 right-3 bg-[#0f8a4b]/90 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-md">
                {tag}
              </span>
            )}
          </Link>

          {/* Card Body */}
          <div className="p-4 flex flex-col flex-1 justify-between gap-3">
            <div className="space-y-2">
              <Link href={`/houseboats/${boat.slug}`} className="block">
                <h3 className="font-playfair font-bold text-base sm:text-lg text-slate-900 group-hover:text-[#0f8a4b] transition-colors leading-snug line-clamp-1">
                  {boat.title}
                </h3>
              </Link>

              <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap font-medium">
                <span className="inline-flex items-center gap-1 bg-[#fbfaf7] border border-slate-200 px-2 py-0.5 rounded-md text-[11px]">
                  🛏️ {bedrooms} {bedrooms === 1 ? 'Bed' : 'Beds'}
                </span>
                <span className="inline-flex items-center gap-1 bg-[#fbfaf7] border border-slate-200 px-2 py-0.5 rounded-md text-[11px]">
                  👥 {capacity}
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
              <div>
                <span className="text-[10px] text-slate-400 block font-normal uppercase tracking-wider">
                  Starts From
                </span>
                {price > 0 ? (
                  <div className="text-slate-900 font-bold text-base sm:text-lg leading-tight">
                    ₹{price.toLocaleString('en-IN')}
                    <span className="text-[11px] text-slate-500 font-normal">
                      {' '}
                      {unit}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-slate-700">
                    Price on Request
                  </span>
                )}
              </div>

              <Link
                href={`/houseboats/${boat.slug}`}
                className="text-xs text-[#0f8a4b] font-semibold hover:underline flex items-center gap-1 shrink-0"
              >
                <span>View Details</span>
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
          <Link href="/" className="hover:text-[#0f8a4b] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">All Houseboats</span>
        </nav>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0f8a4b] transition-colors bg-white hover:bg-emerald-50 px-3.5 py-1.5 rounded-full border border-slate-200 shadow-xs"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Section Header */}
      <div className="mb-8 sm:mb-10">
        <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 leading-[1.2]">
          Explore All <span className="text-[#0f8a4b]">Houseboats</span>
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
                ? 'bg-[#0f8a4b] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0f8a4b]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                activeCategory === 'private' ? 'bg-white' : 'bg-[#0f8a4b]'
              }`}
            />
            <span className="truncate">
              <span className="inline sm:hidden">Private</span>
              <span className="hidden sm:inline">Private Houseboats</span>
            </span>
            <span
              className={`text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 rounded-full font-medium shrink-0 ${
                activeCategory === 'private'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {privateBoats.length}
              <span className="hidden sm:inline"> Vessels</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleCategoryChange('sharing')}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
              activeCategory === 'sharing'
                ? 'bg-[#0f8a4b] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0f8a4b]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                activeCategory === 'sharing' ? 'bg-white' : 'bg-[#0f8a4b]'
              }`}
            />
            <span className="truncate">
              <span className="inline sm:hidden">Sharing</span>
              <span className="hidden sm:inline">Sharing Houseboats</span>
            </span>
            <span
              className={`text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 rounded-full font-medium shrink-0 ${
                activeCategory === 'sharing'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {sharingBoats.length}
              <span className="hidden sm:inline"> Packages</span>
            </span>
          </button>
        </div>
      </div>

      {/* Selected Category Header & Cards Grid */}
      <div className="mb-14">
        <div className="flex items-center gap-2.5 mb-2 pb-2 border-b border-slate-200">
          <span className="w-3 h-3 rounded-full bg-[#0f8a4b]" />
          <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-900 leading-[1.2]">
            {activeCategory === 'private' ? (
              <>
                Private <span className="text-[#0f8a4b]">Houseboats</span>
              </>
            ) : (
              <>
                Sharing <span className="text-[#0f8a4b]">Houseboats</span>
              </>
            )}
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold ml-auto bg-emerald-50 text-[#0f8a4b] border border-emerald-200">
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
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#0f8a4b] block mb-1">
              Full Details, Live Price & Booking
            </span>
            <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-slate-900">
              {activeCategory === 'sharing'
                ? 'Sharing Houseboat Details & Live Rate Calculator'
                : 'Private Houseboat Details & Live Rate Calculator'}
            </h2>
          </div>

          <HouseboatDetailClient
            embedded={true}
            boat={selectedBoat}
            allBoats={boats}
            similarBoats={[]}
            services={services}
            globalFaqs={globalFaqs}
            whatsappNumber={whatsappNumber}
            supportPhone={supportPhone}
            onSelectEmbeddedBoat={(b) => {
              setActiveCategory(b.category === 'sharing' ? 'sharing' : 'private');
              setSelectedSlug(b.slug);
            }}
          />
        </section>
      )}
    </main>
  );
}
