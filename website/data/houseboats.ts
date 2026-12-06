export type CruiseTypeKey = 'overnight' | 'dayCruise' | 'nightStay';

export interface CruisePackageConfig {
  _key?: string;
  cruiseType: CruiseTypeKey;
  enabled?: boolean;
  title?: string;
  description?: string;
  checkInTime?: string;
  checkOutTime?: string;
  duration?: string;
  price?: number | null;
  priceUnit?: string;
  acType?: string;
  maxGuests?: number | null;
  extraGuestCharge?: number | null;
  includedMeals?: string[];
  facilities?: string[];
  supportsMultiNight?: boolean;
  supportsFullTimeAc?: boolean;
  acTimingNote?: string;
}

export interface RouteStopItem {
  _key?: string;
  stopNumber?: number | null;
  time: string;
  title: string;
  location?: string;
  stopType?: 'boarding' | 'cruise' | 'meal' | 'village' | 'anchoring' | 'return';
  description?: string;
  applicableCruises?: CruiseTypeKey[];
}

export interface FoodCourseItem {
  _key?: string;
  orderNumber?: number | null;
  mealType: 'welcomeDrink' | 'lunch' | 'eveningSnacks' | 'dinner' | 'breakfast';
  title?: string;
  timing?: string;
  description?: string;
  vegItems?: string[];
  nonVegItems?: string[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  image?: any;
  applicableCruises?: CruiseTypeKey[];
}

export interface OptionalActivityItem {
  _key?: string;
  id?: string | number;
  slug?: string;
  title?: string;
  description?: string;
  duration?: string;
  price?: number | null;
  unit?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  image?: any;
  activityRef?: {
    _id?: string;
    id?: number;
    slug?: string;
    title?: string;
    desc?: string;
    duration?: string;
    capacity?: string;
    price?: number;
    unit?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    image?: any;
  } | null;
}

export interface HouseboatVideoItem {
  _key?: string;
  title?: string;
  videoUrl?: string;
  videoFile?: {
    asset?: {
      url?: string;
      mimeType?: string;
    };
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  posterImage?: any;
}

export interface HouseboatPolicies {
  checkInOutRules?: string;
  additionalGuestPolicy?: string;
  childrenPolicy?: string;
  foodPolicy?: string;
  cruiseSafetyInfo?: string;
  cancellationPolicy?: string;
  seasonalPricingInfo?: string;
  bookingInstructions?: string;
}

export interface FacilityItem {
  _key?: string;
  title: string;
  description?: string;
  icon?: string;
}

export interface HouseboatFaqItem {
  _key?: string;
  question: string;
  answer: string;
}

export interface Houseboat {
  id: number;
  slug: string;
  title: string;
  category?: 'private' | 'sharing';
  tag: string;
  location?: string;
  rating?: number | null;
  reviews?: number | null;
  stay: string;
  capacity: string;
  minGuests?: number | null;
  maxGuests?: number | null;
  baseGuests?: number | null;
  bedroomType?: string | null;
  bedrooms: number;
  bathrooms?: number | null;
  price: number;
  overnightPrice?: number | null;
  overnightTiming?: string | null;
  dayCruisePrice?: number | null;
  dayCruiseTiming?: string | null;
  fullTimeAcPrice?: number | null;
  unit: string;
  image: string;
  gallery: string[];
  videos?: HouseboatVideoItem[] | null;
  desc: string;
  longDesc: string;
  chips: string[];
  amenities?: string[] | null;
  inclusions: string[];
  facilitiesDetailed?: FacilityItem[] | null;
  highlights: string[];
  menu: string[];
  acDetails?: {
    availabilityType?: string;
    timingText?: string;
    fullTimeAcAvailable?: boolean;
    fullTimeAcCharge?: number | null;
  } | null;
  cruisePackages?: CruisePackageConfig[] | null;
  bookingRestrictions?: {
    blackoutDates?: string[];
    bookingNotice?: string;
  } | null;
  vesselDetails?: {
    livingArea?: string;
    diningArea?: string;
    upperDeck?: string;
    suitableFor?: string[];
    specialFacilities?: string[];
  } | null;
  boardingLocation?: string | null;
  returnLocation?: string | null;
  routeSummary?: string | null;
  routeSchedule?: RouteStopItem[] | null;
  dayCruiseRouteSchedule?: RouteStopItem[] | null;
  foodNotes?: string | null;
  foodMenuDetailed?: FoodCourseItem[] | null;
  dayCruiseFoodMenu?: FoodCourseItem[] | null;
  optionalActivities?: OptionalActivityItem[] | null;
  policies?: HouseboatPolicies | null;
  faqs?: HouseboatFaqItem[] | null;
}

export const houseboats: Houseboat[] = [];
