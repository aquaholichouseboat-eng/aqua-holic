'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  BedDouble,
  Users,
  Clock,
  CheckCircle2,
  Phone,
  ShieldCheck,
  ArrowLeft,
  UtensilsCrossed,
  Sparkles,
  MapPin,
  Maximize2,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Bath,
  Snowflake,
  Compass,
  Anchor,
  Navigation,
  Coffee,
  Ship,
  Check,
  Plus,
  Play,
  Info,
  HelpCircle,
} from 'lucide-react';
import type {
  CruiseTypeKey,
  Houseboat,
  HouseboatFaqItem,
  RouteStopItem,
} from '@/data/houseboats';
import {
  addDaysToIsoDate,
  calculateBookingEstimate,
  calculateNights,
  formatDisplayDate,
  parseMaxGuests,
  resolveCruiseOptions,
  resolveFoodMenuForCruise,
  resolveOptionalActivities,
  resolveRouteScheduleForCruise,
} from '@/lib/houseboat-booking';
import { urlForImage } from '@/lib/sanity/image';
import Navbar from './Navbar';
import WhatsAppIcon from './WhatsAppIcon';
import HouseboatBookingModal from './HouseboatBookingModal';
import Footer from './Footer';

interface HouseboatDetailClientProps {
  boat: Houseboat;
  allBoats?: Houseboat[];
  similarBoats: Houseboat[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  services: any[];
  globalFaqs: HouseboatFaqItem[];
  whatsappNumber?: string | null;
  supportPhone?: string | null;
  embedded?: boolean;
  onSelectEmbeddedBoat?: (boat: Houseboat) => void;
  footerSettings?: {
    siteName?: string;
    footerCopyright?: string;
  };
}

const STOP_ICONS: Record<NonNullable<RouteStopItem['stopType']>, typeof Compass> = {
  boarding: Ship,
  cruise: Compass,
  meal: UtensilsCrossed,
  village: Navigation,
  anchoring: Anchor,
  return: Clock,
};

export default function HouseboatDetailClient({
  boat,
  allBoats = [],
  similarBoats,
  services,
  globalFaqs,
  whatsappNumber,
  supportPhone,
  embedded = false,
  onSelectEmbeddedBoat,
  footerSettings,
}: HouseboatDetailClientProps) {
  const galleryImages = useMemo(
    () => (boat.gallery && boat.gallery.length > 0 ? boat.gallery : [boat.image]),
    [boat.gallery, boat.image]
  );

  const [activeImgIndex, setActiveImgIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const cruiseOptions = useMemo(() => resolveCruiseOptions(boat), [boat]);
  const [selectedCruiseType, setSelectedCruiseType] = useState<CruiseTypeKey>(
    cruiseOptions[0]?.cruiseType || 'overnight'
  );

  const activeCruise = useMemo(
    () =>
      cruiseOptions.find((c) => c.cruiseType === selectedCruiseType) ||
      cruiseOptions[0],
    [cruiseOptions, selectedCruiseType]
  );

  const [foodFilter, setFoodFilter] = useState<'all' | 'veg' | 'nonVeg'>('all');
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>([]);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [bookingOpen, setBookingOpen] = useState<boolean>(false);
  const [modalInitialStep, setModalInitialStep] = useState<number>(1);

  // Synced inline Booking Card state
  const guestLimits = useMemo(() => parseMaxGuests(boat), [boat]);
  const [todayStr, setTodayStr] = useState<string>('');
  const [cardCheckInDate, setCardCheckInDate] = useState<string>('');
  const [cardCheckOutDate, setCardCheckOutDate] = useState<string>('');
  const [datePickerOpen, setDatePickerOpen] = useState<boolean>(false);
  const [cardGuests, setCardGuests] = useState<number>(() =>
    Math.min(2, guestLimits.max || 2)
  );
  const [cardFullTimeAc, setCardFullTimeAc] = useState<boolean>(false);

  // Initialize default tomorrow/next-day dates cleanly on client
  useEffect(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const today = `${yyyy}-${mm}-${dd}`;
    setTodayStr(today);
    const tomorrow = addDaysToIsoDate(today, 1);
    setCardCheckInDate((prev) => prev || tomorrow);
    setCardCheckOutDate((prev) => prev || addDaysToIsoDate(tomorrow, 1));
  }, []);

  // Keep check-out valid when cruise type or check-in changes
  useEffect(() => {
    if (!cardCheckInDate) return;
    if (activeCruise.cruiseType === 'dayCruise') {
      setCardCheckOutDate(cardCheckInDate);
      return;
    }
    const minOut = addDaysToIsoDate(cardCheckInDate, 1);
    setCardCheckOutDate((prev) => {
      if (!prev || prev <= cardCheckInDate || !activeCruise.supportsMultiNight) {
        return minOut;
      }
      return prev;
    });
  }, [cardCheckInDate, activeCruise]);

  const cardAcSupported = Boolean(
    activeCruise?.supportsFullTimeAc || boat.acDetails?.fullTimeAcAvailable
  );

  useEffect(() => {
    if (!cardAcSupported) setCardFullTimeAc(false);
  }, [cardAcSupported]);

  // Reset image index, active cruise, and guest bounds cleanly if selected vessel changes (e.g. embedded switcher)
  useEffect(() => {
    setActiveImgIndex(0);
    setSelectedCruiseType(cruiseOptions[0]?.cruiseType || 'overnight');
    setCardGuests((prev) => Math.min(Math.max(1, prev), guestLimits.max || 2));
  }, [boat.slug, cruiseOptions, guestLimits.max]);

  const switcherCategory: 'private' | 'sharing' =
    boat.category === 'sharing' ? 'sharing' : 'private';
  const privateFleet = useMemo(
    () => allBoats.filter((b) => b.category !== 'sharing'),
    [allBoats]
  );
  const sharingFleet = useMemo(
    () => allBoats.filter((b) => b.category === 'sharing'),
    [allBoats]
  );
  const switcherBoats =
    switcherCategory === 'sharing' ? sharingFleet : privateFleet;

  const optionalActivities = useMemo(
    () => resolveOptionalActivities(boat, services),
    [boat, services]
  );

  const foodCourses = useMemo(
    () => resolveFoodMenuForCruise(boat, activeCruise),
    [boat, activeCruise]
  );

  const routeStops = useMemo(
    () => resolveRouteScheduleForCruise(boat, activeCruise.cruiseType),
    [boat, activeCruise.cruiseType]
  );

  const displayFaqs = useMemo(() => {
    if (boat.faqs && boat.faqs.length > 0) return boat.faqs;
    return globalFaqs || [];
  }, [boat.faqs, globalFaqs]);

  const policyEntries = useMemo(() => {
    const p = boat.policies;
    if (!p) return [];
    const list: { label: string; value: string }[] = [
      { label: 'Check-in & Check-out Rules', value: p.checkInOutRules || '' },
      { label: 'Additional Guest Policy', value: p.additionalGuestPolicy || '' },
      { label: 'Children Policy', value: p.childrenPolicy || '' },
      { label: 'Food & Kitchen Policy', value: p.foodPolicy || '' },
      { label: 'Cruise Safety Information', value: p.cruiseSafetyInfo || '' },
      { label: 'Cancellation Policy', value: p.cancellationPolicy || '' },
      { label: 'Seasonal Pricing Information', value: p.seasonalPricingInfo || '' },
      { label: 'Booking Instructions', value: p.bookingInstructions || '' },
    ];
    return list.filter((item) => item.value.trim().length > 0);
  }, [boat.policies]);

  const videos = useMemo(
    () =>
      (boat.videos || []).filter(
        (v) => Boolean(v.videoFile?.asset?.url || v.videoUrl)
      ),
    [boat.videos]
  );

  // Lightbox keyboard navigation
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveImgIndex((prev) => (prev + 1) % galleryImages.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveImgIndex(
          (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, galleryImages.length]);

  const toggleActivity = (id: string) => {
    setSelectedActivityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openBookingForCruise = (type?: CruiseTypeKey, jumpStep = 1) => {
    if (type) setSelectedCruiseType(type);
    setModalInitialStep(jumpStep);
    setBookingOpen(true);
  };

  const cardNights =
    activeCruise.cruiseType === 'dayCruise'
      ? 1
      : calculateNights(cardCheckInDate, cardCheckOutDate);

  const selectedActivitiesObjects = useMemo(
    () => optionalActivities.filter((a) => selectedActivityIds.includes(a.id)),
    [optionalActivities, selectedActivityIds]
  );

  const cardEstimate = useMemo(
    () =>
      calculateBookingEstimate({
        cruise: activeCruise,
        nights: cardNights,
        totalGuests: cardGuests,
        baseGuests: boat.baseGuests,
        fullTimeAcRequested: cardFullTimeAc,
        fullTimeAcCharge: boat.acDetails?.fullTimeAcCharge,
        selectedActivities: selectedActivitiesObjects,
      }),
    [
      activeCruise,
      cardNights,
      cardGuests,
      boat.baseGuests,
      cardFullTimeAc,
      boat.acDetails?.fullTimeAcCharge,
      selectedActivitiesObjects,
    ]
  );

  const dialPhone = (supportPhone || '+919876543210').replace(/\s+/g, '');

  const activeImage = galleryImages[activeImgIndex] || boat.image;
  const hasRating = typeof boat.rating === 'number' && boat.rating > 0;
  const hasReviews = typeof boat.reviews === 'number' && boat.reviews > 0;
  const bookingModalFoodPref: 'Vegetarian' | 'Non-Vegetarian' | 'Mixed (Veg & Non-Veg)' =
    foodFilter === 'veg'
      ? 'Vegetarian'
      : foodFilter === 'nonVeg'
        ? 'Non-Vegetarian'
        : 'Mixed (Veg & Non-Veg)';

  const content = (
    <>
      {!embedded && (
        /* Breadcrumb & Quick Back Link */
        <div className="flex items-center justify-between gap-4 mb-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-500 min-w-0 font-medium"
          >
            <Link href="/" className="hover:text-[#0f8a4b] transition-colors shrink-0">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/houseboats"
              className="hover:text-[#0f8a4b] transition-colors shrink-0"
            >
              Houseboats
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold truncate max-w-[160px] sm:max-w-none">
              {boat.title}
            </span>
          </nav>

          <Link
            href="/houseboats"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0f8a4b] transition-colors bg-white hover:bg-emerald-50 px-3.5 py-1.5 rounded-full border border-slate-200 shadow-xs shrink-0"
          >
            <ArrowLeft size={14} />
            <span>All Houseboats</span>
          </Link>
        </div>
      )}

      {/* DELUXE-STYLE INTERACTIVE CATEGORY & BEDROOM SWITCHER */}
      {allBoats.length > 1 && (
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-xs mb-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex bg-slate-100 p-1 rounded-full border border-slate-200/80">
              {(['private', 'sharing'] as const).map((cat) => {
                const targetFleet = cat === 'sharing' ? sharingFleet : privateFleet;
                const firstTarget = targetFleet[0];
                const isCatActive = switcherCategory === cat;
                if (!firstTarget) return null;

                if (embedded && onSelectEmbeddedBoat) {
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSelectEmbeddedBoat(firstTarget)}
                      className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        isCatActive
                          ? 'bg-[#0f8a4b] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {cat === 'private' ? 'Private Houseboats' : 'Sharing Houseboats'}
                    </button>
                  );
                }

                return (
                  <Link
                    key={cat}
                    href={`/houseboats/${firstTarget.slug}`}
                    className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      isCatActive
                        ? 'bg-[#0f8a4b] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat === 'private' ? 'Private Houseboats' : 'Sharing Houseboats'}
                  </Link>
                );
              })}
            </div>

            <span className="text-[11px] font-medium text-slate-500">
              Switch bedroom configuration or vessel tier
            </span>
          </div>

          {/* Bedroom / Vessel Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
            {switcherBoats.map((item) => {
              const isCurrent = item.slug === boat.slug;
              const chipClasses = `flex-none inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                isCurrent
                  ? 'bg-emerald-50 text-[#0f8a4b] border-[#0f8a4b] shadow-xs'
                  : 'bg-[#fbfaf7] text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-[#0f8a4b]'
              }`;

              if (embedded && onSelectEmbeddedBoat) {
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onSelectEmbeddedBoat(item)}
                    className={`${chipClasses} cursor-pointer`}
                  >
                    <span>{item.title}</span>
                    {item.price > 0 && (
                      <span className="text-[11px] font-normal text-slate-500">
                        · ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <Link
                  key={item.slug}
                  href={`/houseboats/${item.slug}`}
                  className={chipClasses}
                >
                  <span>{item.title}</span>
                  {item.price > 0 && (
                    <span className="text-[11px] font-normal text-slate-500">
                      · ₹{item.price.toLocaleString('en-IN')}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION A: HERO HEADER, GALLERY & LIVE PRICING BOOKING CARD */}
      <section aria-labelledby="houseboat-hero-title" className="mb-12">
        <div className="space-y-2.5 max-w-4xl mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-emerald-50 text-[#0f8a4b] border border-emerald-200 px-3 py-1 rounded-full text-xs font-semibold tracking-wide">
              {boat.category === 'sharing'
                ? 'Sharing Houseboat'
                : 'Private Houseboat'}
            </span>
            {boat.tag && (
              <span className="bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-full text-xs font-semibold">
                {boat.tag}
              </span>
            )}
            {hasRating && (
              <div className="flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200/80 px-2.5 py-1 rounded-full text-xs font-semibold">
                <Star size={13} className="fill-amber-400 text-amber-400" />
                <span>{boat.rating}</span>
                {hasReviews && (
                  <span className="text-slate-500 font-normal">
                    ({boat.reviews} reviews)
                  </span>
                )}
              </div>
            )}
          </div>

          {embedded ? (
            <h2
              id="houseboat-hero-title"
              className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 break-words leading-[1.15]"
            >
              {boat.title}
            </h2>
          ) : (
            <h1
              id="houseboat-hero-title"
              className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 break-words leading-[1.15]"
            >
              {boat.title}
            </h1>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-600 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} className="text-[#0f8a4b] shrink-0" />
              <span>{boat.location || 'Alleppey / Alappuzha Backwaters'}</span>
            </span>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble size={15} className="text-[#0f8a4b] shrink-0" />
              <span>
                {boat.bedrooms} Bedroom{boat.bedrooms > 1 ? 's' : ''}
              </span>
            </span>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Users size={15} className="text-[#0f8a4b] shrink-0" />
              <span>{boat.capacity}</span>
            </span>
          </div>

          {boat.desc && (
            <p className="text-slate-600 text-[15px] sm:text-base leading-[1.7] pt-1">
              {boat.desc}
            </p>
          )}
        </div>

          {/* 2-Column Layout: Left Image Gallery + Right Live Booking Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full min-w-0">
            {/* Left Column: Main Photo + Horizontal Thumbnails */}
            <div className="lg:col-span-7 space-y-3 w-full min-w-0">
              <div className="relative h-72 sm:h-[390px] md:h-[430px] rounded-3xl overflow-hidden shadow-md border border-slate-200 bg-slate-900">
                <Image
                  src={activeImage}
                  alt={`${boat.title} photo ${activeImgIndex + 1}`}
                  fill
                  priority
                  className="object-cover transition-all duration-500"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImgIndex(
                          (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                        )
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImgIndex((prev) => (prev + 1) % galleryImages.length)
                      }
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="View full screen gallery"
                  className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 bg-black/55 hover:bg-black/75 text-white text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-md border border-white/20 transition-colors cursor-pointer"
                >
                  <Maximize2 size={13} />
                  <span>Full Screen</span>
                </button>

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs sm:text-sm">
                  <span className="bg-black/45 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 font-medium">
                    {activeCruise.label} · {activeCruise.checkInTime} – {activeCruise.checkOutTime}
                  </span>
                  <span className="bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 text-xs">
                    {activeImgIndex + 1} / {galleryImages.length}
                  </span>
                </div>
              </div>

              {/* Thumbnail Strip */}
              <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                {galleryImages.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImgIndex(idx)}
                    className={`relative flex-none w-24 sm:w-28 h-18 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImgIndex === idx
                        ? 'border-sky-600 ring-2 ring-sky-500/25 opacity-100'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${boat.title} thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="160px"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Clean Booking Widget Card Matching Reference Style with Auto Live Price */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-md w-full">
              {/* 2x2 Control Grid */}
              <div className="grid grid-cols-2 gap-3">
                {/* 1. CRUISE TYPE */}
                <div>
                  <label
                    htmlFor="widget-cruise-type"
                    className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 mb-1.5 block"
                  >
                    Cruise Type
                  </label>
                  <select
                    id="widget-cruise-type"
                    value={activeCruise.cruiseType}
                    onChange={(e) =>
                      setSelectedCruiseType(e.target.value as CruiseTypeKey)
                    }
                    className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-900 bg-white focus:outline-none focus:border-[#0f8a4b] cursor-pointer"
                  >
                    {cruiseOptions.map((opt) => (
                      <option key={opt.cruiseType} value={opt.cruiseType}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. FULL-TIME AC */}
                <div>
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 mb-1.5 block">
                    Full-Time AC
                  </span>
                  {cardAcSupported ? (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={cardFullTimeAc}
                      onClick={() => setCardFullTimeAc((prev) => !prev)}
                      className="w-full h-11 rounded-xl border border-slate-200 px-3 flex items-center justify-between bg-white hover:border-slate-300 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-medium text-slate-900">
                        {cardFullTimeAc ? 'Added' : 'Add'}
                      </span>
                      <span
                        className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                          cardFullTimeAc ? 'bg-[#0f8a4b]' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                            cardFullTimeAc ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                  ) : (
                    <div className="w-full h-11 rounded-xl border border-slate-200 px-3 flex items-center justify-between bg-slate-50 text-xs sm:text-sm font-medium text-slate-700">
                      <span className="truncate">
                        {boat.acDetails?.availabilityType === 'fullTime'
                          ? 'Included'
                          : boat.acDetails?.timingText || 'Scheduled AC'}
                      </span>
                      <Snowflake size={14} className="text-sky-600 shrink-0" />
                    </div>
                  )}
                </div>

                {/* 3. DATES */}
                <div>
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 mb-1.5 block">
                    Dates
                  </span>
                  <button
                    type="button"
                    onClick={() => setDatePickerOpen((prev) => !prev)}
                    className={`w-full h-11 rounded-xl border px-3 flex items-center justify-between gap-2 bg-white hover:border-slate-300 transition-colors cursor-pointer text-left ${
                      datePickerOpen ? 'border-[#0f8a4b]' : 'border-slate-200'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-medium text-slate-800 truncate">
                      {cardCheckInDate
                        ? activeCruise.cruiseType === 'dayCruise'
                          ? formatDisplayDate(cardCheckInDate)
                          : `${formatDisplayDate(cardCheckInDate).replace(/\s\d{4}$/, '')} – ${formatDisplayDate(cardCheckOutDate).replace(/\s\d{4}$/, '')}`
                        : 'Select dates'}
                    </span>
                    <Calendar size={15} className="text-slate-500 shrink-0" />
                  </button>
                </div>

                {/* 4. GUESTS */}
                <div>
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 mb-1.5 block">
                    Guests
                  </span>
                  <div className="w-full h-11 rounded-xl border border-slate-200 px-2 flex items-center justify-between bg-white">
                    <button
                      type="button"
                      onClick={() => setCardGuests((prev) => Math.max(1, prev - 1))}
                      disabled={cardGuests <= 1}
                      aria-label="Decrease guests"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 font-semibold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="text-sm font-semibold text-slate-900">
                      {cardGuests}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCardGuests((prev) => Math.min(guestLimits.max, prev + 1))
                      }
                      disabled={cardGuests >= guestLimits.max}
                      aria-label="Increase guests"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 font-semibold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Inline Date Selector Drawer */}
              <AnimatePresence initial={false}>
                {datePickerOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 p-3.5 rounded-2xl bg-[#fbfaf7] border border-slate-200/90 space-y-3">
                      <div
                        className={`grid grid-cols-1 ${
                          activeCruise.cruiseType === 'dayCruise'
                            ? 'sm:grid-cols-1'
                            : 'sm:grid-cols-2'
                        } gap-2.5`}
                      >
                        <div>
                          <label
                            htmlFor="widget-checkin-date"
                            className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-1"
                          >
                            {activeCruise.cruiseType === 'dayCruise'
                              ? 'Cruise Date'
                              : 'Check-in Date'}
                          </label>
                          <input
                            id="widget-checkin-date"
                            type="date"
                            min={todayStr}
                            value={cardCheckInDate}
                            onChange={(e) => setCardCheckInDate(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#0f8a4b]"
                          />
                        </div>

                        {activeCruise.cruiseType !== 'dayCruise' && (
                          <div>
                            <label
                              htmlFor="widget-checkout-date"
                              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-1"
                            >
                              Check-out Date
                            </label>
                            <input
                              id="widget-checkout-date"
                              type="date"
                              min={addDaysToIsoDate(cardCheckInDate, 1)}
                              disabled={!activeCruise.supportsMultiNight}
                              value={cardCheckOutDate}
                              onChange={(e) => setCardCheckOutDate(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#0f8a4b] disabled:bg-slate-100"
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>
                          {activeCruise.checkInTime} – {activeCruise.checkOutTime}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDatePickerOpen(false)}
                          className="font-semibold text-[#0f8a4b] hover:underline cursor-pointer"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Helper Micro Row */}
              <div className="flex items-start justify-between gap-2 text-[11px] text-slate-500 mt-3.5 pb-3.5 border-b border-slate-200">
                <span className="leading-snug">
                  •{' '}
                  {boat.bookingRestrictions?.bookingNotice ||
                    'Weekends & holidays book out first'}
                </span>
                <span className="text-right shrink-0 font-medium text-slate-600 leading-snug">
                  {boat.baseGuests || guestLimits.min} incl. · max {guestLimits.max}
                </span>
              </div>

              {/* Auto Live Price Display */}
              <div className="py-4 space-y-1.5">
                {cardEstimate.hasEstimate ? (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-slate-500 block">
                          Estimated Total
                        </span>
                        <div className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mt-0.5">
                          {cardEstimate.priceDisplay}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2.5 py-1 rounded-full shrink-0">
                        {activeCruise.cruiseType === 'dayCruise'
                          ? activeCruise.duration
                          : `${cardNights} night${cardNights > 1 ? 's' : ''}`}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {cardEstimate.breakdown.map((b) => `${b.label}: ${b.amountText}`).join(' · ')}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Live availability and final rate confirmed directly on WhatsApp.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-base sm:text-lg font-bold text-slate-900">
                      Price on Request
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Rates for {activeCruise.label} vary by date and availability. Send your enquiry on WhatsApp for the exact quote.
                    </p>
                  </>
                )}
              </div>

              {/* Bottom Action Buttons (Call + Green WhatsApp Booking Button) */}
              <div className="flex items-center gap-2.5">
                <a
                  href={`tel:${dialPhone}`}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full border border-slate-300 hover:border-slate-400 bg-white text-slate-800 font-semibold text-sm transition-colors shrink-0"
                >
                  <Phone size={15} className="text-slate-700" />
                  <span>Call</span>
                </a>

                <button
                  type="button"
                  onClick={() => openBookingForCruise(activeCruise.cruiseType, 4)}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#0f8a4b] hover:bg-[#0c723e] text-white font-semibold text-sm transition-all shadow-sm cursor-pointer"
                >
                  <WhatsAppIcon size={17} className="text-white fill-white shrink-0" />
                  <span>Book on WhatsApp</span>
                </button>
              </div>

              {/* Trust Notice */}
              <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 text-center">
                <ShieldCheck size={14} className="text-[#0f8a4b] shrink-0" />
                <span>No payment until we confirm · Direct WhatsApp booking</span>
              </div>
            </div>
          </div>

          {/* Video Gallery (only rendered when videos exist in Sanity) */}
          {videos.length > 0 && (
            <div className="mt-6 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <Play size={18} className="text-sky-600" />
                <h2 className="font-playfair text-xl font-semibold text-[#0b1f3a]">
                  Houseboat Video Walkthrough
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videos.map((vid, idx) => {
                  const fileUrl = vid.videoFile?.asset?.url;
                  const extUrl = vid.videoUrl;
                  const poster = urlForImage(vid.posterImage) || undefined;
                  return (
                    <div
                      key={vid._key || idx}
                      className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950"
                    >
                      {fileUrl ? (
                        <video
                          controls
                          playsInline
                          poster={poster}
                          className="w-full h-56 sm:h-64 object-cover"
                        >
                          <source
                            src={fileUrl}
                            type={vid.videoFile?.asset?.mimeType || 'video/mp4'}
                          />
                        </video>
                      ) : extUrl ? (
                        <div className="p-5 text-white flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold text-sm">
                              {vid.title || `Vessel Video ${idx + 1}`}
                            </p>
                            <p className="text-xs text-slate-300 mt-1 truncate max-w-xs">
                              {extUrl}
                            </p>
                          </div>
                          <a
                            href={extUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shrink-0"
                          >
                            <Play size={13} />
                            <span>Watch Video</span>
                          </a>
                        </div>
                      ) : null}
                      {fileUrl && vid.title && (
                        <p className="px-4 py-2.5 text-xs font-medium text-white bg-[#0b1f3a]">
                          {vid.title}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* SECTION B: ABOUT THIS HOUSEBOAT */}
        <section
          id="about-houseboat"
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-10"
        >
          <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-[#0b1f3a] mb-3">
            About This Houseboat
          </h2>
          <p className="text-slate-600 leading-[1.75] text-[15px] sm:text-base max-w-4xl">
            {boat.longDesc || boat.desc}
          </p>

          {/* Core Specs Grid (rendered dynamically from configured CMS fields) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-6">
            <div className="bg-[#fbfaf7] rounded-2xl p-4 border border-slate-200/80 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                <BedDouble size={18} />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Bedrooms
                </p>
                <p className="font-semibold text-sm text-slate-800 mt-0.5">
                  {boat.bedrooms} Bedroom{boat.bedrooms > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="bg-[#fbfaf7] rounded-2xl p-4 border border-slate-200/80 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                <Users size={18} />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Max Capacity
                </p>
                <p className="font-semibold text-sm text-slate-800 mt-0.5">
                  {boat.maxGuests ? `Up to ${boat.maxGuests} Guests` : boat.capacity}
                </p>
              </div>
            </div>

            {typeof boat.bathrooms === 'number' && boat.bathrooms > 0 && (
              <div className="bg-[#fbfaf7] rounded-2xl p-4 border border-slate-200/80 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <Bath size={18} />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Bathrooms
                  </p>
                  <p className="font-semibold text-sm text-slate-800 mt-0.5">
                    {boat.bathrooms} Attached Bathroom{boat.bathrooms > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            )}

            {(boat.acDetails?.timingText || activeCruise.acTimingNote) && (
              <div className="bg-[#fbfaf7] rounded-2xl p-4 border border-slate-200/80 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <Snowflake size={18} />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Air Conditioning
                  </p>
                  <p className="font-semibold text-xs sm:text-sm text-slate-800 mt-0.5">
                    {boat.acDetails?.timingText || activeCruise.acTimingNote}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Vessel Spaces (Living, Dining, Upper Deck) if configured in Sanity */}
          {(boat.vesselDetails?.livingArea ||
            boat.vesselDetails?.diningArea ||
            boat.vesselDetails?.upperDeck) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
              {boat.vesselDetails.livingArea && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70">
                  <span className="text-[11px] uppercase tracking-wider text-sky-700 font-semibold block">
                    Living Area
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1">
                    {boat.vesselDetails.livingArea}
                  </p>
                </div>
              )}
              {boat.vesselDetails.diningArea && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70">
                  <span className="text-[11px] uppercase tracking-wider text-sky-700 font-semibold block">
                    Dining Space
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1">
                    {boat.vesselDetails.diningArea}
                  </p>
                </div>
              )}
              {boat.vesselDetails.upperDeck && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70">
                  <span className="text-[11px] uppercase tracking-wider text-sky-700 font-semibold block">
                    Upper Deck / Sundeck
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1">
                    {boat.vesselDetails.upperDeck}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Suitable Guest Types & Special Facilities */}
          {((boat.vesselDetails?.suitableFor &&
            boat.vesselDetails.suitableFor.length > 0) ||
            (boat.vesselDetails?.specialFacilities &&
              boat.vesselDetails.specialFacilities.length > 0)) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-5 border-t border-slate-100">
              {boat.vesselDetails?.suitableFor &&
                boat.vesselDetails.suitableFor.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Suitable For
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {boat.vesselDetails.suitableFor.map((item) => (
                        <span
                          key={item}
                          className="bg-sky-50 text-sky-800 border border-sky-200/70 px-3 py-1 rounded-full text-xs font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              {boat.vesselDetails?.specialFacilities &&
                boat.vesselDetails.specialFacilities.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Special Facilities
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {boat.vesselDetails.specialFacilities.map((fac) => (
                        <span
                          key={fac}
                          className="bg-emerald-50 text-emerald-800 border border-emerald-200/70 px-3 py-1 rounded-full text-xs font-medium"
                        >
                          {fac}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* Highlights */}
          {boat.highlights && boat.highlights.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-100">
              {boat.highlights.map((h, i) => (
                <div
                  key={`${h}-${i}`}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 bg-[#fbfaf7] p-3.5 rounded-2xl border border-slate-200/70 font-medium"
                >
                  <Sparkles size={15} className="text-sky-600 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION C: CRUISE TYPE SELECTION */}
        <section id="cruise-types" className="mb-10">
          <div className="mb-5">
            <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-[#0b1f3a]">
              Select Your Cruise Experience
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1">
              Choose a cruise option below to update schedules, included meals, and booking details dynamically.
            </p>
          </div>

          <div
            className={`grid grid-cols-1 ${
              cruiseOptions.length === 1
                ? 'md:grid-cols-1 max-w-2xl'
                : cruiseOptions.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-3'
            } gap-5`}
          >
            {cruiseOptions.map((option) => {
              const isSelected = activeCruise.cruiseType === option.cruiseType;
              return (
                <div
                  key={option.cruiseType}
                  onClick={() => setSelectedCruiseType(option.cruiseType)}
                  className={`rounded-3xl p-5 sm:p-6 border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-emerald-50/55 text-slate-900 border-[#0f8a4b] ring-2 ring-[#0f8a4b]/15 shadow-sm'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-300 shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span
                          className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 ${
                            isSelected
                              ? 'bg-[#0f8a4b] text-white'
                              : option.availabilityStatus === 'onRequest'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-emerald-50 text-[#0f8a4b] border border-emerald-200'
                          }`}
                        >
                          {isSelected
                            ? 'Selected Option'
                            : option.availabilityStatus === 'onRequest'
                              ? 'Availability on Request'
                              : 'Available Option'}
                        </span>
                        <h3 className="font-playfair text-xl font-bold text-slate-900">
                          {option.title}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        {option.price ? (
                          <>
                            <span className="text-lg sm:text-xl font-bold block text-slate-900">
                              ₹{option.price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {option.priceUnit}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            Price on Request
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed mb-4 text-slate-600">
                      {option.description}
                    </p>

                    {/* Timings Grid */}
                    <div
                      className={`grid grid-cols-3 gap-2 p-3 rounded-2xl text-xs mb-4 ${
                        isSelected
                          ? 'bg-white border border-emerald-200/80'
                          : 'bg-[#fbfaf7] border border-slate-200/80'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] block text-slate-400">
                          {option.cruiseType === 'dayCruise' ? 'Boarding' : 'Check-in'}
                        </span>
                        <span className="font-semibold text-slate-900">{option.checkInTime}</span>
                      </div>
                      <div>
                        <span className="text-[10px] block text-slate-400">
                          {option.cruiseType === 'dayCruise' ? 'Return' : 'Check-out'}
                        </span>
                        <span className="font-semibold text-slate-900">{option.checkOutTime}</span>
                      </div>
                      <div>
                        <span className="text-[10px] block text-slate-400">Duration</span>
                        <span className="font-semibold text-slate-900">{option.duration}</span>
                      </div>
                    </div>

                    {/* Included Meals */}
                    {option.includedMeals.length > 0 && (
                      <div className="mb-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-slate-500">
                          Included Meals
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {option.includedMeals.map((meal) => (
                            <span
                              key={meal}
                              className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${
                                isSelected
                                  ? 'bg-white text-slate-800 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {meal}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Available Facilities */}
                    {option.facilities.length > 0 && (
                      <div className="space-y-1.5 mb-5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Key Facilities
                        </p>
                        {option.facilities.slice(0, 3).map((fac) => (
                          <div
                            key={fac}
                            className="flex items-start gap-2 text-xs text-slate-600"
                          >
                            <CheckCircle2
                              size={14}
                              className="shrink-0 mt-0.5 text-[#0f8a4b]"
                            />
                            <span>{fac}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openBookingForCruise(option.cruiseType, 4);
                    }}
                    className={`w-full py-2.5 rounded-full font-semibold text-xs sm:text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0f8a4b] hover:bg-[#0c723e] text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    Enquire for {option.label}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION D: CRUISE ROUTE & SCHEDULE TIMELINE */}
        <section
          id="cruise-route"
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-[#0b1f3a]">
                Cruise Route & Schedule
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm mt-1">
                {boat.routeSummary ||
                  `Schedule overview for ${activeCruise.label} departing from ${boat.boardingLocation || 'Alleppey Backwaters'}.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-800 border border-sky-200 px-3 py-1.5 rounded-full">
                <MapPin size={13} />
                <span>Boarding: {boat.boardingLocation}</span>
              </span>
              {boat.returnLocation && (
                <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full">
                  <Clock size={13} />
                  <span>Return: {activeCruise.checkOutTime}</span>
                </span>
              )}
            </div>
          </div>

          {routeStops.length > 0 ? (
            <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-100">
              {routeStops.map((stop, idx) => {
                const Icon = STOP_ICONS[stop.stopType || 'cruise'] || Compass;
                return (
                  <div key={stop._key || idx} className="relative">
                    <span className="absolute -left-6 sm:-left-8 top-0.5 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#0f8a4b] text-white flex items-center justify-center shadow-xs">
                      <Icon size={13} />
                    </span>
                    <div className="bg-[#fbfaf7] rounded-2xl p-4 border border-slate-200/80">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-[#0f8a4b] bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                          {stop.time}
                        </span>
                        <h3 className="font-semibold text-sm sm:text-base text-slate-900">
                          {stop.title}
                        </h3>
                      </div>
                      {stop.location && (
                        <p className="text-xs text-slate-500 font-medium mb-1">
                          Destination: {stop.location}
                        </p>
                      )}
                      {stop.description && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {stop.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#fbfaf7] rounded-2xl p-5 border border-slate-200/80 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                <div className="bg-white p-4 rounded-xl border border-slate-200/70">
                  <span className="text-[11px] uppercase tracking-wider text-sky-700 font-semibold block mb-1">
                    Boarding & Departure
                  </span>
                  <p className="font-semibold text-slate-900">
                    {activeCruise.checkInTime} at {boat.boardingLocation}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Welcome refreshments served upon boarding as the cruise enters the backwaters.
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200/70">
                  <span className="text-[11px] uppercase tracking-wider text-sky-700 font-semibold block mb-1">
                    {activeCruise.cruiseType === 'dayCruise'
                      ? 'Cruise & Meal Stop'
                      : 'Lake Cruise & Anchoring'}
                  </span>
                  <p className="font-semibold text-slate-900">
                    Alleppey Lakes, Village Canals & Meal Breaks
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {activeCruise.cruiseType === 'dayCruise'
                      ? 'Continuous daytime cruising with onboard lunch break and evening tea before return.'
                      : 'Scenic afternoon cruise, sunset village anchoring, freshly cooked dinner, and serene morning sail.'}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200/70">
                  <span className="text-[11px] uppercase tracking-wider text-sky-700 font-semibold block mb-1">
                    Return & Check-out
                  </span>
                  <p className="font-semibold text-slate-900">
                    {activeCruise.checkOutTime} at {boat.returnLocation || boat.boardingLocation}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Detailed custom route checkpoints can be configured per houseboat in Sanity CMS.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SECTION E: ONBOARD FOOD MENU */}
        <section
          id="food-menu"
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <UtensilsCrossed size={20} className="text-sky-700" />
                <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-[#0b1f3a]">
                  Onboard Kerala Food Menu
                </h2>
              </div>
              <p className="text-slate-600 text-xs sm:text-sm max-w-2xl">
                Showing only the meals included in <strong>{activeCruise.label}</strong> (
                {activeCruise.includedMeals.join(', ')}). Select your dietary preference for your enquiry:
              </p>
            </div>

            {/* Veg / Non-Veg Preference Switcher */}
            <div className="inline-flex bg-slate-100 p-1 rounded-full border border-slate-200 self-start md:self-auto">
              {[
                { key: 'all' as const, label: 'All Options' },
                { key: 'nonVeg' as const, label: 'Non-Veg Menu' },
                { key: 'veg' as const, label: 'Vegetarian Menu' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFoodFilter(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    foodFilter === tab.key
                      ? 'bg-[#0f8a4b] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {foodCourses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {foodCourses.map((course) => (
                <div
                  key={course.key}
                  className="bg-[#fbfaf7] rounded-2xl overflow-hidden border border-slate-200/80 flex flex-col"
                >
                  {course.image && (
                    <div className="relative h-36 w-full overflow-hidden">
                      <Image
                        src={course.image}
                        alt={course.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-playfair font-bold text-base text-[#0b1f3a]">
                          {course.title}
                        </h3>
                        {course.timing && (
                          <span className="text-[11px] font-medium text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full shrink-0">
                            {course.timing}
                          </span>
                        )}
                      </div>

                      {course.description && (
                        <p className="text-xs text-slate-600 leading-relaxed mb-2">
                          {course.description}
                        </p>
                      )}

                      {(foodFilter === 'all' || foodFilter === 'veg') &&
                        course.vegItems.length > 0 && (
                          <div className="mt-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                              Vegetarian
                            </span>
                            <ul className="text-xs text-slate-700 space-y-0.5 list-disc list-inside">
                              {course.vegItems.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                      {(foodFilter === 'all' || foodFilter === 'nonVeg') &&
                        course.nonVegItems.length > 0 && (
                          <div className="mt-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                              Non-Vegetarian
                            </span>
                            <ul className="text-xs text-slate-700 space-y-0.5 list-disc list-inside">
                              {course.nonVegItems.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#fbfaf7] rounded-2xl p-4 border border-slate-200/80 text-xs sm:text-sm text-slate-600 flex items-center gap-2.5">
              <Coffee size={18} className="text-sky-600 shrink-0" />
              <span>
                Meals included for {activeCruise.label}:{' '}
                <strong>{activeCruise.includedMeals.join(', ')}</strong>. Full menu details are customizable on WhatsApp enquiry.
              </span>
            </div>
          )}

          {boat.foodNotes && (
            <p className="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
              {boat.foodNotes}
            </p>
          )}
        </section>

        {/* SECTION F: OPTIONAL ACTIVITIES & EXPERIENCES */}
        {optionalActivities.length > 0 && (
          <section id="optional-activities" className="mb-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <div>
                <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-[#0b1f3a]">
                  Optional Activities & Experiences
                </h2>
                <p className="text-slate-600 text-xs sm:text-sm mt-1">
                  Enhance your backwater trip by selecting optional activities to include in your WhatsApp enquiry.
                </p>
              </div>
              {selectedActivityIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => openBookingForCruise(activeCruise.cruiseType, 4)}
                  className="text-xs font-semibold text-white bg-[#0f8a4b] hover:bg-[#0c723e] px-4 py-2 rounded-full transition-colors cursor-pointer self-start sm:self-auto"
                >
                  Book with {selectedActivityIds.length} Selected Activit
                  {selectedActivityIds.length > 1 ? 'ies' : 'y'} →
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {optionalActivities.map((act) => {
                const isAdded = selectedActivityIds.includes(act.id);
                return (
                  <div
                    key={act.id}
                    className={`rounded-2xl overflow-hidden border transition-all flex flex-col justify-between bg-white ${
                      isAdded
                        ? 'border-sky-600 ring-2 ring-sky-500/20 shadow-md'
                        : 'border-slate-200/90 shadow-xs'
                    }`}
                  >
                    <div>
                      {act.image && (
                        <div className="relative h-36 w-full overflow-hidden">
                          <Image
                            src={act.image}
                            alt={act.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 25vw"
                          />
                          {act.duration && (
                            <span className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
                              {act.duration}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="p-4">
                        <h3 className="font-semibold text-sm sm:text-base text-[#0b1f3a]">
                          {act.title}
                        </h3>
                        {act.description && (
                          <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                            {act.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-[#0b1f3a]">
                        {act.price ? (
                          <>
                            ₹{act.price.toLocaleString('en-IN')}
                            <span className="text-[11px] font-normal text-slate-500">
                              {' '}
                              {act.unit || ''}
                            </span>
                          </>
                        ) : (
                          <span className="text-slate-500 font-medium">
                            Price on Request
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleActivity(act.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          isAdded
                            ? 'bg-[#0f8a4b] text-white'
                            : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-[#0f8a4b]'
                        }`}
                      >
                        {isAdded ? <Check size={13} /> : <Plus size={13} />}
                        <span>{isAdded ? 'Added' : 'Select'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION G: FACILITIES & IMPORTANT INFORMATION */}
        <section
          id="facilities-policies"
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-10 space-y-7"
        >
          <div>
            <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-[#0b1f3a] mb-4">
              Facilities & Important Information
            </h2>

            {/* Package Inclusions & Amenities */}
            {(boat.inclusions.length > 0 || (boat.amenities && boat.amenities.length > 0)) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-medium">
                {Array.from(
                  new Set([...(boat.inclusions || []), ...(boat.amenities || [])])
                ).map((item, idx) => (
                  <div
                    key={`${item}-${idx}`}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 bg-[#fbfaf7] p-3.5 rounded-2xl border border-slate-200/70"
                  >
                    <CheckCircle2
                      size={17}
                      className="text-emerald-600 shrink-0 mt-0.5"
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Verified Sanity Policies (strictly shown only if configured in Sanity) */}
          {policyEntries.length > 0 ? (
            <div className="pt-6 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck size={20} className="text-sky-700" />
                <h3 className="font-playfair text-xl font-semibold text-[#0b1f3a]">
                  Policies & Cruise Guidelines
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {policyEntries.map((policy) => (
                  <div
                    key={policy.label}
                    className="bg-[#fbfaf7] rounded-2xl p-4 border border-slate-200/80"
                  >
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0b1f3a] mb-1.5">
                      {policy.label}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {policy.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="pt-5 border-t border-slate-100 flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
              <Info size={17} className="text-sky-600 shrink-0 mt-0.5" />
              <span>
                Guest capacity ({boat.capacity}), AC operating schedule, extra-guest charges, and seasonal/cancellation terms are confirmed transparently during your WhatsApp enquiry prior to reservation.
              </span>
            </div>
          )}
        </section>

        {/* SECTION H: EXPLORE SIMILAR HOUSEBOATS */}
        {!embedded && similarBoats.length > 0 && (
          <section id="similar-houseboats" className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-[#0b1f3a]">
                Explore Similar Houseboats
              </h2>
              <Link
                href="/houseboats"
                className="text-xs sm:text-sm font-semibold text-sky-700 hover:underline"
              >
                View All Houseboats →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {similarBoats.map((other) => (
                <Link
                  key={other.slug || other.id}
                  href={`/houseboats/${other.slug}`}
                  className="group bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-sky-400 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden">
                      <Image
                        src={other.image}
                        alt={other.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, 25vw"
                      />
                      <span className="absolute top-3 left-3 bg-[#0b1f3a]/85 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
                        {other.category === 'sharing'
                          ? 'Sharing Houseboat'
                          : 'Private Houseboat'}
                      </span>
                    </div>

                    <div className="p-4">
                      <h3 className="font-playfair font-bold text-base text-[#0b1f3a] group-hover:text-sky-700 transition-colors line-clamp-1">
                        {other.title}
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1.5 font-medium">
                        <span>
                          {other.bedrooms} Bedroom{other.bedrooms > 1 ? 's' : ''}
                        </span>
                        <span>·</span>
                        <span>{other.capacity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="text-sm font-bold text-[#0b1f3a]">
                      {other.price && other.price > 0 ? (
                        <>
                          ₹{other.price.toLocaleString('en-IN')}
                          <span className="text-[11px] font-normal text-slate-500">
                            {' '}
                            {other.unit}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-semibold text-slate-600">
                          Price on Request
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-sky-700 group-hover:translate-x-0.5 transition-transform">
                      View Details →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* SECTION I: FREQUENTLY ASKED QUESTIONS */}
        {displayFaqs.length > 0 && (
          <section
            id="houseboat-faqs"
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs"
          >
            <div className="flex items-center gap-2 mb-5">
              <HelpCircle size={20} className="text-sky-700" />
              <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-[#0b1f3a]">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {displayFaqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq._key || `${faq.question}-${idx}`}
                    className="border border-slate-200 rounded-2xl overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <span className="font-semibold text-sm sm:text-base text-[#0b1f3a]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-sky-700 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        )}
    </>
  );

  const overlays = (
    <>
      {/* FULLSCREEN GALLERY LIGHTBOX */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen gallery"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer z-10"
            >
              <X size={20} />
            </button>

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImgIndex(
                      (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                    );
                  }}
                  aria-label="Previous fullscreen image"
                  className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer z-10"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImgIndex((prev) => (prev + 1) % galleryImages.length);
                  }}
                  aria-label="Next fullscreen image"
                  className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer z-10"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <div
              className="relative w-full max-w-5xl h-[75vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={activeImage}
                alt={`${boat.title} fullscreen view`}
                fill
                className="object-contain"
                sizes="100vw"
              />
            </div>

            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white text-xs bg-black/60 px-4 py-1.5 rounded-full">
              {boat.title} · {activeImgIndex + 1} / {galleryImages.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* INTERACTIVE WHATSAPP BOOKING MODAL / BOTTOM SHEET */}
      <HouseboatBookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        boat={boat}
        cruiseOptions={cruiseOptions}
        selectedCruiseType={activeCruise.cruiseType}
        onSelectCruiseType={setSelectedCruiseType}
        optionalActivities={optionalActivities}
        selectedActivityIds={selectedActivityIds}
        onToggleActivity={toggleActivity}
        initialFoodPreference={bookingModalFoodPref}
        whatsappNumber={whatsappNumber}
        syncedCheckInDate={cardCheckInDate}
        syncedCheckOutDate={cardCheckOutDate}
        syncedGuestsCount={cardGuests}
        syncedFullTimeAc={cardFullTimeAc}
        initialStep={modalInitialStep}
        onSyncCheckInDate={setCardCheckInDate}
        onSyncCheckOutDate={setCardCheckOutDate}
        onSyncFullTimeAc={setCardFullTimeAc}
      />
    </>
  );

  if (embedded) {
    return (
      <div className="w-full">
        {content}
        {overlays}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-slate-800 pt-20 sm:pt-24 flex flex-col justify-between w-full max-w-full overflow-x-hidden">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 flex-1 w-full min-w-0 pb-28">
        {content}
      </main>

      {/* FLOATING BOTTOM ACTION BAR */}
      <aside
        aria-label="Book houseboat"
        className="fixed bottom-4 sm:bottom-5 left-3 sm:left-4 right-3 sm:right-4 z-40 flex justify-center pointer-events-none"
      >
        <div className="pointer-events-auto bg-white/95 backdrop-blur-xl p-1.5 sm:p-2 rounded-full shadow-[0_12px_40px_rgba(15,23,42,0.16)] border border-slate-200 flex items-center gap-2 sm:gap-2.5 w-full max-w-md">
          <div className="flex-1 bg-[#fbfaf7] text-slate-900 py-2.5 sm:py-3 px-3 sm:px-4 rounded-full flex flex-col items-center justify-center text-center border border-slate-200/80">
            <span className="text-[10px] text-slate-500 font-medium leading-none mb-0.5">
              {activeCruise.label}
              {activeCruise.cruiseType !== 'dayCruise'
                ? ` · ${cardNights}n`
                : ''}
            </span>
            {cardEstimate.hasEstimate ? (
              <div className="text-sm sm:text-base font-bold leading-none">
                {cardEstimate.priceDisplay}
              </div>
            ) : (
              <span className="text-xs sm:text-sm font-bold leading-none">
                Price on Request
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => openBookingForCruise(activeCruise.cruiseType, 4)}
            className="flex-1 bg-[#0f8a4b] hover:bg-[#0c723e] text-white py-3 sm:py-3.5 px-4 rounded-full font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.02] cursor-pointer"
          >
            <WhatsAppIcon size={18} className="text-white fill-white shrink-0" />
            <span>Book on WhatsApp</span>
          </button>
        </div>
      </aside>

      {overlays}

      <Footer settings={footerSettings} />
    </div>
  );
}
