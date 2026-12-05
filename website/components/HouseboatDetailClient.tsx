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
  Ship,
  Check,
  Play,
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
import {
  buildHouseboatWhatsAppMessage,
  buildWhatsAppUrl,
  resolveSupportPhone,
  resolveWhatsAppNumber,
} from '@/lib/whatsapp';
import Navbar from './Navbar';
import WhatsAppIcon from './WhatsAppIcon';
import HouseboatBookingModal from './HouseboatBookingModal';
import Footer from './Footer';

interface HouseboatDetailClientProps {
  boat: Houseboat;
  similarBoats: Houseboat[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  services: any[];
  globalFaqs: HouseboatFaqItem[];
  whatsappNumber?: string | null;
  supportPhone?: string | null;
  embedded?: boolean;
  footerSettings?: {
    siteName?: string;
    footerCopyright?: string;
    primaryWhatsApp?: string;
  };
}

const FACILITY_ICONS: Record<string, typeof CheckCircle2> = {
  check: CheckCircle2,
  bed: BedDouble,
  utensils: UtensilsCrossed,
  ship: Ship,
  compass: Compass,
  snowflake: Snowflake,
  shield: ShieldCheck,
  users: Users,
  coffee: UtensilsCrossed,
  sparkles: Sparkles,
};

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
  similarBoats,
  services,
  globalFaqs: _globalFaqs,
  whatsappNumber,
  supportPhone,
  embedded = false,
  footerSettings,
}: HouseboatDetailClientProps) {
  const galleryImages = useMemo(
    () =>
      boat.gallery && boat.gallery.length > 0
        ? boat.gallery.filter(Boolean)
        : boat.image
          ? [boat.image]
          : [],
    [boat.gallery, boat.image]
  );

  const [activeImgIndex, setActiveImgIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const cruiseOptions = useMemo(() => resolveCruiseOptions(boat), [boat]);
  const defaultCruiseType = useMemo(() => {
    const stayLower = (boat.stay || '').toLowerCase();
    if (stayLower.includes('day cruise')) {
      return cruiseOptions.find((c) => c.cruiseType === 'dayCruise')?.cruiseType || 'dayCruise';
    }
    return (
      cruiseOptions.find((c) => c.cruiseType === 'overnight')?.cruiseType ||
      cruiseOptions[0]?.cruiseType ||
      'overnight'
    );
  }, [boat.stay, cruiseOptions]);
  const [selectedCruiseType, setSelectedCruiseType] =
    useState<CruiseTypeKey>(defaultCruiseType);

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

  // Default check-in date stays synced cleanly to 1 night unless updated in full modal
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

  const effectiveMaxGuests = activeCruise.maxGuests || guestLimits.max;
  const effectiveMinGuests = guestLimits.min;
  const cardAcAlreadyIncluded =
    activeCruise.acType === 'Full AC' ||
    boat.acDetails?.availabilityType === 'fullTime';
  const cardAcNotIncluded = activeCruise.acType === 'No AC';

  // Reset image index, active cruise, and guest bounds cleanly if selected vessel changes
  useEffect(() => {
    setActiveImgIndex(0);
    setSelectedCruiseType(defaultCruiseType);
    setCardGuests((prev) =>
      Math.min(Math.max(effectiveMinGuests, prev), effectiveMaxGuests || 2)
    );
  }, [boat.slug, defaultCruiseType, effectiveMinGuests, effectiveMaxGuests]);

  useEffect(() => {
    setCardGuests((prev) =>
      Math.min(Math.max(effectiveMinGuests, prev), effectiveMaxGuests || 2)
    );
  }, [effectiveMinGuests, effectiveMaxGuests]);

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
    return [];
  }, [boat.faqs]);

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

  const dialPhone = resolveSupportPhone(supportPhone).tel;

  const cardWhatsAppUrl = useMemo(() => {
    const acText = cardAcAlreadyIncluded
      ? 'Full-Time AC Included'
      : cardFullTimeAc
        ? 'Full-Time AC Requested (Add)'
        : activeCruise.acTimingNote ||
          boat.acDetails?.timingText ||
          'No (Standard Scheduled AC)';

    const foodPrefText =
      foodFilter === 'veg'
        ? 'Vegetarian'
        : foodFilter === 'nonVeg'
          ? 'Non-Vegetarian'
          : 'Mixed (Veg & Non-Veg)';

    const msg = buildHouseboatWhatsAppMessage({
      houseboatName: boat.title,
      categoryLabel:
        boat.category === 'sharing' ? 'Sharing Houseboat' : 'Private Houseboat',
      bedrooms: boat.bedrooms,
      cruiseTypeLabel: activeCruise.label,
      cruiseTypeKey: activeCruise.cruiseType,
      checkInDate: formatDisplayDate(cardCheckInDate),
      checkOutDate:
        activeCruise.cruiseType === 'dayCruise'
          ? undefined
          : formatDisplayDate(cardCheckOutDate),
      boardingTime: activeCruise.checkInTime,
      returnTime: activeCruise.checkOutTime,
      nights: activeCruise.cruiseType === 'dayCruise' ? undefined : cardNights,
      adults: cardGuests,
      children: 0,
      totalGuests: cardGuests,
      foodPreference: foodPrefText,
      acPreference: acText,
      selectedActivities: selectedActivitiesObjects.map((a) =>
        a.price
          ? `${a.title} (₹${a.price.toLocaleString('en-IN')}${a.unit ? ` ${a.unit}` : ''})`
          : a.title
      ),
      customerName: 'Direct Website Guest',
      customerPhone: 'Via WhatsApp Chat',
      estimatedPriceText: cardEstimate.hasEstimate
        ? `${cardEstimate.priceDisplay} (${cardEstimate.availabilityDisplay})`
        : `${cardEstimate.priceDisplay} · ${cardEstimate.availabilityDisplay}`,
    });

    return buildWhatsAppUrl(resolveWhatsAppNumber(whatsappNumber), msg);
  }, [
    boat,
    activeCruise,
    cardAcAlreadyIncluded,
    cardFullTimeAc,
    cardCheckInDate,
    cardCheckOutDate,
    cardNights,
    cardGuests,
    foodFilter,
    selectedActivitiesObjects,
    cardEstimate,
    whatsappNumber,
  ]);

  const activeImage = galleryImages[activeImgIndex] || boat.image || '';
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
            <Link href="/" className="hover:text-sky-600 transition-colors shrink-0">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/houseboats"
              className="hover:text-sky-600 transition-colors shrink-0"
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-sky-600 transition-colors bg-white hover:bg-sky-50 px-3.5 py-1.5 rounded-full border border-slate-200 shadow-xs shrink-0"
          >
            <ArrowLeft size={14} />
            <span>All Houseboats</span>
          </Link>
        </div>
      )}

      {/* SECTION A: HERO HEADER, GALLERY & LIVE PRICING BOOKING CARD */}
      <section aria-labelledby="houseboat-hero-title" className="mb-12">
        <div className="space-y-2.5 max-w-4xl mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-sky-50 text-sky-700 border border-sky-200 px-3 py-1 rounded-full text-xs font-semibold tracking-wide">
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
              className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 break-words leading-[1.2]"
            >
              {boat.title}
            </h2>
          ) : (
            <h1
              id="houseboat-hero-title"
              className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 break-words leading-[1.2]"
            >
              {boat.title}
            </h1>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-600 font-medium">
            {boat.location && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} className="text-sky-600 shrink-0" />
                  <span>{boat.location}</span>
                </span>
                <span className="text-slate-300 hidden sm:inline">|</span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5">
              <BedDouble size={15} className="text-sky-600 shrink-0" />
              <span>
                {boat.bedrooms} Bedroom{boat.bedrooms > 1 ? 's' : ''}
              </span>
            </span>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Users size={15} className="text-sky-600 shrink-0" />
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
              {activeImage ? (
                <>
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
                  {galleryImages.length > 1 && (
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
                  )}
                </>
              ) : (
                <div className="h-72 sm:h-[390px] md:h-[430px] rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-100 via-sky-50/70 to-slate-100 flex flex-col items-center justify-center text-center p-6 gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-sky-100 text-sky-600 flex items-center justify-center shadow-xs">
                    <Ship size={28} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-700">{boat.title}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Photos can be uploaded in Admin CMS under 2. Gallery
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Clean Booking Widget Card Matching Reference Style with Auto Live Price */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-md w-full">
              {/* 1. CRUISE TYPE (Separate Selectable Radio Cards) */}
              <div className="mb-3.5">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 mb-2 block">
                  Cruise Type
                </span>
                <div role="radiogroup" aria-label="Cruise Type" className="space-y-2">
                  {cruiseOptions.map((opt) => {
                    const isSelected = activeCruise.cruiseType === opt.cruiseType;
                    return (
                      <button
                        key={opt.cruiseType}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSelectedCruiseType(opt.cruiseType)}
                        className={`w-full rounded-2xl border px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-sky-600 bg-sky-50/45 ring-1 ring-sky-600/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isSelected ? 'border-sky-600' : 'border-slate-300'
                            }`}
                          >
                            {isSelected && (
                              <span className="w-2 h-2 rounded-full bg-sky-600" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-semibold text-slate-800 leading-tight">
                                {opt.label}
                              </span>
                              {opt.isPopular && cruiseOptions.length > 1 && (
                                <span className="bg-sky-600 text-white text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm leading-none">
                                  Popular
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-slate-500 block mt-0.5">
                              {opt.timingLabel || `${opt.checkInTime} – ${opt.checkOutTime}`}
                              {opt.acType ? ` · ${opt.acType}` : ''}
                            </span>
                          </div>
                        </div>

                        <span className="text-sm sm:text-base font-bold text-slate-800 shrink-0">
                          {opt.price
                            ? `₹${opt.price.toLocaleString('en-IN')}`
                            : 'On Request'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2-Column Row for Date, Guests, and Full-Time AC */}
              <div className="grid grid-cols-2 gap-3">

                {/* 2. FULL-TIME AC ("FULL AC" Toggle Button) */}
                <div className="col-span-2">
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 mb-1.5 block">
                    Air Conditioning
                  </span>
                  {cardAcNotIncluded ? (
                    <div className="w-full h-11 rounded-xl border border-slate-200 px-3 flex items-center justify-between bg-slate-50 text-xs sm:text-sm font-semibold text-slate-600">
                      <span>No AC (Non-AC Cruise)</span>
                      <Snowflake size={15} className="shrink-0 text-slate-400" />
                    </div>
                  ) : cardAcAlreadyIncluded ? (
                    <div className="w-full h-11 rounded-xl border border-sky-200 px-3 flex items-center justify-between bg-sky-50 text-xs sm:text-sm font-semibold text-sky-700">
                      <span>FULL AC</span>
                      <Check size={15} className="shrink-0" />
                    </div>
                  ) : (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={cardFullTimeAc}
                      onClick={() => setCardFullTimeAc((prev) => !prev)}
                      className={`w-full h-11 rounded-xl border px-3 flex items-center justify-between transition-colors cursor-pointer ${
                        cardFullTimeAc
                          ? 'bg-sky-50/80 border-sky-600'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`text-xs sm:text-sm font-semibold ${
                          cardFullTimeAc ? 'text-sky-700' : 'text-slate-800'
                        }`}
                      >
                        FULL AC
                      </span>
                      <span
                        className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                          cardFullTimeAc ? 'bg-sky-600' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                            cardFullTimeAc ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                  )}
                </div>

                {/* 3. CHECK-IN DATE (One-click direct native calendar selector) */}
                <div>
                  <label
                    htmlFor="widget-checkin-date"
                    className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 mb-1.5 block"
                  >
                    {activeCruise.cruiseType === 'dayCruise'
                      ? 'Cruise Date'
                      : 'Check-in Date'}
                  </label>
                  <div className="relative w-full h-11 rounded-xl border border-slate-200 hover:border-sky-600 focus-within:border-sky-600 px-3 flex items-center justify-between gap-2 bg-white transition-colors">
                    <span className="text-xs sm:text-sm font-medium text-slate-800 truncate pointer-events-none">
                      {cardCheckInDate
                        ? `${formatDisplayDate(cardCheckInDate).replace(/\s\d{4}$/, '')} · ${activeCruise.checkInTime}`
                        : `Select date · ${activeCruise.checkInTime}`}
                    </span>
                    <Calendar size={15} className="text-slate-500 shrink-0 pointer-events-none" />
                    <input
                      id="widget-checkin-date"
                      type="date"
                      min={todayStr}
                      value={cardCheckInDate}
                      onChange={(e) => setCardCheckInDate(e.target.value)}
                      onClick={(e) => {
                        try {
                          (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
                        } catch {
                          // Fallback for browsers where showPicker is unsupported
                        }
                      }}
                      aria-label={
                        activeCruise.cruiseType === 'dayCruise'
                          ? 'Select Cruise Date'
                          : 'Select Check-in Date'
                      }
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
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
                    <span className="text-sm font-semibold text-slate-800">
                      {cardGuests}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCardGuests((prev) =>
                          Math.min(effectiveMaxGuests, prev + 1)
                        )
                      }
                      disabled={cardGuests >= effectiveMaxGuests}
                      aria-label="Increase guests"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 font-semibold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Helper Micro Row */}
              <div className="flex items-start justify-between gap-2 text-[11px] text-slate-500 mt-3.5 pb-3.5 border-b border-slate-200">
                {boat.bookingRestrictions?.bookingNotice ? (
                  <span className="leading-snug">
                    • {boat.bookingRestrictions.bookingNotice}
                  </span>
                ) : (
                  <span className="leading-snug text-slate-600 font-medium">
                    {activeCruise.label}
                  </span>
                )}
                <span className="text-right shrink-0 font-medium text-slate-600 leading-snug">
                  {boat.baseGuests || effectiveMinGuests} incl. · max {effectiveMaxGuests}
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
                        <div className="text-2xl sm:text-3xl font-bold text-slate-800 leading-tight mt-0.5">
                          {cardEstimate.priceDisplay}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/80 px-2.5 py-1 rounded-full shrink-0">
                        {activeCruise.cruiseType === 'dayCruise'
                          ? activeCruise.duration
                          : `${cardNights} night${cardNights > 1 ? 's' : ''}`}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {cardEstimate.breakdown.map((b) => `${b.label}: ${b.amountText}`).join(' · ')}
                    </p>
                  </>
                ) : (
                  <p className="text-base sm:text-lg font-bold text-slate-800">
                    Price on Request
                  </p>
                )}
              </div>

              {/* Bottom Action Buttons (Call + Direct Working WhatsApp Booking Button) */}
              <div className="flex items-center gap-2.5">
                <a
                  href={`tel:${dialPhone}`}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full border border-slate-300 hover:border-slate-400 bg-white text-slate-800 font-semibold text-sm transition-colors shrink-0"
                >
                  <Phone size={15} className="text-slate-700" />
                  <span>Call</span>
                </a>

                <a
                  href={cardWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold text-sm transition-all shadow-sm cursor-pointer"
                >
                  <WhatsAppIcon size={17} className="text-white fill-white shrink-0" />
                  <span>Book on WhatsApp</span>
                </a>
              </div>

              {/* Optional Detailed Form Link */}
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => openBookingForCruise(activeCruise.cruiseType, 2)}
                  className="text-[11px] font-semibold text-sky-600 hover:underline cursor-pointer"
                >
                  Custom dates & guest details →
                </button>
              </div>
            </div>
          </div>

          {/* Video Gallery (only rendered when videos exist in Sanity) */}
          {videos.length > 0 && (
            <div className="mt-6 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <Play size={18} className="text-sky-600" />
                <h2 className="font-playfair text-xl font-semibold text-slate-800 leading-[1.2]">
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
                        <p className="px-4 py-2.5 text-xs font-medium text-white bg-slate-900">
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
            {/* Left Editorial Overview & Vessel Highlights */}
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-800 leading-[1.2]">
                About This Houseboat
              </h2>

              {(boat.longDesc || boat.desc) && (
                <p className="text-slate-600 leading-[1.75] text-[15px] sm:text-base">
                  {boat.longDesc || boat.desc}
                </p>
              )}

              {/* Highlights */}
              {boat.highlights && boat.highlights.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {boat.highlights.map((h, i) => (
                      <div
                        key={`${h}-${i}`}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 py-1.5 font-medium"
                      >
                        <span className="w-6 h-6 rounded-lg bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Sparkles size={13} />
                        </span>
                        <span className="leading-snug pt-0.5">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suitable Guest Types & Special Facilities */}
              {((boat.vesselDetails?.suitableFor &&
                boat.vesselDetails.suitableFor.length > 0) ||
                (boat.vesselDetails?.specialFacilities &&
                  boat.vesselDetails.specialFacilities.length > 0)) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  {boat.vesselDetails?.suitableFor &&
                    boat.vesselDetails.suitableFor.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                          Ideal For
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {boat.vesselDetails.suitableFor.map((item) => (
                            <span
                              key={item}
                              className="bg-sky-50 text-sky-700 border border-sky-200/70 px-2.5 py-1 rounded-full text-xs font-medium"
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
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                          Special Facilities
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {boat.vesselDetails.specialFacilities.map((fac) => (
                            <span
                              key={fac}
                              className="bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full text-xs font-medium"
                            >
                              {fac}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </div>

            {/* Right At-a-Glance Vessel Specifications Card */}
            <div className="lg:col-span-5 bg-gradient-to-br from-slate-50 via-sky-50/40 to-white rounded-2xl p-5 sm:p-6 border border-sky-100/90">
              <div className="divide-y divide-slate-200/70">
                <div className="py-3 first:pt-1 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-slate-600 text-xs sm:text-sm">
                    <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 text-sky-600 flex items-center justify-center shrink-0">
                      <BedDouble size={16} />
                    </span>
                    <span>Bedrooms</span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-sm text-slate-800 block">
                      {boat.bedrooms} Bedroom{boat.bedrooms > 1 ? 's' : ''}
                    </span>
                    {boat.bedroomType && (
                      <span className="text-[11px] text-slate-500 block">
                        {boat.bedroomType}
                      </span>
                    )}
                  </div>
                </div>

                <div className="py-3 last:pb-1 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-slate-600 text-xs sm:text-sm">
                    <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 text-sky-600 flex items-center justify-center shrink-0">
                      <Users size={16} />
                    </span>
                    <span>Guest Capacity</span>
                  </div>
                  <span className="font-semibold text-sm text-slate-800">
                    {boat.minGuests && effectiveMaxGuests
                      ? `${boat.minGuests}–${effectiveMaxGuests} Guests`
                      : effectiveMaxGuests
                        ? `Up to ${effectiveMaxGuests} Guests`
                        : boat.capacity}
                  </span>
                </div>

                {typeof boat.bathrooms === 'number' && boat.bathrooms > 0 && (
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-slate-600 text-xs sm:text-sm">
                      <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 text-sky-600 flex items-center justify-center shrink-0">
                        <Bath size={16} />
                      </span>
                      <span>Bathrooms</span>
                    </div>
                    <span className="font-semibold text-sm text-slate-800">
                      {boat.bathrooms} Attached
                    </span>
                  </div>
                )}

                {(activeCruise.acType || boat.acDetails?.timingText) && (
                  <div className="py-3 last:pb-1 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-slate-600 text-xs sm:text-sm shrink-0">
                      <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 text-sky-600 flex items-center justify-center shrink-0">
                        <Snowflake size={16} />
                      </span>
                      <span>Air Conditioning</span>
                    </div>
                    <span className="font-semibold text-xs sm:text-sm text-slate-800 text-right leading-snug">
                      {activeCruise.acType || boat.acDetails?.timingText}
                    </span>
                  </div>
                )}
              </div>

              {(boat.vesselDetails?.livingArea ||
                boat.vesselDetails?.diningArea ||
                boat.vesselDetails?.upperDeck) && (
                <div className="mt-4 pt-4 border-t border-slate-200/80 space-y-2.5">
                  {boat.vesselDetails.livingArea && (
                    <div className="text-xs sm:text-sm text-slate-700">
                      <span className="font-semibold text-slate-800">Living Area: </span>
                      <span>{boat.vesselDetails.livingArea}</span>
                    </div>
                  )}
                  {boat.vesselDetails.diningArea && (
                    <div className="text-xs sm:text-sm text-slate-700">
                      <span className="font-semibold text-slate-800">Dining Space: </span>
                      <span>{boat.vesselDetails.diningArea}</span>
                    </div>
                  )}
                  {boat.vesselDetails.upperDeck && (
                    <div className="text-xs sm:text-sm text-slate-700">
                      <span className="font-semibold text-slate-800">Upper Deck: </span>
                      <span>{boat.vesselDetails.upperDeck}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION D: CRUISE ROUTE & SCHEDULE TIMELINE (only rendered when route/boarding fields exist in Sanity) */}
        {(routeStops.length > 0 ||
          boat.routeSummary ||
          boat.boardingLocation ||
          boat.returnLocation) && (
          <section
            id="cruise-route"
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-10"
          >
            <div className="mb-5">
              <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-800 leading-[1.2]">
                Cruise Route & Schedule
              </h2>
              {boat.routeSummary && (
                <p className="text-slate-600 text-xs sm:text-sm mt-1.5 max-w-3xl leading-relaxed">
                  {boat.routeSummary}
                </p>
              )}
            </div>

            {(boat.boardingLocation || boat.returnLocation) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 p-4 rounded-2xl bg-gradient-to-r from-sky-50/75 via-slate-50 to-sky-50/75 border border-sky-100/90">
                {boat.boardingLocation && (
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-xl bg-white border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin size={15} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-700 block">
                        Boarding · {activeCruise.checkInTime}
                      </span>
                      <p className="text-xs sm:text-sm font-medium text-slate-800 leading-snug mt-0.5">
                        {boat.boardingLocation}
                      </p>
                    </div>
                  </div>
                )}

                {boat.returnLocation && (
                  <div className="flex items-start gap-3 sm:border-l sm:border-sky-200/70 sm:pl-4">
                    <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Clock size={15} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                        Return · {activeCruise.checkOutTime}
                      </span>
                      <p className="text-xs sm:text-sm font-medium text-slate-800 leading-snug mt-0.5">
                        {boat.returnLocation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {routeStops.length > 0 && (
              <div className="relative pl-8 sm:pl-10 space-y-4 before:content-[''] before:absolute before:left-3.5 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-sky-500 before:via-sky-200 before:to-slate-200">
                {routeStops.map((stop, idx) => {
                  const Icon = STOP_ICONS[stop.stopType || 'cruise'] || Compass;
                  return (
                    <div key={stop._key || idx} className="relative group">
                      <span className="absolute -left-8 sm:-left-10 top-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-sky-600 to-blue-600 text-white flex items-center justify-center shadow-xs ring-4 ring-white">
                        <Icon size={13} />
                      </span>
                      <div className="bg-white hover:bg-sky-50/25 rounded-2xl p-4 sm:p-5 border border-slate-200/80 hover:border-sky-200 transition-colors">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <h3 className="font-semibold text-sm sm:text-base text-slate-800">
                            {stop.title}
                          </h3>
                          <span className="text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200/70 px-2.5 py-0.5 rounded-full shrink-0">
                            {stop.time}
                          </span>
                        </div>
                        {stop.location && (
                          <p className="text-xs text-slate-500 font-medium mb-1">
                            {stop.location}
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
            )}
          </section>
        )}

        {/* SECTION E: ONBOARD FOOD MENU (only rendered when menu items exist in Sanity) */}
        {(foodCourses.length > 0 || boat.foodNotes) && (
          <section
            id="food-menu"
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-10"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-800 leading-[1.2]">
                Onboard Kerala Food Menu
              </h2>

              {/* Veg / Non-Veg Switcher (shown when structured veg/nonVeg arrays exist) */}
              {foodCourses.some(
                (c) => c.vegItems.length > 0 || c.nonVegItems.length > 0
              ) && (
                <div className="inline-flex bg-slate-100 p-1 rounded-full border border-slate-200 self-start md:self-auto shrink-0">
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
                          ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-sky-600'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Included Meals Strip (only shown when explicitly added on Sanity cruise package) */}
            {boat.cruisePackages &&
              boat.cruisePackages.length > 0 &&
              activeCruise.includedMeals.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pb-5 mb-5 border-b border-slate-100">
                  {activeCruise.includedMeals.map((meal) => (
                    <span
                      key={meal}
                      className="inline-flex items-center gap-1 text-[11px] font-medium bg-sky-50/80 text-sky-800 border border-sky-100 px-2.5 py-0.5 rounded-full"
                    >
                      <Check size={11} className="text-sky-600 shrink-0" />
                      <span>{meal}</span>
                    </span>
                  ))}
                </div>
              )}

            {foodCourses.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {foodCourses.map((course, idx) => {
                  const spanFull = foodCourses.length % 2 === 1 && idx === 0;
                  return (
                    <div
                      key={course.key}
                      className={`rounded-2xl border border-slate-200/80 hover:border-sky-200 bg-gradient-to-br from-white to-slate-50/70 p-4 sm:p-5 transition-colors flex flex-col sm:flex-row gap-4 ${
                        spanFull ? 'md:col-span-2' : ''
                      }`}
                    >
                      {course.image && (
                        <div className="relative h-36 sm:h-24 sm:w-28 rounded-xl overflow-hidden shrink-0 border border-slate-200/70">
                          <Image
                            src={course.image}
                            alt={course.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 120px"
                          />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[11px] font-bold text-sky-700 bg-sky-50 border border-sky-100 w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
                              {String(course.orderNumber ?? idx + 1).padStart(2, '0')}
                            </span>
                            <h3 className="font-semibold text-base text-slate-800 truncate">
                              {course.title}
                            </h3>
                          </div>
                          {course.timing && (
                            <span className="text-[11px] font-medium text-sky-700 bg-sky-50 border border-sky-100 px-2.5 py-0.5 rounded-full shrink-0">
                              {course.timing}
                            </span>
                          )}
                        </div>

                        {course.description && (
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {course.description}
                          </p>
                        )}

                        {((foodFilter === 'all' || foodFilter === 'veg') &&
                          course.vegItems.length > 0) ||
                        ((foodFilter === 'all' || foodFilter === 'nonVeg') &&
                          course.nonVegItems.length > 0) ? (
                          <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {(foodFilter === 'all' || foodFilter === 'veg') &&
                              course.vegItems.length > 0 && (
                                <div>
                                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-700 mb-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-sky-600" />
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
                                <div>
                                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 mb-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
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
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {boat.foodNotes && (
              <p className="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                {boat.foodNotes}
              </p>
            )}
          </section>
        )}

        {/* SECTION G: FACILITIES & IMPORTANT INFORMATION (only rendered when items or policies exist in Sanity) */}
        {((boat.facilitiesDetailed && boat.facilitiesDetailed.length > 0) ||
          activeCruise.facilities.length > 0 ||
          boat.inclusions.length > 0 ||
          (boat.amenities && boat.amenities.length > 0) ||
          policyEntries.length > 0) && (
          <section
            id="facilities-policies"
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-10 space-y-6"
          >
            {((boat.facilitiesDetailed && boat.facilitiesDetailed.length > 0) ||
              activeCruise.facilities.length > 0 ||
              boat.inclusions.length > 0 ||
              (boat.amenities && boat.amenities.length > 0)) && (
              <div>
                <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-800 leading-[1.2] mb-5">
                  Facilities & Important Information
                </h2>

                {boat.facilitiesDetailed && boat.facilitiesDetailed.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
                    {boat.facilitiesDetailed.map((fac, idx) => {
                      const Icon = FACILITY_ICONS[fac.icon || 'check'] || CheckCircle2;
                      return (
                        <div
                          key={fac._key || `${fac.title}-${idx}`}
                          className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 bg-white hover:bg-sky-50/35 px-4 py-3.5 rounded-2xl border border-slate-200/80 hover:border-sky-200 transition-colors"
                        >
                          <span className="w-7 h-7 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon size={15} />
                          </span>
                          <div className="min-w-0">
                            <span className="font-medium text-slate-800 leading-snug block">
                              {fac.title}
                            </span>
                            {fac.description && (
                              <span className="text-xs text-slate-500 leading-relaxed block mt-0.5">
                                {fac.description}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {(() => {
                  const detailedTitles = new Set(
                    (boat.facilitiesDetailed || []).map((f) => f.title.trim().toLowerCase())
                  );
                  const mergedStrings = Array.from(
                    new Set([
                      ...(activeCruise.facilities || []),
                      ...(boat.inclusions || []),
                      ...(boat.amenities || []),
                    ])
                  ).filter((item) => !detailedTitles.has(item.trim().toLowerCase()));

                  if (mergedStrings.length === 0) return null;
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {mergedStrings.map((item, idx) => (
                        <div
                          key={`${item}-${idx}`}
                          className="flex items-center gap-3 text-xs sm:text-sm text-slate-700 font-medium bg-white hover:bg-sky-50/35 px-4 py-3.5 rounded-2xl border border-slate-200/80 hover:border-sky-200 transition-colors"
                        >
                          <span className="w-7 h-7 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                            <CheckCircle2 size={15} />
                          </span>
                          <span className="leading-snug">{item}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Verified Sanity Policies (strictly shown only if configured in Sanity) */}
            {policyEntries.length > 0 && (
              <div
                className={
                  (boat.facilitiesDetailed && boat.facilitiesDetailed.length > 0) ||
                  activeCruise.facilities.length > 0 ||
                  boat.inclusions.length > 0 ||
                  (boat.amenities && boat.amenities.length > 0)
                    ? 'pt-6 border-t border-slate-100'
                    : ''
                }
              >
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck size={18} className="text-sky-600" />
                  <h3 className="text-base sm:text-lg font-semibold text-slate-800">
                    Policies & Cruise Guidelines
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {policyEntries.map((policy) => (
                    <div
                      key={policy.label}
                      className="bg-slate-50/75 rounded-2xl p-4 sm:p-5 border border-slate-200/80 border-l-4 border-l-sky-500"
                    >
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                        {policy.label}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {policy.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* SECTION H: EXPLORE SIMILAR HOUSEBOATS */}
        {!embedded && similarBoats.length > 0 && (
          <section id="similar-houseboats" className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-800 leading-[1.2]">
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
                    <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-slate-100 via-sky-50 to-slate-100 flex items-center justify-center">
                      {other.image ? (
                        <Image
                          src={other.image}
                          alt={other.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, 25vw"
                        />
                      ) : (
                        <Ship size={28} className="text-sky-600/40" />
                      )}
                      <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
                        {other.category === 'sharing'
                          ? 'Sharing Houseboat'
                          : 'Private Houseboat'}
                      </span>
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-base text-slate-800 group-hover:text-sky-600 transition-colors line-clamp-1">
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
                    <div className="text-sm font-bold text-slate-800">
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
              <h2 className="font-playfair text-2xl sm:text-3xl font-semibold text-slate-800 leading-[1.2]">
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
                      <span className="font-semibold text-sm sm:text-base text-slate-800">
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
        {lightboxOpen && activeImage && (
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
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-50 text-slate-800 pt-20 sm:pt-24 flex flex-col justify-between w-full max-w-full overflow-x-hidden">
      <Navbar whatsappNumber={whatsappNumber} supportPhone={supportPhone} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 flex-1 w-full min-w-0 pb-14">
        {content}
      </main>

      {overlays}

      <Footer settings={footerSettings} />
    </div>
  );
}
