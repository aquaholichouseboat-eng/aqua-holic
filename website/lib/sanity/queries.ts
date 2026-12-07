import { groq } from 'next-sanity';

export interface HomePageData {
  heroHeading?: string;
  heroHeadingHighlight?: string;
  heroSubtitle?: string;
  heroMediaType?: 'image' | 'video';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  heroImage?: any;
  heroVideoFile?: {
    asset?: {
      url?: string;
      mimeType?: string;
    };
  };
  heroVideoUrl?: string;
  heroFeatures?: string[];
  heroWhatsAppText?: string;
  heroWhatsAppNumber?: string;
  heroCallText?: string;
  heroCallNumber?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  statsBar?: any[];
  houseboatsSectionTitle?: string;
  houseboatsSectionHighlight?: string;
  houseboatsSectionSubtitle?: string;
  activitiesSectionTitle?: string;
  activitiesSectionHighlight?: string;
  activitiesSectionSubtitle?: string;
  gallerySectionTitle?: string;
  gallerySectionHighlight?: string;
  gallerySectionSubtitle?: string;
  testimonialsSectionTitle?: string;
  testimonialsSectionHighlight?: string;
  testimonialsSectionSubtitle?: string;
  contactSectionTitle?: string;
  contactSectionHighlight?: string;
  contactSectionSubtitle?: string;
}

// 1. Homepage & Section Headers Query
export const homePageQuery = groq`
  *[_type == "homePage"] | order(_updatedAt desc)[0] {
    heroHeading,
    heroHeadingHighlight,
    heroSubtitle,
    heroMediaType,
    heroImage {
      asset->,
      alt
    },
    heroVideoFile {
      asset-> {
        url,
        mimeType
      }
    },
    heroVideoUrl,
    heroFeatures,
    heroWhatsAppText,
    heroWhatsAppNumber,
    heroCallText,
    heroCallNumber,
    statsBar,
    houseboatsSectionTitle,
    houseboatsSectionHighlight,
    houseboatsSectionSubtitle,
    activitiesSectionTitle,
    activitiesSectionHighlight,
    activitiesSectionSubtitle,
    gallerySectionTitle,
    gallerySectionHighlight,
    gallerySectionSubtitle,
    testimonialsSectionTitle,
    testimonialsSectionHighlight,
    testimonialsSectionSubtitle,
    contactSectionTitle,
    contactSectionHighlight,
    contactSectionSubtitle
  }
`;

// 2. Houseboats / Products Queries
export const houseboatsQuery = groq`
  *[_type == "product"] | order(select(defined(order) && order > 0 => order, 9999) asc, _createdAt asc) {
    _id,
    id,
    order,
    "slug": slug.current,
    title,
    category,
    tag,
    location,
    rating,
    reviews,
    stay,
    capacity,
    minGuests,
    maxGuests,
    baseGuests,
    bedroomType,
    bedrooms,
    bathrooms,
    price,
    overnightPrice,
    overnightTiming,
    dayCruisePrice,
    dayCruiseTiming,
    fullTimeAcPrice,
    unit,
    acDetails {
      availabilityType,
      timingText,
      fullTimeAcAvailable,
      fullTimeAcCharge
    },
    cruisePackages[] {
      _key,
      cruiseType,
      enabled,
      title,
      description,
      checkInTime,
      checkOutTime,
      duration,
      price,
      priceUnit,
      acType,
      maxGuests,
      extraGuestCharge,
      includedMeals,
      facilities,
      supportsMultiNight,
      supportsFullTimeAc,
      acTimingNote
    },
    bookingRestrictions {
      blackoutDates,
      bookingNotice
    },
    vesselDetails {
      livingArea,
      diningArea,
      upperDeck,
      suitableFor,
      specialFacilities
    },
    image {
      asset->,
      alt
    },
    "gallery": gallery[]{
      asset->,
      alt
    },
    videos[] {
      _key,
      title,
      videoUrl,
      videoFile {
        asset-> {
          url,
          mimeType
        }
      },
      posterImage {
        asset->,
        alt
      }
    },
    boardingLocation,
    returnLocation,
    routeSummary,
    routeSchedule[] {
      _key,
      stopNumber,
      time,
      title,
      location,
      stopType,
      description,
      applicableCruises
    },
    dayCruiseRouteSchedule[] {
      _key,
      stopNumber,
      time,
      title,
      location,
      stopType,
      description,
      applicableCruises
    },
    desc,
    longDesc,
    chips,
    amenities,
    inclusions,
    facilitiesDetailed[] {
      _key,
      title,
      description,
      icon
    },
    highlights,
    menu,
    foodNotes,
    foodMenuDetailed[] {
      _key,
      orderNumber,
      mealType,
      title,
      timing,
      description,
      vegItems,
      nonVegItems,
      applicableCruises,
      image {
        asset->,
        alt
      }
    },
    dayCruiseFoodMenu[] {
      _key,
      orderNumber,
      mealType,
      title,
      timing,
      description,
      vegItems,
      nonVegItems,
      applicableCruises,
      image {
        asset->,
        alt
      }
    },
    optionalActivities[] {
      _key,
      title,
      description,
      duration,
      price,
      unit,
      image {
        asset->,
        alt
      },
      activityRef-> {
        _id,
        id,
        "slug": slug.current,
        title,
        desc,
        duration,
        capacity,
        price,
        unit,
        image {
          asset->,
          alt
        }
      }
    },
    policies {
      checkInOutRules,
      additionalGuestPolicy,
      childrenPolicy,
      foodPolicy,
      cruiseSafetyInfo,
      cancellationPolicy,
      seasonalPricingInfo,
      bookingInstructions
    },
    faqs[] {
      _key,
      question,
      answer
    },
    featured
  }
`;

export const houseboatBySlugQuery = groq`
  *[_type == "product" && slug.current == $slug][0] {
    _id,
    id,
    "slug": slug.current,
    title,
    category,
    tag,
    location,
    rating,
    reviews,
    stay,
    capacity,
    minGuests,
    maxGuests,
    baseGuests,
    bedroomType,
    bedrooms,
    bathrooms,
    price,
    overnightPrice,
    overnightTiming,
    dayCruisePrice,
    dayCruiseTiming,
    fullTimeAcPrice,
    unit,
    acDetails {
      availabilityType,
      timingText,
      fullTimeAcAvailable,
      fullTimeAcCharge
    },
    cruisePackages[] {
      _key,
      cruiseType,
      enabled,
      title,
      description,
      checkInTime,
      checkOutTime,
      duration,
      price,
      priceUnit,
      acType,
      maxGuests,
      extraGuestCharge,
      includedMeals,
      facilities,
      supportsMultiNight,
      supportsFullTimeAc,
      acTimingNote
    },
    bookingRestrictions {
      blackoutDates,
      bookingNotice
    },
    vesselDetails {
      livingArea,
      diningArea,
      upperDeck,
      suitableFor,
      specialFacilities
    },
    image {
      asset->,
      alt
    },
    "gallery": gallery[]{
      asset->,
      alt
    },
    videos[] {
      _key,
      title,
      videoUrl,
      videoFile {
        asset-> {
          url,
          mimeType
        }
      },
      posterImage {
        asset->,
        alt
      }
    },
    boardingLocation,
    returnLocation,
    routeSummary,
    routeSchedule[] {
      _key,
      stopNumber,
      time,
      title,
      location,
      stopType,
      description,
      applicableCruises
    },
    dayCruiseRouteSchedule[] {
      _key,
      stopNumber,
      time,
      title,
      location,
      stopType,
      description,
      applicableCruises
    },
    desc,
    longDesc,
    chips,
    amenities,
    inclusions,
    facilitiesDetailed[] {
      _key,
      title,
      description,
      icon
    },
    highlights,
    menu,
    foodNotes,
    foodMenuDetailed[] {
      _key,
      orderNumber,
      mealType,
      title,
      timing,
      description,
      vegItems,
      nonVegItems,
      applicableCruises,
      image {
        asset->,
        alt
      }
    },
    dayCruiseFoodMenu[] {
      _key,
      orderNumber,
      mealType,
      title,
      timing,
      description,
      vegItems,
      nonVegItems,
      applicableCruises,
      image {
        asset->,
        alt
      }
    },
    optionalActivities[] {
      _key,
      title,
      description,
      duration,
      price,
      unit,
      image {
        asset->,
        alt
      },
      activityRef-> {
        _id,
        id,
        "slug": slug.current,
        title,
        desc,
        duration,
        capacity,
        price,
        unit,
        image {
          asset->,
          alt
        }
      }
    },
    policies {
      checkInOutRules,
      additionalGuestPolicy,
      childrenPolicy,
      foodPolicy,
      cruiseSafetyInfo,
      cancellationPolicy,
      seasonalPricingInfo,
      bookingInstructions
    },
    faqs[] {
      _key,
      question,
      answer
    }
  }
`;

// 3. Services / Activities Queries
export const servicesQuery = groq`
  *[_type == "service"] | order(order asc, _createdAt asc) {
    _id,
    id,
    "slug": slug.current,
    title,
    tag,
    duration,
    capacity,
    price,
    unit,
    image {
      asset->,
      alt
    },
    "gallery": gallery[]{
      asset->,
      alt
    },
    videos[] {
      _key,
      title,
      videoFile {
        asset-> {
          url,
          mimeType
        }
      },
      videoUrl,
      posterImage {
        asset->,
        alt
      }
    },
    desc,
    longDesc,
    chips,
    inclusions,
    highlights,
    safety
  }
`;

export const serviceBySlugQuery = groq`
  *[_type == "service" && slug.current == $slug][0] {
    _id,
    id,
    "slug": slug.current,
    title,
    tag,
    duration,
    capacity,
    price,
    unit,
    image {
      asset->,
      alt
    },
    "gallery": gallery[]{
      asset->,
      alt
    },
    videos[] {
      _key,
      title,
      videoFile {
        asset-> {
          url,
          mimeType
        }
      },
      videoUrl,
      posterImage {
        asset->,
        alt
      }
    },
    desc,
    longDesc,
    chips,
    inclusions,
    highlights,
    safety
  }
`;

// 4. Gallery Query
export const galleryQuery = groq`
  *[_type == "galleryItem"] | order(order asc, _createdAt asc) {
    _id,
    id,
    title,
    image {
      asset->,
      alt
    },
    category,
    categoryLabel
  }
`;

// 5. Testimonials Query
export const testimonialsQuery = groq`
  *[_type == "testimonial"] | order(order asc, _createdAt asc) {
    _id,
    name,
    location,
    rating,
    text,
    boat,
    trip,
    highlight,
    avatar,
    avatarImage {
      asset->,
      alt
    }
  }
`;

// 6. FAQ Query
export const faqQuery = groq`
  *[_type == "faq"] | order(order asc, _createdAt asc) {
    _id,
    question,
    answer
  }
`;

// 7. About Us Query
export const aboutQuery = groq`
  *[_type == "about"][0] {
    badge,
    title,
    subtitle,
    story,
    mission,
    vision,
    experienceYears,
    happyGuests,
    houseboatsCount,
    "images": images[]{
      asset->,
      alt
    },
    highlights
  }
`;

// 8. Contact Info Query
export const contactQuery = groq`
  *[_type == "contactInfo"] | order(_updatedAt desc)[0] {
    sectionTitle,
    sectionHighlight,
    sectionSubtitle,
    whatsappTag,
    whatsappHeading,
    whatsappDesc,
    whatsappNumber,
    whatsappRaw,
    phoneTag,
    phoneHeading,
    phoneDesc,
    phone,
    phoneRaw,
    workingHours,
    locationTag,
    addressTitle,
    addressLine1,
    addressLine2,
    email,
    googleMapsUrl,
    instagramUrl,
    facebookUrl,
    socialLinks
  }
`;

// 9. Banners Query
export const bannersQuery = groq`
  *[_type == "banner" && isActive == true] | order(_createdAt desc) {
    _id,
    title,
    subtitle,
    badge,
    linkText,
    linkUrl,
    image {
      asset->,
      alt
    }
  }
`;

// 10. Website Settings Query
export const websiteSettingsQuery = groq`
  *[_type == "websiteSettings"][0] {
    siteName,
    tagline,
    logo {
      asset->
    },
    primaryWhatsApp,
    supportPhone,
    supportEmail,
    googleMapsUrl,
    footerCopyright,
    defaultMetaTitle,
    defaultMetaDescription
  }
`;
