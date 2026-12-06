import type {
  CruiseTypeKey,
  FoodCourseItem,
  Houseboat,
  OptionalActivityItem,
  RouteStopItem,
} from '@/data/houseboats';
import { urlForImage } from '@/lib/sanity/image';

export interface ResolvedCruiseOption {
  cruiseType: CruiseTypeKey;
  label: string;
  title: string;
  description: string;
  checkInTime: string;
  checkOutTime: string;
  duration: string;
  timingLabel?: string;
  isPopular?: boolean;
  price: number | null;
  priceUnit: string;
  acType?: string;
  maxGuests?: number | null;
  extraGuestCharge: number | null;
  includedMeals: string[];
  facilities: string[];
  supportsMultiNight: boolean;
  supportsFullTimeAc: boolean;
  acTimingNote?: string;
  availabilityStatus: 'configured' | 'onRequest';
}

export interface ResolvedActivityOption {
  id: string;
  slug?: string;
  title: string;
  description: string;
  duration?: string;
  price: number | null;
  unit?: string;
  image?: string | null;
}

export interface ResolvedFoodCourse {
  key: string;
  orderNumber?: number | null;
  mealType: 'welcomeDrink' | 'lunch' | 'eveningSnacks' | 'dinner' | 'breakfast';
  title: string;
  timing?: string;
  description?: string;
  vegItems: string[];
  nonVegItems: string[];
  image?: string | null;
}

export const CRUISE_LABELS: Record<CruiseTypeKey, string> = {
  overnight: 'Overnight Cruise',
  dayCruise: 'Day Cruise',
  nightStay: 'Night Stay',
};

const MEAL_TYPE_TITLES: Record<FoodCourseItem['mealType'], string> = {
  welcomeDrink: 'Welcome Drink',
  lunch: 'Kerala Lunch',
  eveningSnacks: 'Evening Tea & Snacks',
  dinner: 'Dinner',
  breakfast: 'Breakfast',
};

const MEALS_BY_CRUISE: Record<CruiseTypeKey, FoodCourseItem['mealType'][]> = {
  overnight: ['welcomeDrink', 'lunch', 'eveningSnacks', 'dinner', 'breakfast'],
  dayCruise: ['welcomeDrink', 'lunch', 'eveningSnacks'],
  nightStay: ['welcomeDrink', 'dinner', 'breakfast'],
};

/**
 * Determine whether a houseboat is configured primarily as a day-cruise vessel.
 */
export function isDayCruiseOnlyBoat(boat: Houseboat): boolean {
  const stayLower = (boat.stay || '').toLowerCase();
  const slugLower = (boat.slug || '').toLowerCase();
  return stayLower.includes('day cruise') || slugLower.includes('day-cruise');
}

/**
 * Resolve available cruise options for a houseboat.
 * Uses explicit Sanity cruisePackages when configured; otherwise derives from existing boat fields
 * without inventing unavailable package prices.
 */
export function resolveCruiseOptions(boat: Houseboat): ResolvedCruiseOption[] {
  const basePrice = typeof boat.price === 'number' && boat.price > 0 ? boat.price : null;
  const dayPrice =
    typeof boat.dayCruisePrice === 'number' && boat.dayCruisePrice > 0
      ? boat.dayCruisePrice
      : null;
  const overnightPrice =
    typeof boat.overnightPrice === 'number' && boat.overnightPrice > 0
      ? boat.overnightPrice
      : !isDayCruiseOnlyBoat(boat)
        ? basePrice
        : null;
  const baseFacilities = (boat.inclusions || []).slice(0, 4);
  const is24Hours = (boat.stay || '').toLowerCase().includes('24');

  const dayCheckIn = boat.stay?.includes('11:30') ? '11:30 AM' : '11:00 AM';
  const dayCheckOut = boat.stay?.includes('5:30') ? '5:30 PM' : '5:00 PM';
  const defaultDayOption: ResolvedCruiseOption = {
    cruiseType: 'dayCruise',
    label: 'Day Cruise',
    title: 'Day Cruise',
    description: '',
    checkInTime: dayCheckIn,
    checkOutTime: dayCheckOut,
    duration: '6 Hours',
    timingLabel: boat.dayCruiseTiming || `${dayCheckIn} – ${dayCheckOut}`,
    isPopular: false,
    price: dayPrice ?? (isDayCruiseOnlyBoat(boat) ? basePrice : null),
    priceUnit: '/ cruise',
    extraGuestCharge: null,
    includedMeals: [],
    facilities: baseFacilities,
    supportsMultiNight: false,
    supportsFullTimeAc: Boolean(boat.acDetails?.fullTimeAcAvailable),
    acTimingNote: boat.acDetails?.timingText,
    availabilityStatus:
      dayPrice !== null || isDayCruiseOnlyBoat(boat) ? 'configured' : 'onRequest',
  };

  const overnightCheckIn = '12:00 PM';
  const overnightCheckOut = is24Hours ? '12:00 PM Next Day' : '9:00 AM Next Day';
  const defaultOvernightOption: ResolvedCruiseOption = {
    cruiseType: 'overnight',
    label: is24Hours ? '24 Hours' : 'Overnight Stay',
    title: is24Hours ? '24 Hours' : 'Overnight Stay',
    description: '',
    checkInTime: overnightCheckIn,
    checkOutTime: overnightCheckOut,
    duration: is24Hours ? '24 Hours' : '1 Night',
    timingLabel:
      boat.overnightTiming ||
      (is24Hours ? '12:00 PM – 12:00 PM' : '12:00 PM – 9:00 AM'),
    isPopular: true,
    price: overnightPrice,
    priceUnit: boat.unit || '/ night',
    extraGuestCharge: null,
    includedMeals: [],
    facilities: baseFacilities,
    supportsMultiNight: true,
    supportsFullTimeAc: Boolean(boat.acDetails?.fullTimeAcAvailable),
    acTimingNote: boat.acDetails?.timingText,
    availabilityStatus: overnightPrice !== null ? 'configured' : 'onRequest',
  };

  if (boat.cruisePackages && boat.cruisePackages.length > 0) {
    const enabledPackages = boat.cruisePackages.filter((pkg) => pkg.enabled !== false);
    if (enabledPackages.length > 0) {
      const mapped = enabledPackages.map((pkg): ResolvedCruiseOption => {
        const type = pkg.cruiseType || 'overnight';
        const defaultCheckIn =
          type === 'overnight'
            ? '12:00 PM'
            : type === 'dayCruise'
              ? '11:00 AM'
              : 'Configured on Confirmation';
        const defaultCheckOut =
          type === 'overnight'
            ? '9:00 AM Next Day'
            : type === 'dayCruise'
              ? '5:00 PM'
              : 'Configured on Confirmation';

        const defaultDuration =
          type === 'overnight'
            ? '21 Hours'
            : type === 'dayCruise'
              ? '6 Hours'
              : 'Overnight Stay';

        const checkIn = pkg.checkInTime || defaultCheckIn;
        const checkOut = pkg.checkOutTime || defaultCheckOut;
        const fallbackPrice =
          type === 'dayCruise'
            ? defaultDayOption.price
            : type === 'overnight'
              ? defaultOvernightOption.price
              : null;

        return {
          cruiseType: type,
          label: CRUISE_LABELS[type] || 'Overnight Cruise',
          title: pkg.title || CRUISE_LABELS[type] || 'Cruise Package',
          description: pkg.description || '',
          checkInTime: checkIn,
          checkOutTime: checkOut,
          duration: pkg.duration || defaultDuration,
          timingLabel:
            type === 'dayCruise' && boat.dayCruiseTiming
              ? boat.dayCruiseTiming
              : type === 'overnight' && boat.overnightTiming
                ? boat.overnightTiming
                : `${checkIn} – ${checkOut}`,
          isPopular: type === 'overnight',
          price: typeof pkg.price === 'number' && pkg.price > 0 ? pkg.price : fallbackPrice,
          priceUnit: pkg.priceUnit || (type === 'dayCruise' ? '/ cruise' : '/ night'),
          acType: pkg.acType || undefined,
          maxGuests:
            typeof pkg.maxGuests === 'number' && pkg.maxGuests > 0
              ? pkg.maxGuests
              : null,
          extraGuestCharge:
            typeof pkg.extraGuestCharge === 'number' && pkg.extraGuestCharge > 0
              ? pkg.extraGuestCharge
              : null,
          includedMeals: (pkg.includedMeals || []).filter(Boolean),
          facilities: (pkg.facilities || []).filter(Boolean),
          supportsMultiNight: pkg.supportsMultiNight ?? type === 'overnight',
          supportsFullTimeAc:
            pkg.supportsFullTimeAc ?? Boolean(boat.acDetails?.fullTimeAcAvailable),
          acTimingNote: pkg.acTimingNote || boat.acDetails?.timingText,
          availabilityStatus: 'configured',
        };
      });

      const hasDay = mapped.some((m) => m.cruiseType === 'dayCruise');
      const hasOvernight = mapped.some((m) => m.cruiseType === 'overnight');
      const combined = [...mapped];
      if (!hasDay) combined.unshift(defaultDayOption);
      if (!hasOvernight) combined.push(defaultOvernightOption);
      return combined;
    }
  }

  return [defaultDayOption, defaultOvernightOption];
}

/**
 * Parse minimum and maximum guest limits from Sanity maxGuests or capacity string.
 */
export function parseMaxGuests(boat: Houseboat): {
  min: number;
  max: number;
  isPerSeat: boolean;
} {
  const capLower = (boat.capacity || '').toLowerCase();
  const isPerSeat = capLower.includes('seat') || capLower.includes('per person');

  if (typeof boat.maxGuests === 'number' && boat.maxGuests > 0) {
    return {
      min:
        typeof boat.minGuests === 'number' && boat.minGuests > 0
          ? boat.minGuests
          : 1,
      max: boat.maxGuests,
      isPerSeat,
    };
  }

  const numbers = (boat.capacity || '').match(/\d+/g)?.map(Number) || [];
  if (numbers.length >= 2) {
    return {
      min: Math.max(1, numbers[0]),
      max: Math.max(numbers[0], numbers[1]),
      isPerSeat,
    };
  }
  if (numbers.length === 1) {
    return {
      min: 1,
      max: Math.max(1, numbers[0]),
      isPerSeat,
    };
  }

  if (isPerSeat) {
    return { min: 1, max: 20, isPerSeat: true };
  }

  const bedrooms = Math.max(1, boat.bedrooms || 1);
  return {
    min: 1,
    max: bedrooms * 3,
    isPerSeat: false,
  };
}

/**
 * Resolve optional activities from Sanity boat.optionalActivities or fallback services list.
 */
export function resolveOptionalActivities(
  boat: Houseboat,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  allServices: any[] = []
): ResolvedActivityOption[] {
  if (boat.optionalActivities && boat.optionalActivities.length > 0) {
    return boat.optionalActivities
      .map((item: OptionalActivityItem, index: number): ResolvedActivityOption | null => {
        const ref = item.activityRef;
        const title = item.title || ref?.title;
        if (!title) return null;

        const imgSource = item.image || ref?.image;
        const resolvedImg = urlForImage(imgSource) || (typeof imgSource === 'string' ? imgSource : null);
        const priceVal =
          typeof item.price === 'number'
            ? item.price
            : typeof ref?.price === 'number'
              ? ref.price
              : null;

        return {
          id: item._key || ref?._id || ref?.slug || `opt-${index}`,
          slug: ref?.slug,
          title,
          description: item.description || ref?.desc || '',
          duration: item.duration || ref?.duration,
          price: priceVal && priceVal > 0 ? priceVal : null,
          unit: item.unit || ref?.unit,
          image: resolvedImg,
        };
      })
      .filter((x): x is ResolvedActivityOption => x !== null);
  }

  return (allServices || []).map((svc, idx) => ({
    id: svc._id || svc.slug || `svc-${idx}`,
    slug: svc.slug,
    title: svc.title,
    description: svc.desc || '',
    duration: svc.duration,
    price: typeof svc.price === 'number' && svc.price > 0 ? svc.price : null,
    unit: svc.unit,
    image: urlForImage(svc.image) || (typeof svc.image === 'string' ? svc.image : null),
  }));
}

/**
 * Resolve food courses filtered specifically for the currently selected cruise package.
 */
export function resolveFoodMenuForCruise(
  boat: Houseboat,
  selectedCruise: ResolvedCruiseOption
): ResolvedFoodCourse[] {
  const allowedMealTypes = MEALS_BY_CRUISE[selectedCruise.cruiseType] || MEALS_BY_CRUISE.overnight;

  if (
    selectedCruise.cruiseType === 'dayCruise' &&
    boat.dayCruiseFoodMenu &&
    boat.dayCruiseFoodMenu.length > 0
  ) {
    const sorted = [...boat.dayCruiseFoodMenu].sort((a, b) => {
      const aNum = typeof a.orderNumber === 'number' ? a.orderNumber : Number.MAX_SAFE_INTEGER;
      const bNum = typeof b.orderNumber === 'number' ? b.orderNumber : Number.MAX_SAFE_INTEGER;
      return aNum - bNum;
    });

    return sorted.map((course, idx) => ({
      key: course._key || `day-cruise-${course.mealType}-${idx}`,
      orderNumber: typeof course.orderNumber === 'number' ? course.orderNumber : null,
      mealType: course.mealType,
      title: course.title || MEAL_TYPE_TITLES[course.mealType] || 'Course',
      timing: course.timing,
      description: course.description,
      vegItems: course.vegItems || [],
      nonVegItems: course.nonVegItems || [],
      image: urlForImage(course.image) || (typeof course.image === 'string' ? course.image : null),
    }));
  }

  if (boat.foodMenuDetailed && boat.foodMenuDetailed.length > 0) {
    const filtered = boat.foodMenuDetailed.filter((course) => {
      if (course.applicableCruises && course.applicableCruises.length > 0) {
        return course.applicableCruises.includes(selectedCruise.cruiseType);
      }
      return allowedMealTypes.includes(course.mealType);
    });

    const sorted = [...filtered].sort((a, b) => {
      const aNum = typeof a.orderNumber === 'number' ? a.orderNumber : Number.MAX_SAFE_INTEGER;
      const bNum = typeof b.orderNumber === 'number' ? b.orderNumber : Number.MAX_SAFE_INTEGER;
      return aNum - bNum;
    });

    return sorted.map((course, idx) => ({
      key: course._key || `${course.mealType}-${idx}`,
      orderNumber: typeof course.orderNumber === 'number' ? course.orderNumber : null,
      mealType: course.mealType,
      title: course.title || MEAL_TYPE_TITLES[course.mealType] || 'Course',
      timing: course.timing,
      description: course.description,
      vegItems: course.vegItems || [],
      nonVegItems: course.nonVegItems || [],
      image: urlForImage(course.image) || (typeof course.image === 'string' ? course.image : null),
    }));
  }

  // Fallback to legacy string[] menu while strictly hiding meals not included in selected cruise
  const parsed: ResolvedFoodCourse[] = [];
  (boat.menu || []).forEach((line, idx) => {
    const lower = line.toLowerCase();
    let mealType: FoodCourseItem['mealType'] = 'lunch';
    if (lower.startsWith('welcome') || lower.includes('coconut')) {
      mealType = 'welcomeDrink';
    } else if (lower.startsWith('lunch')) {
      mealType = 'lunch';
    } else if (lower.startsWith('evening') || lower.includes('tea')) {
      mealType = 'eveningSnacks';
    } else if (lower.startsWith('dinner')) {
      mealType = 'dinner';
    } else if (lower.startsWith('breakfast')) {
      mealType = 'breakfast';
    }

    if (!allowedMealTypes.includes(mealType)) {
      return;
    }

    const colonIndex = line.indexOf(':');
    const cleanTitle =
      colonIndex > 0 ? line.slice(0, colonIndex).trim() : MEAL_TYPE_TITLES[mealType];
    const cleanBody = colonIndex > 0 ? line.slice(colonIndex + 1).trim() : line;

    parsed.push({
      key: `legacy-${mealType}-${idx}`,
      mealType,
      title: cleanTitle,
      description: cleanBody,
      vegItems: [],
      nonVegItems: [],
      image: null,
    });
  });

  return parsed;
}

/**
 * Filter route schedule stops by selected cruise type if configured in Sanity.
 */
export function resolveRouteScheduleForCruise(
  boat: Houseboat,
  cruiseType: CruiseTypeKey
): RouteStopItem[] {
  if (
    cruiseType === 'dayCruise' &&
    boat.dayCruiseRouteSchedule &&
    boat.dayCruiseRouteSchedule.length > 0
  ) {
    return [...boat.dayCruiseRouteSchedule].sort((a, b) => {
      const aNum = typeof a.stopNumber === 'number' ? a.stopNumber : Number.MAX_SAFE_INTEGER;
      const bNum = typeof b.stopNumber === 'number' ? b.stopNumber : Number.MAX_SAFE_INTEGER;
      return aNum - bNum;
    });
  }

  if (!boat.routeSchedule || boat.routeSchedule.length === 0) {
    return [];
  }

  const filtered = boat.routeSchedule.filter((stop) => {
    if (!stop.applicableCruises || stop.applicableCruises.length === 0) {
      return true;
    }
    return stop.applicableCruises.includes(cruiseType);
  });

  return [...filtered].sort((a, b) => {
    const aNum = typeof a.stopNumber === 'number' ? a.stopNumber : Number.MAX_SAFE_INTEGER;
    const bNum = typeof b.stopNumber === 'number' ? b.stopNumber : Number.MAX_SAFE_INTEGER;
    return aNum - bNum;
  });
}

/**
 * Safe ISO YYYY-MM-DD date arithmetic (avoids DST shifts).
 */
export function addDaysToIsoDate(isoDate: string, days: number): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

/**
 * Calculate integer night difference between two YYYY-MM-DD strings.
 */
export function calculateNights(checkInDate: string, checkOutDate: string): number {
  if (!checkInDate || !checkOutDate) return 1;
  const [y1, m1, d1] = checkInDate.split('-').map(Number);
  const [y2, m2, d2] = checkOutDate.split('-').map(Number);
  if (!y1 || !y2) return 1;
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  const diff = Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

/**
 * Format YYYY-MM-DD to readable string like "15 Dec 2026".
 */
export function formatDisplayDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || 'Not selected';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export interface EstimateCalculationInput {
  cruise: ResolvedCruiseOption;
  nights: number;
  totalGuests: number;
  baseGuests?: number | null;
  fullTimeAcRequested: boolean;
  fullTimeAcCharge?: number | null;
  selectedActivities: ResolvedActivityOption[];
}

export interface EstimateCalculationResult {
  hasEstimate: boolean;
  totalEstimate: number | null;
  priceDisplay: string;
  availabilityDisplay: string;
  breakdown: { label: string; amountText: string }[];
}

/**
 * Calculate a transparent estimate strictly from configured CMS rates.
 */
export function calculateBookingEstimate(
  input: EstimateCalculationInput
): EstimateCalculationResult {
  const {
    cruise,
    nights,
    totalGuests,
    baseGuests,
    fullTimeAcRequested,
    fullTimeAcCharge,
    selectedActivities,
  } = input;

  if (cruise.price === null || cruise.price <= 0) {
    return {
      hasEstimate: false,
      totalEstimate: null,
      priceDisplay: 'Price on Request',
      availabilityDisplay: 'Availability to be Confirmed',
      breakdown: [],
    };
  }

  const unitLower = (cruise.priceUnit || '').toLowerCase();
  const isPerPerson = unitLower.includes('person') || unitLower.includes('seat');
  const multiplier =
    cruise.cruiseType === 'overnight'
      ? Math.max(1, nights)
      : isPerPerson
        ? Math.max(1, totalGuests)
        : 1;

  const baseSubtotal = cruise.price * multiplier;
  const breakdown: { label: string; amountText: string }[] = [
    {
      label:
        cruise.cruiseType === 'overnight'
          ? `${cruise.label} (${multiplier} night${multiplier > 1 ? 's' : ''})`
          : isPerPerson
            ? `${cruise.label} (${totalGuests} guest${totalGuests > 1 ? 's' : ''})`
            : cruise.label,
      amountText: `₹${baseSubtotal.toLocaleString('en-IN')}`,
    },
  ];

  let extraGuestTotal = 0;
  if (
    !isPerPerson &&
    typeof baseGuests === 'number' &&
    baseGuests > 0 &&
    totalGuests > baseGuests &&
    typeof cruise.extraGuestCharge === 'number' &&
    cruise.extraGuestCharge > 0
  ) {
    const extraCount = totalGuests - baseGuests;
    const stays = cruise.cruiseType === 'overnight' ? Math.max(1, nights) : 1;
    extraGuestTotal = extraCount * cruise.extraGuestCharge * stays;
    breakdown.push({
      label: `Extra Guests (${extraCount} × ${stays} ${stays > 1 ? 'nights' : 'stay'})`,
      amountText: `₹${extraGuestTotal.toLocaleString('en-IN')}`,
    });
  }

  let acUpgradeTotal = 0;
  if (fullTimeAcRequested && typeof fullTimeAcCharge === 'number' && fullTimeAcCharge > 0) {
    const acNights = cruise.cruiseType === 'overnight' ? Math.max(1, nights) : 1;
    acUpgradeTotal = fullTimeAcCharge * acNights;
    breakdown.push({
      label: `Full-Time AC Upgrade (${acNights} ${acNights > 1 ? 'nights' : 'stay'})`,
      amountText: `₹${acUpgradeTotal.toLocaleString('en-IN')}`,
    });
  } else if (fullTimeAcRequested) {
    breakdown.push({
      label: 'Full-Time AC Request',
      amountText: 'Quoted on WhatsApp',
    });
  }

  let activitiesTotal = 0;
  let hasUnpricedActivity = false;
  selectedActivities.forEach((act) => {
    if (act.price && act.price > 0) {
      const actUnitLower = (act.unit || '').toLowerCase();
      const actSubtotal = actUnitLower.includes('person')
        ? act.price * Math.max(1, totalGuests)
        : act.price;
      activitiesTotal += actSubtotal;
      breakdown.push({
        label: `${act.title}${actUnitLower.includes('person') ? ` (${totalGuests} guests)` : ''}`,
        amountText: `₹${actSubtotal.toLocaleString('en-IN')}`,
      });
    } else {
      hasUnpricedActivity = true;
      breakdown.push({
        label: act.title,
        amountText: 'Price on Request',
      });
    }
  });

  const totalEstimate = baseSubtotal + extraGuestTotal + acUpgradeTotal + activitiesTotal;

  return {
    hasEstimate: true,
    totalEstimate,
    priceDisplay: hasUnpricedActivity
      ? `₹${totalEstimate.toLocaleString('en-IN')} + Activities`
      : `₹${totalEstimate.toLocaleString('en-IN')}`,
    availabilityDisplay: 'Availability to be Confirmed',
    breakdown,
  };
}
