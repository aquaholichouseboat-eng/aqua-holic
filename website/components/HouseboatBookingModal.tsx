'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Clock,
  Users,
  UtensilsCrossed,
  Snowflake,
  Sparkles,
  User,
  Phone,
  Mail,
  AlertCircle,
  Copy,
  CheckCircle2,
  Ship,
  Info,
} from 'lucide-react';
import type { CruiseTypeKey, Houseboat } from '@/data/houseboats';
import {
  addDaysToIsoDate,
  calculateBookingEstimate,
  calculateNights,
  formatDisplayDate,
  parseMaxGuests,
  ResolvedActivityOption,
  ResolvedCruiseOption,
} from '@/lib/houseboat-booking';
import {
  buildHouseboatWhatsAppMessage,
  buildWhatsAppUrl,
  resolveWhatsAppNumber,
} from '@/lib/whatsapp';
import WhatsAppIcon from './WhatsAppIcon';

export interface HouseboatBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  boat: Houseboat;
  cruiseOptions: ResolvedCruiseOption[];
  selectedCruiseType: CruiseTypeKey;
  onSelectCruiseType: (cruiseType: CruiseTypeKey) => void;
  optionalActivities: ResolvedActivityOption[];
  selectedActivityIds: string[];
  onToggleActivity: (id: string) => void;
  initialFoodPreference?: 'Vegetarian' | 'Non-Vegetarian' | 'Mixed (Veg & Non-Veg)';
  whatsappNumber?: string | null;
  syncedCheckInDate?: string;
  syncedCheckOutDate?: string;
  syncedGuestsCount?: number;
  syncedFullTimeAc?: boolean;
  initialStep?: number;
  onSyncCheckInDate?: (date: string) => void;
  onSyncCheckOutDate?: (date: string) => void;
  onSyncFullTimeAc?: (val: boolean) => void;
}

const STEPS = [
  { id: 1, shortLabel: 'Cruise', title: 'Step 1 & 2 · Houseboat & Cruise Type' },
  { id: 2, shortLabel: 'Dates', title: 'Step 3 · Select Cruise Dates' },
  { id: 3, shortLabel: 'Guests', title: 'Step 4 · Guest Details' },
  { id: 4, shortLabel: 'Preferences', title: 'Step 5 · Preferences & Add-ons' },
  { id: 5, shortLabel: 'Contact', title: 'Step 6 · Contact Details' },
  { id: 6, shortLabel: 'Summary', title: 'Step 7 · Review & Send Enquiry' },
];

const SPECIAL_OCCASIONS = [
  'None',
  'Honeymoon Floral Decor',
  'Anniversary Celebration',
  'Birthday Decoration / Cake',
  'Candlelight Dinner Request',
];

const CHILD_AGE_OPTIONS = [
  'Under 2 yrs',
  '2–4 yrs',
  '5–8 yrs',
  '9–12 yrs',
  '13–17 yrs',
];

export default function HouseboatBookingModal({
  isOpen,
  onClose,
  boat,
  cruiseOptions,
  selectedCruiseType,
  onSelectCruiseType,
  optionalActivities,
  selectedActivityIds,
  onToggleActivity,
  initialFoodPreference = 'Non-Vegetarian',
  whatsappNumber,
  syncedCheckInDate,
  syncedCheckOutDate,
  syncedGuestsCount,
  syncedFullTimeAc,
  initialStep = 1,
  onSyncCheckInDate,
  onSyncCheckOutDate,
  onSyncFullTimeAc,
}: HouseboatBookingModalProps) {
  const [step, setStep] = useState<number>(initialStep);
  const [todayStr, setTodayStr] = useState<string>('');
  const [checkInDate, setCheckInDate] = useState<string>(syncedCheckInDate || '');
  const [checkOutDate, setCheckOutDate] = useState<string>(syncedCheckOutDate || '');
  const [adults, setAdults] = useState<number>(syncedGuestsCount || 2);
  const [children, setChildren] = useState<number>(0);
  const [childrenAges, setChildrenAges] = useState<string[]>([]);
  const [foodPreference, setFoodPreference] = useState<string>(initialFoodPreference);
  const [fullTimeAc, setFullTimeAc] = useState<boolean>(Boolean(syncedFullTimeAc));
  const [specialOccasion, setSpecialOccasion] = useState<string>('None');
  const [additionalNotes, setAdditionalNotes] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [dispatchedUrl, setDispatchedUrl] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState<boolean>(false);

  const guestLimits = useMemo(() => parseMaxGuests(boat), [boat]);

  const activeCruise = useMemo(
    () =>
      cruiseOptions.find((c) => c.cruiseType === selectedCruiseType) ||
      cruiseOptions[0],
    [cruiseOptions, selectedCruiseType]
  );

  // Sync parent card selections whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setStep(initialStep);
    if (syncedCheckInDate) setCheckInDate(syncedCheckInDate);
    if (syncedCheckOutDate) setCheckOutDate(syncedCheckOutDate);
    if (typeof syncedFullTimeAc === 'boolean') setFullTimeAc(syncedFullTimeAc);
    if (typeof syncedGuestsCount === 'number' && syncedGuestsCount >= 1) {
      const safeAdults = Math.max(1, syncedGuestsCount - children);
      setAdults(safeAdults);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialStep, syncedCheckInDate, syncedCheckOutDate, syncedGuestsCount, syncedFullTimeAc]);

  // Sync food preference when opened from Food section toggle
  useEffect(() => {
    setFoodPreference(initialFoodPreference);
  }, [initialFoodPreference]);

  // Compute safe client-side today & default check-in/out dates without SSR mismatch
  useEffect(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const today = `${yyyy}-${mm}-${dd}`;
    setTodayStr(today);

    setCheckInDate((prev) => prev || addDaysToIsoDate(today, 1));
  }, []);

  // Keep checkOutDate valid whenever checkInDate or cruiseType changes
  useEffect(() => {
    if (!checkInDate) return;
    if (activeCruise?.cruiseType === 'dayCruise') {
      setCheckOutDate(checkInDate);
      return;
    }
    const minCheckout = addDaysToIsoDate(checkInDate, 1);
    setCheckOutDate((prev) => {
      if (!prev || prev <= checkInDate || !activeCruise?.supportsMultiNight) {
        return minCheckout;
      }
      return prev;
    });
  }, [checkInDate, activeCruise]);

  // Clamp initial adults within vessel maxGuests
  useEffect(() => {
    if (guestLimits.max > 0 && adults + children > guestLimits.max) {
      const clampedAdults = Math.min(2, guestLimits.max);
      setAdults(clampedAdults);
      setChildren(0);
      setChildrenAges([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guestLimits.max]);

  // Lock body scroll & handle Escape key when open
  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setDispatchedUrl(null);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  // Reset AC toggle if selected cruise doesn't support full-time AC upgrade
  useEffect(() => {
    const acSupported = Boolean(
      activeCruise?.supportsFullTimeAc || boat.acDetails?.fullTimeAcAvailable
    );
    if (!acSupported) {
      setFullTimeAc(false);
    }
  }, [activeCruise, boat.acDetails?.fullTimeAcAvailable]);

  const totalGuests = adults + children;
  const nights =
    activeCruise?.cruiseType === 'dayCruise'
      ? 0
      : calculateNights(checkInDate, checkOutDate);

  const selectedActivities = useMemo(
    () => optionalActivities.filter((a) => selectedActivityIds.includes(a.id)),
    [optionalActivities, selectedActivityIds]
  );

  const estimate = useMemo(
    () =>
      calculateBookingEstimate({
        cruise: activeCruise,
        nights: Math.max(1, nights),
        totalGuests,
        baseGuests: boat.baseGuests,
        fullTimeAcRequested: fullTimeAc,
        fullTimeAcCharge: boat.acDetails?.fullTimeAcCharge,
        selectedActivities,
      }),
    [activeCruise, nights, totalGuests, boat.baseGuests, fullTimeAc, boat.acDetails?.fullTimeAcCharge, selectedActivities]
  );

  const acSupported = Boolean(
    activeCruise?.supportsFullTimeAc || boat.acDetails?.fullTimeAcAvailable
  );

  const acPreferenceLabel = fullTimeAc
    ? 'Full-Time AC Requested'
    : activeCruise?.acTimingNote ||
      boat.acDetails?.timingText ||
      'Standard Vessel AC Schedule';

  const blackoutDates = boat.bookingRestrictions?.blackoutDates || [];

  const handleChildrenChange = (nextChildren: number) => {
    const safeNext = Math.max(0, nextChildren);
    if (adults + safeNext > guestLimits.max) {
      setErrorMessage(
        `Maximum capacity for ${boat.title} is ${guestLimits.max} guests.`
      );
      return;
    }
    setErrorMessage('');
    setChildren(safeNext);
    setChildrenAges((prev) => {
      const updated = [...prev];
      while (updated.length < safeNext) updated.push('5–8 yrs');
      return updated.slice(0, safeNext);
    });
  };

  const handleAdultsChange = (nextAdults: number) => {
    const safeNext = Math.max(1, nextAdults);
    if (safeNext + children > guestLimits.max) {
      setErrorMessage(
        `Maximum capacity for ${boat.title} is ${guestLimits.max} guests.`
      );
      return;
    }
    setErrorMessage('');
    setAdults(safeNext);
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1 && !activeCruise) {
      return 'Please select an available cruise type.';
    }
    if (targetStep === 2) {
      if (!checkInDate) {
        return 'Please select a valid cruise check-in date.';
      }
      if (todayStr && checkInDate < todayStr) {
        return 'Past dates cannot be selected. Please choose today or a future date.';
      }
      if (blackoutDates.includes(checkInDate)) {
        return `${formatDisplayDate(checkInDate)} is marked unavailable for this houseboat. Please pick another date.`;
      }
      if (activeCruise.cruiseType !== 'dayCruise') {
        if (!checkOutDate || checkOutDate <= checkInDate) {
          return 'Check-out date must be at least one day after check-in date.';
        }
      }
    }
    if (targetStep === 3) {
      if (adults < 1) {
        return 'At least 1 adult is required for booking.';
      }
      if (totalGuests > guestLimits.max) {
        return `Total guests (${totalGuests}) exceeds maximum capacity of ${guestLimits.max} guests for this houseboat.`;
      }
    }
    if (targetStep === 5) {
      if (!customerName.trim() || customerName.trim().length < 2) {
        return 'Please enter your full name.';
      }
      const digitsOnly = customerPhone.replace(/\D/g, '');
      if (digitsOnly.length < 10) {
        return 'Please enter a valid 10-digit WhatsApp or mobile number.';
      }
      if (
        customerEmail.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
      ) {
        return 'Please enter a valid email address or leave it blank.';
      }
    }
    return null;
  };

  const goToStep = (nextStep: number) => {
    if (nextStep > step) {
      for (let s = step; s < nextStep; s++) {
        const err = validateStep(s);
        if (err) {
          setErrorMessage(err);
          setStep(s);
          return;
        }
      }
    }
    setErrorMessage('');
    setStep(nextStep);
  };

  const buildPayloadAndUrl = () => {
    const houseboatUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/houseboats/${boat.slug}`
        : `/houseboats/${boat.slug}`;

    const message = buildHouseboatWhatsAppMessage({
      houseboatName: boat.title,
      categoryLabel:
        boat.category === 'sharing' ? 'Sharing Houseboat' : 'Private Houseboat',
      bedrooms: boat.bedrooms,
      houseboatUrl,
      cruiseTypeLabel: activeCruise.label,
      cruiseTypeKey: activeCruise.cruiseType,
      checkInDate: formatDisplayDate(checkInDate),
      checkOutDate:
        activeCruise.cruiseType === 'dayCruise'
          ? undefined
          : formatDisplayDate(checkOutDate),
      boardingTime: activeCruise.checkInTime,
      returnTime: activeCruise.checkOutTime,
      nights: activeCruise.cruiseType === 'dayCruise' ? undefined : nights,
      adults,
      children,
      childrenAges: children > 0 ? childrenAges : undefined,
      totalGuests,
      foodPreference,
      acPreference: acPreferenceLabel,
      selectedActivities: selectedActivities.map((a) =>
        a.price ? `${a.title} (₹${a.price.toLocaleString('en-IN')}${a.unit ? ` ${a.unit}` : ''})` : a.title
      ),
      specialRequests: specialOccasion !== 'None' ? specialOccasion : undefined,
      additionalNotes: additionalNotes.trim() || undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || undefined,
      estimatedPriceText: estimate.hasEstimate
        ? `${estimate.priceDisplay} (${estimate.availabilityDisplay})`
        : `${estimate.priceDisplay} · ${estimate.availabilityDisplay}`,
    });

    const targetNumber = resolveWhatsAppNumber(whatsappNumber);
    return {
      message,
      url: buildWhatsAppUrl(targetNumber, message),
    };
  };

  const handleSendWhatsApp = () => {
    for (const s of [1, 2, 3, 5]) {
      const err = validateStep(s);
      if (err) {
        setErrorMessage(err);
        setStep(s);
        return;
      }
    }
    setErrorMessage('');
    const { url } = buildPayloadAndUrl();
    setDispatchedUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyMessage = async () => {
    const { message } = buildPayloadAndUrl();
    try {
      await navigator.clipboard.writeText(message);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[100] flex items-end md:items-center justify-center md:p-4 bg-[#071426]/70 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="houseboat-booking-modal-title"
        >
          <motion.div
            initial={{ y: '100%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.5 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="w-full md:max-w-2xl bg-[#fbfaf7] text-slate-800 rounded-t-3xl md:rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col max-h-[92dvh] md:max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile drag handle indicator */}
            <div className="md:hidden flex justify-center pt-2.5 pb-1 bg-white">
              <span className="w-10 h-1 rounded-full bg-slate-300" />
            </div>

            {/* Header */}
            <div className="bg-white text-slate-900 border-b border-slate-200 px-5 sm:px-6 pt-3 pb-4 md:pt-5 relative shrink-0">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking form"
                className="absolute top-3.5 md:top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              <p className="text-[11px] uppercase tracking-widest text-[#0f8a4b] font-semibold">
                AQUA_HOLIC Direct Enquiry
              </p>
              <h2
                id="houseboat-booking-modal-title"
                className="font-playfair text-xl sm:text-2xl font-bold text-slate-900 mt-0.5 pr-10 leading-tight"
              >
                {boat.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-600">
                <span className="bg-emerald-50 text-[#0f8a4b] border border-emerald-200 px-2.5 py-0.5 rounded-full font-semibold">
                  {boat.category === 'sharing' ? 'Sharing Houseboat' : 'Private Houseboat'}
                </span>
                <span>·</span>
                <span>
                  {boat.bedrooms} Bedroom{boat.bedrooms > 1 ? 's' : ''}
                </span>
                <span>·</span>
                <span>{boat.capacity}</span>
              </div>

              {/* Progress Stepper */}
              <div className="grid grid-cols-6 gap-1.5 mt-4">
                {STEPS.map((s) => {
                  const isActive = step === s.id;
                  const isCompleted = step > s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToStep(s.id)}
                      className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-xs font-medium transition-all cursor-pointer truncate ${
                        isActive
                          ? 'bg-[#0f8a4b] text-white shadow-xs font-semibold'
                          : isCompleted
                            ? 'bg-emerald-50 text-[#0f8a4b] border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      <span className="hidden sm:inline">{s.id}. </span>
                      {s.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
                <h3 className="font-playfair text-lg sm:text-xl font-semibold text-slate-900">
                  {STEPS[step - 1].title}
                </h3>
                <span className="text-xs font-medium text-slate-500">
                  {step} of {STEPS.length}
                </span>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs sm:text-sm"
                >
                  <AlertCircle size={17} className="shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* STEP 1 & 2: HOUSEBOAT INFO + CRUISE TYPE */}
              {step === 1 && (
                <div className="space-y-5">
                  {/* Step 1 Summary Card */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 mb-2">
                      <Ship size={14} />
                      <span>Step 1 · Selected Vessel</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 block">Houseboat</span>
                        <span className="font-semibold text-slate-800">{boat.title}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Category</span>
                        <span className="font-semibold text-slate-800">
                          {boat.category === 'sharing' ? 'Sharing' : 'Private Charter'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Bedrooms</span>
                        <span className="font-semibold text-slate-800">
                          {boat.bedrooms} AC Room{boat.bedrooms > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">URL Slug</span>
                        <span className="font-medium text-slate-600 truncate block">
                          /houseboats/{boat.slug}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Step 2 Cruise Type Selection */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                      Step 2 · Choose Cruise Type
                    </p>
                    <div className="space-y-3">
                      {cruiseOptions.map((option) => {
                        const isSelected = activeCruise?.cruiseType === option.cruiseType;
                        return (
                          <button
                            key={option.cruiseType}
                            type="button"
                            onClick={() => {
                              onSelectCruiseType(option.cruiseType);
                              setErrorMessage('');
                            }}
                            className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-50/60 border-[#0f8a4b] ring-2 ring-[#0f8a4b]/15 shadow-xs'
                                : 'bg-white border-slate-200 hover:border-emerald-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-base text-slate-900">
                                    {option.title}
                                  </span>
                                  {option.availabilityStatus === 'onRequest' && (
                                    <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                                      Availability to be Confirmed
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                  {option.description}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="font-bold text-sm sm:text-base text-sky-700 block">
                                  {option.price
                                    ? `₹${option.price.toLocaleString('en-IN')}`
                                    : 'Price on Request'}
                                </span>
                                {option.price && (
                                  <span className="text-[11px] text-slate-500">
                                    {option.priceUnit}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-200/70 text-[11px] text-slate-600">
                              <div>
                                <span className="text-slate-400 block">
                                  {option.cruiseType === 'dayCruise' ? 'Boarding' : 'Check-in'}
                                </span>
                                <span className="font-semibold text-slate-800">
                                  {option.checkInTime}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-400 block">
                                  {option.cruiseType === 'dayCruise' ? 'Return' : 'Check-out'}
                                </span>
                                <span className="font-semibold text-slate-800">
                                  {option.checkOutTime}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-400 block">Duration</span>
                                <span className="font-semibold text-slate-800">
                                  {option.duration}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: DATE PICKER & SCHEDULE */}
              {step === 2 && activeCruise && (
                <div className="space-y-4">
                  {/* Dynamic Schedule Preview */}
                  <div className="bg-emerald-50/70 text-slate-900 border border-emerald-200/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Clock size={18} className="text-[#0f8a4b] shrink-0" />
                      <div className="text-xs">
                        <span className="text-[#0f8a4b] font-semibold block">
                          {activeCruise.label} Schedule
                        </span>
                        <span>
                          {activeCruise.cruiseType === 'dayCruise' ? 'Boarding' : 'Check-in'}:{' '}
                          <strong>{activeCruise.checkInTime}</strong> ·{' '}
                          {activeCruise.cruiseType === 'dayCruise' ? 'Return' : 'Check-out'}:{' '}
                          <strong>{activeCruise.checkOutTime}</strong>
                        </span>
                      </div>
                    </div>
                    <span className="text-xs bg-white border border-emerald-200 text-slate-700 px-3 py-1 rounded-full font-medium">
                      {activeCruise.duration}
                    </span>
                  </div>

                  {activeCruise.cruiseType === 'dayCruise' ? (
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                      <label
                        htmlFor="booking-day-date"
                        className="text-xs font-semibold uppercase tracking-wider text-slate-600 block"
                      >
                        Cruise Date *
                      </label>
                      <div className="relative">
                        <Calendar
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-600 pointer-events-none"
                        />
                        <input
                          id="booking-day-date"
                          type="date"
                          min={todayStr}
                          value={checkInDate}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            setCheckInDate(nextVal);
                            onSyncCheckInDate?.(nextVal);
                            setErrorMessage('');
                          }}
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-sky-600"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <span className="text-slate-400 block">Boarding Time</span>
                          <span className="font-semibold text-slate-800">
                            {activeCruise.checkInTime}
                          </span>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <span className="text-slate-400 block">Return Time</span>
                          <span className="font-semibold text-slate-800">
                            {activeCruise.checkOutTime}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="booking-checkin-date"
                            className="text-xs font-semibold uppercase tracking-wider text-slate-600 block mb-1.5"
                          >
                            Check-in Date *
                          </label>
                          <input
                            id="booking-checkin-date"
                            type="date"
                            min={todayStr}
                            value={checkInDate}
                            onChange={(e) => {
                              const nextIn = e.target.value;
                              setCheckInDate(nextIn);
                              onSyncCheckInDate?.(nextIn);
                              setErrorMessage('');
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-sky-600"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="booking-checkout-date"
                            className="text-xs font-semibold uppercase tracking-wider text-slate-600 block mb-1.5"
                          >
                            Check-out Date *
                          </label>
                          <input
                            id="booking-checkout-date"
                            type="date"
                            min={addDaysToIsoDate(checkInDate, 1)}
                            disabled={!activeCruise.supportsMultiNight}
                            value={checkOutDate}
                            onChange={(e) => {
                              const nextOut = e.target.value;
                              setCheckOutDate(nextOut);
                              onSyncCheckOutDate?.(nextOut);
                              setErrorMessage('');
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-sky-600 disabled:bg-slate-100 disabled:text-slate-500"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-50/70 border border-sky-200/80 px-4 py-3 rounded-xl text-xs">
                        <div>
                          <span className="text-slate-500">Stay Duration: </span>
                          <strong className="text-slate-900">
                            {nights} Night{nights > 1 ? 's' : ''}
                          </strong>
                        </div>
                        <span className="text-sky-700 font-medium">
                          {activeCruise.supportsMultiNight
                            ? 'Multi-night stays supported'
                            : 'Single-night schedule configured'}
                        </span>
                      </div>
                    </div>
                  )}

                  {boat.bookingRestrictions?.bookingNotice && (
                    <div className="flex items-start gap-2 text-xs text-slate-600 bg-amber-50 border border-amber-200/80 px-4 py-3 rounded-xl">
                      <Info size={15} className="text-amber-600 shrink-0 mt-0.5" />
                      <span>{boat.bookingRestrictions.bookingNotice}</span>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: GUEST DETAILS */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="bg-sky-50/80 border border-sky-200/80 rounded-2xl px-4 py-3 flex items-center justify-between text-xs sm:text-sm">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Users size={16} className="text-sky-600" />
                      <span>
                        Vessel Capacity: <strong>{boat.capacity}</strong>
                      </span>
                    </div>
                    <span className="font-semibold text-sky-700">
                      Max {guestLimits.max} guests
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Adults Counter */}
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-sm text-slate-900 block">
                          Adults
                        </span>
                        <span className="text-xs text-slate-500">Ages 13+ years</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleAdultsChange(adults - 1)}
                          disabled={adults <= 1}
                          aria-label="Decrease adults"
                          className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-bold text-slate-900">
                          {adults}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdultsChange(adults + 1)}
                          disabled={totalGuests >= guestLimits.max}
                          aria-label="Increase adults"
                          className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Children Counter */}
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-sm text-slate-900 block">
                          Children
                        </span>
                        <span className="text-xs text-slate-500">Ages 0–12 years</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleChildrenChange(children - 1)}
                          disabled={children <= 0}
                          aria-label="Decrease children"
                          className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-bold text-slate-900">
                          {children}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleChildrenChange(children + 1)}
                          disabled={totalGuests >= guestLimits.max}
                          aria-label="Increase children"
                          className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Child Age Pickers */}
                  {children > 0 && (
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Child Age Details
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {Array.from({ length: children }).map((_, idx) => (
                          <div key={idx}>
                            <label className="text-xs text-slate-600 block mb-1">
                              Child {idx + 1} Age
                            </label>
                            <select
                              value={childrenAges[idx] || '5–8 yrs'}
                              onChange={(e) => {
                                const updated = [...childrenAges];
                                updated[idx] = e.target.value;
                                setChildrenAges(updated);
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-sky-600"
                            >
                              {CHILD_AGE_OPTIONS.map((age) => (
                                <option key={age} value={age}>
                                  {age}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between text-sm">
                    <span className="text-slate-600">Total Guests Selected</span>
                    <span className="font-bold text-slate-900">
                      {totalGuests} Guest{totalGuests > 1 ? 's' : ''} ({adults} Adult
                      {adults > 1 ? 's' : ''}
                      {children > 0 ? `, ${children} Child${children > 1 ? 'ren' : ''}` : ''})
                    </span>
                  </div>
                </div>
              )}

              {/* STEP 5: ADDITIONAL PREFERENCES */}
              {step === 4 && (
                <div className="space-y-5">
                  {/* Food Preference */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <UtensilsCrossed size={14} className="text-sky-600" />
                      <span>Food Preference</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(['Non-Vegetarian', 'Vegetarian', 'Mixed (Veg & Non-Veg)'] as const).map(
                        (opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setFoodPreference(opt)}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              foodPreference === opt
                                ? 'bg-[#0f8a4b] text-white border-[#0f8a4b]'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
                            }`}
                          >
                            {opt}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* AC Selection (conditional on houseboat/cruise support) */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <Snowflake size={14} className="text-sky-600" />
                      <span>Air-Conditioning Option</span>
                    </div>
                    {acSupported ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setFullTimeAc(false);
                            onSyncFullTimeAc?.(false);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            !fullTimeAc
                              ? 'bg-sky-50 border-sky-600 text-slate-900'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          <span className="font-semibold text-xs block">
                            Standard AC Schedule
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {activeCruise?.acTimingNote ||
                              boat.acDetails?.timingText ||
                              'Included as per vessel package'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFullTimeAc(true);
                            onSyncFullTimeAc?.(true);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            fullTimeAc
                              ? 'bg-sky-50 border-sky-600 text-slate-900'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          <span className="font-semibold text-xs block">
                            Request Full-Time AC
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {boat.acDetails?.fullTimeAcCharge
                              ? `+₹${boat.acDetails.fullTimeAcCharge.toLocaleString('en-IN')} / night`
                              : 'Rate confirmed on WhatsApp'}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        {acPreferenceLabel}
                      </p>
                    )}
                  </div>

                  {/* Optional Activities */}
                  {optionalActivities.length > 0 && (
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                        <Sparkles size={14} className="text-sky-600" />
                        <span>Optional Water & Village Experiences</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {optionalActivities.map((act) => {
                          const checked = selectedActivityIds.includes(act.id);
                          return (
                            <button
                              key={act.id}
                              type="button"
                              onClick={() => onToggleActivity(act.id)}
                              className={`flex items-center justify-between gap-2 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                checked
                                  ? 'bg-sky-50 border-sky-600'
                                  : 'bg-slate-50 border-slate-200 hover:border-sky-300'
                              }`}
                            >
                              <div className="min-w-0">
                                <span className="font-semibold text-xs text-slate-900 block truncate">
                                  {act.title}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  {act.duration ? `${act.duration} · ` : ''}
                                  {act.price
                                    ? `₹${act.price.toLocaleString('en-IN')} ${act.unit || ''}`
                                    : 'Price on Request'}
                                </span>
                              </div>
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                                  checked
                                    ? 'bg-sky-600 border-sky-600 text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {checked && <Check size={13} />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Special Occasion & Notes */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                    <div>
                      <label
                        htmlFor="special-occasion-select"
                        className="text-xs font-semibold uppercase tracking-wider text-slate-600 block mb-1.5"
                      >
                        Honeymoon / Special Occasion Request
                      </label>
                      <select
                        id="special-occasion-select"
                        value={specialOccasion}
                        onChange={(e) => setSpecialOccasion(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-sky-600"
                      >
                        {SPECIAL_OCCASIONS.map((occ) => (
                          <option key={occ} value={occ}>
                            {occ}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="additional-notes-input"
                        className="text-xs font-semibold uppercase tracking-wider text-slate-600 block mb-1.5"
                      >
                        Additional Notes (Optional)
                      </label>
                      <textarea
                        id="additional-notes-input"
                        rows={2}
                        placeholder="Allergies, pickup preference, celebration details..."
                        value={additionalNotes}
                        onChange={(e) => setAdditionalNotes(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: CUSTOMER CONTACT DETAILS */}
              {step === 5 && (
                <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
                  <div>
                    <label
                      htmlFor="customer-name-input"
                      className="text-xs font-semibold uppercase tracking-wider text-slate-600 block mb-1.5"
                    >
                      Your Full Name *
                    </label>
                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="customer-name-input"
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          setErrorMessage('');
                        }}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone-input"
                      className="text-xs font-semibold uppercase tracking-wider text-slate-600 block mb-1.5"
                    >
                      WhatsApp / Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="customer-phone-input"
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(e.target.value);
                          setErrorMessage('');
                        }}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="customer-email-input"
                      className="text-xs font-semibold uppercase tracking-wider text-slate-600 block mb-1.5"
                    >
                      Email Address (Optional)
                    </label>
                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="customer-email-input"
                        type="email"
                        placeholder="you@example.com"
                        value={customerEmail}
                        onChange={(e) => {
                          setCustomerEmail(e.target.value);
                          setErrorMessage('');
                        }}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 7: BOOKING SUMMARY */}
              {step === 6 && activeCruise && (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-3 text-xs sm:text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <span className="text-slate-400 text-xs block">Houseboat</span>
                        <span className="font-semibold text-slate-900">
                          {boat.title} ({boat.category === 'sharing' ? 'Sharing' : 'Private'})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-xs block">Cruise Type</span>
                        <span className="font-semibold text-slate-900">{activeCruise.label}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-xs block">
                          {activeCruise.cruiseType === 'dayCruise' ? 'Cruise Date' : 'Check-in Date'}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {formatDisplayDate(checkInDate)} · {activeCruise.checkInTime}
                        </span>
                      </div>
                      {activeCruise.cruiseType !== 'dayCruise' ? (
                        <div>
                          <span className="text-slate-400 text-xs block">Check-out Date</span>
                          <span className="font-semibold text-slate-900">
                            {formatDisplayDate(checkOutDate)} · {activeCruise.checkOutTime} (
                            {nights} Night{nights > 1 ? 's' : ''})
                          </span>
                        </div>
                      ) : (
                        <div>
                          <span className="text-slate-400 text-xs block">Return Time</span>
                          <span className="font-semibold text-slate-900">
                            {activeCruise.checkOutTime}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <span className="text-slate-400 text-xs block">Guests</span>
                        <span className="font-semibold text-slate-900">
                          {totalGuests} Guest{totalGuests > 1 ? 's' : ''} ({adults} Adult
                          {adults > 1 ? 's' : ''}
                          {children > 0
                            ? `, ${children} Child${children > 1 ? 'ren' : ''} (${childrenAges.join(', ')})`
                            : ''}
                          )
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-xs block">Food & AC</span>
                        <span className="font-semibold text-slate-900">
                          {foodPreference} · {acPreferenceLabel}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-xs block">
                          Additional Activities
                        </span>
                        <span className="font-semibold text-slate-900">
                          {selectedActivities.length > 0
                            ? selectedActivities.map((a) => a.title).join(', ')
                            : 'None selected'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-xs block">Special Requests</span>
                        <span className="font-semibold text-slate-900">
                          {[specialOccasion !== 'None' ? specialOccasion : '', additionalNotes]
                            .filter(Boolean)
                            .join(' | ') || 'None'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 text-xs block">Contact Details</span>
                      <span className="font-semibold text-slate-900">
                        {customerName || 'Not entered'} · {customerPhone || 'Not entered'}
                        {customerEmail ? ` · ${customerEmail}` : ''}
                      </span>
                    </div>
                  </div>

                  {/* Transparent Price Estimate Box */}
                  <div className="bg-emerald-50/60 text-slate-900 rounded-2xl p-4 sm:p-5 border border-emerald-200/80 space-y-2.5">
                    {estimate.hasEstimate ? (
                      <>
                        {estimate.breakdown.map((row) => (
                          <div
                            key={row.label}
                            className="flex items-center justify-between text-xs text-slate-600"
                          >
                            <span>{row.label}</span>
                            <span className="font-semibold text-slate-900">{row.amountText}</span>
                          </div>
                        ))}
                        <div className="pt-2.5 border-t border-emerald-200/80 flex items-baseline justify-between gap-2">
                          <div>
                            <span className="text-xs uppercase tracking-wider text-[#0f8a4b] font-semibold block">
                              Estimated Total
                            </span>
                            <span className="text-[11px] text-slate-600">
                              {estimate.availabilityDisplay}
                            </span>
                          </div>
                          <span className="text-xl sm:text-2xl font-bold text-slate-900">
                            {estimate.priceDisplay}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="text-xs uppercase tracking-wider text-[#0f8a4b] font-semibold block">
                            Price Estimate
                          </span>
                          <span className="text-sm font-bold text-slate-900">Price on Request</span>
                        </div>
                        <span className="text-xs bg-amber-100 text-amber-800 border border-amber-200 px-3 py-1 rounded-full font-medium">
                          {estimate.availabilityDisplay}
                        </span>
                      </div>
                    )}
                    <p className="text-[11px] text-slate-600 pt-1">
                      Note: This is a booking enquiry only and is not yet confirmed. Our team will confirm live vessel availability and final tariff on WhatsApp.
                    </p>
                  </div>

                  {/* Post-dispatch helper banner */}
                  {dispatchedUrl && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900 space-y-2">
                      <div className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                        <span>WhatsApp enquiry opened with your pre-filled details.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <a
                          href={dispatchedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-emerald-700 underline hover:text-emerald-800"
                        >
                          Open WhatsApp again →
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyMessage}
                          className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                        >
                          <Copy size={13} />
                          <span>{copiedMessage ? 'Message Copied!' : 'Copy Enquiry Text'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Sticky Bottom Navigation Bar */}
            <div className="bg-white border-t border-slate-200 px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(step - 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <ChevronLeft size={16} />
                  <span>Back</span>
                </button>
              ) : (
                <div className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-800 block">
                    {estimate.hasEstimate ? estimate.priceDisplay : 'Price on Request'}
                  </span>
                  <span className="text-[11px]">{activeCruise?.label}</span>
                </div>
              )}

              {step < STEPS.length ? (
                <button
                  type="button"
                  onClick={() => goToStep(step + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm transition-colors shadow-xs cursor-pointer ml-auto"
                >
                  <span>Continue</span>
                  <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0f8a4b] hover:bg-[#0c723e] text-white font-semibold text-xs sm:text-sm transition-all shadow-sm cursor-pointer ml-auto"
                >
                  <WhatsAppIcon size={17} className="text-white fill-white shrink-0" />
                  <span>Send Booking Enquiry on WhatsApp</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
