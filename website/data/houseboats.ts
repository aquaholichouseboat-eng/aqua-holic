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
  foodNotes?: string | null;
  foodMenuDetailed?: FoodCourseItem[] | null;
  optionalActivities?: OptionalActivityItem[] | null;
  policies?: HouseboatPolicies | null;
  faqs?: HouseboatFaqItem[] | null;
}

export const houseboats: Houseboat[] = [
  {
    id: 1,
    slug: '1-bedroom-deluxe',
    title: '1 Bedroom Deluxe',
    category: 'private',
    tag: 'Top Rated',
    rating: 4.8,
    reviews: 134,
    stay: 'Overnight Stay',
    capacity: '2–3 Guests',
    bedrooms: 1,
    price: 7500,
    unit: '/ night',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=1000&q=80&fit=crop',
    ],
    desc: 'Cozy private and sharing AC houseboat nestled in Alleppey\'s scenic backwaters, with dedicated chef, all 4 Kerala meals, and sunset dock.',
    longDesc: 'Escape into the tranquil backwaters of Alleppey aboard our 1 Bedroom Deluxe Houseboat. Handcrafted with traditional Anjili wood and bamboo weaving, this private and sharing cruise is tailor-made for couples and honeymooners seeking serene solitude. Enjoy unobstructed sundeck views, authentic Kerala cuisine cooked live on boat, and peaceful overnight docking along scenic village canals.',
    chips: ['Top Rated', 'Overnight stay'],
    inclusions: [
      'Private & Sharing AC Bedroom with Ensuite Bathroom',
      'Dedicated Captain, Engine Driver & Private Chef',
      'All 4 Traditional Kerala Meals Included',
      'Cruising through Punnamada & Vembanad Lake',
      'Evening Village Walk & Sunset Photo Stop',
      'Clean Linens, Towels, and Mineral Water',
    ],
    highlights: [
      'Private & Sharing Options Available',
      'Fresh Karimeen Fish Fry & Kerala Sadhya',
      'Government Approved & Certified Vessel',
      'Zero Hidden Costs — Direct Boat Pricing',
    ],
    menu: [
      'Welcome Drink: Fresh Tender Coconut Water',
      'Lunch: Kerala Red Rice, Fried Karimeen Fish, Thoran, Sambar, Moru Curry & Payasam',
      'Evening: Hot Kerala Tea / Coffee with Banana Fritters (Pazham Pori)',
      'Dinner: Rotis / Rice, Chicken Roast or Paneer Butter Masala, Dal & Fresh Salad',
      'Breakfast: Warm Kerala Appam with Vegetable / Egg Stew, Fresh Cut Fruits',
    ],
  },
  {
    id: 2,
    slug: '2-bedroom-premium',
    title: '2 Bedroom Premium',
    category: 'private',
    tag: 'Most Popular',
    rating: 4.9,
    reviews: 246,
    stay: 'Overnight Stay',
    capacity: '4–6 Guests',
    bedrooms: 2,
    price: 12500,
    unit: '/ night',
    image: 'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=80&fit=crop',
    ],
    desc: 'Spacious 2-bedroom luxury vessel featuring an open-air front sundeck, fresh Karimeen fish delicacies, and village stops.',
    longDesc: 'Perfect for small families or groups of friends, our 2 Bedroom Premium Houseboat combines timeless backwater charm with modern luxury. Both bedrooms feature independent air conditioning and private attached bathrooms. Relax in the expansive front sundeck lounge, relish fresh fish caught and prepared to your taste, and watch Kerala\'s golden sunset over Vembanad Lake.',
    chips: ['Most Popular', '4–6 Guests'],
    inclusions: [
      '2 Air-Conditioned Bedrooms with Attached Bathrooms',
      'Open-Air Front Sundeck with Reclining Chairs',
      'Dedicated Captain, Crew & Private Chef',
      'All 4 Freshly Prepared Kerala Meals',
      'Cruising through Kuttanad Paddy Fields & Canals',
      'Music System & Board Games on Deck',
    ],
    highlights: [
      'Ideal for 4 to 6 Guests or Family Vacation',
      'Spacious Sundeck with 360° Panoramic Views',
      'Live Catch & Cook Seafood Options',
      'Safety Lifejackets & Fire Extinguishers Certified',
    ],
    menu: [
      'Welcome Drink: Fresh Lime Juice / Tender Coconut',
      'Lunch: Authentic Kerala Rice Feast, Karimeen Fish Fry, Chicken Curry, Avial & Dessert',
      'Evening: Fresh Tea / Coffee, Onion Pakoras / Pazham Pori',
      'Dinner: Chapatis, Chicken Masala, Dal Fry, Jeera Rice & Sweet Dish',
      'Breakfast: Kerala Puttu & Kadala Curry or Idli-Sambar, Fresh Fruits',
    ],
  },
  {
    id: 3,
    slug: '3-bedroom-luxury',
    title: '3 Bedroom Luxury',
    category: 'private',
    tag: 'Luxury Choice',
    rating: 4.9,
    reviews: 112,
    stay: 'Overnight Stay',
    capacity: '6–9 Guests',
    bedrooms: 3,
    price: 18000,
    unit: '/ night',
    image: 'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
    ],
    desc: 'Panoramic upper deck lounge with 3 glass-walled AC suites, custom seafood menus, and calm village canal cruising.',
    longDesc: 'Experience the pinnacle of backwater opulence. The 3 Bedroom Luxury Houseboat features an elevated panoramic upper sundeck with 360-degree views across the waters. Equipped with glass-walled bedrooms, luxury bath amenities, private music system, and customized seafood or vegetarian banquet prepared by your personal culinary chef.',
    chips: ['Luxury Choice', 'Upper Deck'],
    inclusions: [
      '3 Luxury Glass-Walled AC Master Suites',
      'Panoramic Upper Deck Lounge & Dining Area',
      'Personal Chef, Butler & Professional Captain',
      'Customized Gourmet Seafood or Vegetarian Menus',
      'High-Speed Wi-Fi & Bluetooth Audio System',
      'Fishing Gear & Canoe Village Excursion Included',
    ],
    highlights: [
      'Upper Deck with High-Top Lounge Seating',
      'Spacious for 6 to 9 Adults Comfortably',
      'Premium Sound System & Ambient Deck Lighting',
      'Sunset Anchoring at Scenic Punnamada Finishing Point',
    ],
    menu: [
      'Welcome Drink: Special Coconut & Mint Cooler',
      'Lunch: Grand Kerala Seafood Feast with Tiger Prawns, Karimeen, Rice & Accompaniments',
      'Evening: Freshly Brewed Tea/Coffee, Vegetable Cutlets & Fritters',
      'Dinner: Grilled Fish / Barbecue, Butter Chicken, Naan / Roti & Gulab Jamun',
      'Breakfast: Fluffy Dosa, Appam, Vegetable Stew & Fresh Watermelon Juice',
    ],
  },
  {
    id: 4,
    slug: '4-bedroom-royal',
    title: '4 Bedroom Royal',
    category: 'private',
    tag: 'VIP Royal',
    rating: 5.0,
    reviews: 68,
    stay: 'Overnight Stay',
    capacity: '8–14 Guests',
    bedrooms: 4,
    price: 26000,
    unit: '/ night',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
    ],
    desc: 'Grand royal flagship with 4 master suites, jacuzzi on deck, butler service, and large dining hall for big family vacations.',
    longDesc: 'Alleppey\'s most prestigious private houseboat. Designed for grand family getaways, milestone anniversaries, and corporate retreats. Featuring four expansive master bedrooms, an open deck jacuzzi, butler service, multi-course dining, and curated excursions including private shikara transfers and evening village cultural strolls.',
    chips: ['VIP Royal', 'Jacuzzi Deck'],
    inclusions: [
      '4 Grand Master Suites with Luxury Linens & AC',
      'Open-Air Jacuzzi Tub on the Sundeck',
      'Dedicated Butler Service & Private Culinary Master',
      'Multi-Course Royal Dining Feast (All 4 Meals)',
      'Spacious Grand Living Room & Conference Setup',
      'Curated Village Heritage Walk & Fishing Trip',
    ],
    highlights: [
      'Largest Vessel in Fleet — Accommodates up to 14 Guests',
      'Jacuzzi on Deck for Ultimate Relaxation',
      'Live Barbecue Station on the Deck at Sunset',
      'Full Crew of 5 Dedicated Professionals Onboard',
    ],
    menu: [
      'Welcome Drink: Tender Coconut Royale with Tropical Garnishes',
      'Lunch: Royal Kerala Sadhya with 14 dishes, Crab Curry & Karimeen Fry',
      'Evening: High Tea with Kerala Banana Fritters, Samosas & Cookies',
      'Dinner: Live Barbecue on Deck (Chicken, Prawns, Paneer), Biryani & Desserts',
      'Breakfast: Multi-choice Indian & Continental Breakfast with Fresh Juices',
    ],
  },
  {
    id: 5,
    slug: '1-bedroom-honeymoon-suite',
    title: '1 Bedroom Honeymoon',
    category: 'private',
    tag: 'Honeymoon Special',
    rating: 5.0,
    reviews: 89,
    stay: 'Overnight Stay',
    capacity: '2 Guests',
    bedrooms: 1,
    price: 9500,
    unit: '/ night',
    image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
    ],
    desc: 'Intimate honeymoon sanctuary with flower bed decoration, candlelight dinner on sundeck, and romantic sunset cruise.',
    longDesc: 'Designed exclusively for romance, our 1 Bedroom Honeymoon Suite Houseboat offers unforgettable serenity for newlyweds. Features handcrafted floral bed setup, complimentary honeymoon cake, private candlelit dinner on the open sundeck under the stars, and soothing morning cruise through the lotus-filled canals.',
    chips: ['Honeymoon Special', 'Candlelight Dinner'],
    inclusions: [
      'Floral Bed Decoration & Special Honeymoon Cake',
      'Romantic Candlelight Dinner on Front Sundeck',
      'Dedicated Private Crew & Personal Master Chef',
      'All 4 Fresh Traditional Kerala Meals Included',
      'Scenic Private Route through Quiet Village Canals',
      'Special Fruit Basket & Welcome Drinks',
    ],
    highlights: [
      '100% Private Honeymoon Cruise',
      'Candlelight Dinner with Backwater Reflections',
      'Complimentary Cake & Flower Bed Decor',
      'Flexible Cruise Schedule for Couples',
    ],
    menu: [
      'Welcome Drink: Fresh Strawberry Coconut Shake',
      'Lunch: Romantic Kerala Seafood / Veg Banquet, Karimeen Pollichathu',
      'Evening: Kerala High Tea with Pazham Pori & Hot Savories',
      'Dinner: Candlelight Dinner with Grilled Chicken / Paneer, Biryani & Cake',
      'Breakfast: Fluffy Appam with Stew, Fresh Cut Fruits & Fresh Juice',
    ],
  },
  {
    id: 6,
    slug: '5-bedroom-grand-luxury',
    title: '5 Bedroom Grand',
    category: 'private',
    tag: 'Group Getaway',
    rating: 4.9,
    reviews: 54,
    stay: 'Overnight Stay',
    capacity: '10–16 Guests',
    bedrooms: 5,
    price: 32000,
    unit: '/ night',
    image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=80&fit=crop',
    ],
    desc: 'Two-tier expansive luxury cruiser with 5 AC suites, massive upper viewing deck, conference area, and banquet dining.',
    longDesc: 'Tailor-made for large joint families, celebrations, and corporate groups. The 5 Bedroom Grand Luxury Houseboat offers two full decks of premium space. Five independent AC bedrooms with attached bathrooms, an upper party deck with 360-degree views, and a dedicated team of chefs and hospitality staff.',
    chips: ['Group Getaway', 'Upper Deck Lounge'],
    inclusions: [
      '5 Master AC Bedrooms with Attached Modern Bathrooms',
      'Spacious Upper Viewing Deck with Lounge Chairs',
      'Dedicated Captain, Crew and 2 Personal Chefs',
      'All 4 Traditional Kerala Buffet Meals Included',
      'Karaoke & Bluetooth Sound System on Deck',
      'Village Walk & Sunset Lake Cruise',
    ],
    highlights: [
      'Perfect for Groups of 10 to 16 Persons',
      'Panoramic Upper Deck for Evening Gatherings',
      'Customized Group Dining Feasts',
      'Spacious Dining Lounge with Television & Audio',
    ],
    menu: [
      'Welcome Drink: Tender Coconut & Mint Fresh Cooler',
      'Lunch: Grand Group Kerala Sadhya with Fried Fish & Chicken Roast',
      'Evening: Fresh Tea/Coffee with Onion Pakoras & Cookies',
      'Dinner: Special Kerala Porotta, Chicken Curry, Dal Tadka & Dessert',
      'Breakfast: Traditional Kerala Breakfast Buffet with Cut Fruits',
    ],
  },
  {
    id: 7,
    slug: '6-bedroom-palace-cruiser',
    title: '6 Bedroom Palace',
    category: 'private',
    tag: 'Palace Fleet',
    rating: 5.0,
    reviews: 42,
    stay: 'Overnight Stay',
    capacity: '12–20 Guests',
    bedrooms: 6,
    price: 42000,
    unit: '/ night',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=1000&q=80&fit=crop',
    ],
    desc: 'The ultimate royal floating palace with 6 luxury suites, executive boardroom, glass dining lounge, and 5-star service.',
    longDesc: 'Our crowning jewel. The 6 Bedroom Palace Cruiser is one of Alleppey\'s largest and most opulent private houseboats. Featuring six luxurious suites, an expansive enclosed glass dining hall, sundeck recliners, and personalized butler hospitality for grand family gatherings and destination parties.',
    chips: ['Palace Fleet', 'Up to 20 Guests'],
    inclusions: [
      '6 Luxurious AC En-Suite Bedrooms with Modern Amenities',
      'Grand Glass-Enclosed Dining Lounge with AC',
      'Full Crew of 6 Professionals Including 2 Master Chefs',
      'All 4 Royal Kerala Banquet Meals',
      'Live Barbecue Station on the Upper Sundeck',
      'Exclusive Sunset Cruise through Vembanad Lake',
    ],
    highlights: [
      'Accommodates up to 20 Guests in Royal Comfort',
      'Enclosed Glass Air-Conditioned Dining Hall',
      'Live Sunset Barbecue on the Upper Deck',
      'Full Crew with Butler & Concierge Service',
    ],
    menu: [
      'Welcome Drink: Tropical Royal Punch with Mint & Lime',
      'Lunch: Royal Seafood & Veg Sadhya with Prawns, Karimeen & Crab',
      'Evening: High Tea with Kerala Delicacies & French Pastries',
      'Dinner: Live Barbecue Feast with Biryani, Rotis & Ice Cream',
      'Breakfast: Extensive Multi-Cuisine Breakfast Buffet',
    ],
  },
  {
    id: 8,
    slug: 'day-cruise-delight',
    title: 'Private Day Cruiser',
    category: 'private',
    tag: 'Private Day Trip',
    rating: 4.8,
    reviews: 178,
    stay: 'Day Cruise (6 Hrs)',
    capacity: '10–35 Guests',
    bedrooms: 2,
    price: 11000,
    unit: '/ cruise',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=80&fit=crop',
    ],
    desc: 'Private 6-hour daytime backwater cruise with welcome drinks, grand Kerala lunch feast, and village canal tour.',
    longDesc: 'The perfect choice for day visitors to Alleppey. Check in at 11:30 AM, cruise through the vast Vembanad Lake and picturesque village canals, relish a sumptuous Kerala lunch prepared live on board, and conclude at 5:30 PM with evening tea and sunset views.',
    chips: ['Day Cruise', '11 AM – 5 PM'],
    inclusions: [
      '6 Hours Continuous Private Cruise (11:30 AM – 5:30 PM)',
      '2 AC Rest Bedrooms for Refreshment & Relaxation',
      'Sumptuous Traditional Kerala Sadhya Lunch with Karimeen',
      'Evening Tea & Hot Banana Fritters (Pazham Pori)',
      'Dedicated Captain, Crew & Private Chef',
      'Covering Punnamada Lake, Kuttanad & Village Canals',
    ],
    highlights: [
      'Best Option for Same-Day Alleppey Visitors',
      'Accommodates Groups up to 35 Persons for Day Outing',
      'Live Kitchen Serving Hot Fresh Meals',
      'Scenic Stops at R-Block & Paddy Field Islands',
    ],
    menu: [
      'Welcome Drink: Tender Coconut & Fresh Lime Juice',
      'Lunch: Full Kerala Sadhya Feast, Fried Karimeen Fish, Chicken Curry & Payasam',
      'Evening: Fresh Hot Tea / Coffee with Crispy Pazham Pori',
    ],
  },
  // --- SHARING HOUSEBOATS CATEGORY ---
  {
    id: 9,
    slug: '1-bedroom-sharing',
    title: '1 Bedroom Sharing Deluxe',
    category: 'sharing',
    tag: 'Best Budget',
    rating: 4.8,
    reviews: 156,
    stay: 'Overnight Stay',
    capacity: '2 Guests (1 Room)',
    bedrooms: 1,
    price: 4500,
    unit: '/ room',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
    ],
    desc: 'Private air-conditioned bedroom with attached bathroom on a luxury 4-bedroom sharing cruiser. Includes all 4 meals and shared open sundeck.',
    longDesc: 'Enjoy the authentic Kerala houseboat experience at an affordable per-room price. You receive your own private AC bedroom with ensuite bathroom, key lock, and complete privacy, while sharing the spacious front sundeck, dining lounge, and cruise views with fellow travelers.',
    chips: ['Sharing Cruise', 'Budget Friendly'],
    inclusions: [
      'Private AC Bedroom with Attached Bathroom',
      'All 4 Fresh Kerala Meals Cooked by Onboard Chef',
      'Shared Open Sundeck & Dining Lounge Access',
      'Overnight Cruise on Punnamada & Vembanad Lake',
      'Evening Village Walk & Sunset Stop',
    ],
    highlights: [
      'Most Economical Houseboat Option in Alleppey',
      '100% Private Bedroom with Lock & Key',
      'Delicious Kerala Sadhya & Fresh Karimeen Included',
      'Ideal for Couples, Solo Explorers & Budget Travelers',
    ],
    menu: [
      'Welcome Drink: Fresh Tender Coconut Water',
      'Lunch: Kerala Red Rice, Fried Karimeen Fish, Sambar, Thoran & Payasam',
      'Evening: Tea / Coffee with Banana Fritters',
      'Dinner: Rotis / Rice, Chicken Roast, Dal & Salad',
      'Breakfast: Appam with Vegetable / Egg Stew, Fruits',
    ],
  },
  {
    id: 10,
    slug: '2-bedroom-sharing',
    title: '2 Bedroom Sharing Suite',
    category: 'sharing',
    tag: 'Family Sharing',
    rating: 4.9,
    reviews: 98,
    stay: 'Overnight Stay',
    capacity: '4–5 Guests (2 Rooms)',
    bedrooms: 2,
    price: 8500,
    unit: '/ 2 rooms',
    image: 'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1614544048536-0d28caf77f41?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=1000&q=80&fit=crop',
    ],
    desc: 'Two private adjacent AC bedrooms on a premium 5-bedroom sharing vessel. Perfect for small families or two couples traveling together.',
    longDesc: 'Book two private adjacent AC bedrooms on our premium sharing fleet. Experience luxury backwater cruising with your family or friends without chartering an entire vessel. Includes personalized dining, clean linen, and full sundeck access.',
    chips: ['Family Sharing', '2 Private Rooms'],
    inclusions: [
      '2 Private Adjacent AC Bedrooms with En-Suite Bathrooms',
      'All 4 Traditional Kerala Buffet Meals Included',
      'Upper Deck & Front Sundeck Lounge Access',
      'Certified Vessel with Complete Safety Lifejackets',
      'Sunset Docking & Canal Village Stroll',
    ],
    highlights: [
      'Great Value for 4 to 5 Family Members',
      'Private Rooms with Independent Air Conditioning',
      'Shared Upper Deck with 360-degree Lake Views',
      'Authentic Live Boat Kitchen Experience',
    ],
    menu: [
      'Welcome Drink: Fresh Lime Juice / Coconut Water',
      'Lunch: Kerala Feast with Karimeen Fish Fry, Chicken & Veggies',
      'Evening: Hot Kerala Tea / Coffee with Hot Pakoras',
      'Dinner: Chapatis, Chicken Masala, Dal Fry & Sweet Dish',
      'Breakfast: Puttu & Kadala Curry or Dosa with Sambar',
    ],
  },
  {
    id: 11,
    slug: 'sharing-honeymoon-room',
    title: 'Sharing Honeymoon Suite',
    category: 'sharing',
    tag: 'Couple Sharing',
    rating: 5.0,
    reviews: 74,
    stay: 'Overnight Stay',
    capacity: '2 Guests',
    bedrooms: 1,
    price: 5500,
    unit: '/ couple',
    image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop',
    ],
    desc: 'Upper-deck master suite on a sharing luxury cruiser with panoramic water views, floral bed decor, and private candlelit dining table.',
    longDesc: 'Romantic luxury made affordable. Book the premium master room on the upper deck of a multi-bedroom luxury cruiser. Features private upper sundeck seating, candlelit dining table reserved exclusively for your couple, and flower bed decor.',
    chips: ['Couple Sharing', 'Upper Deck Suite'],
    inclusions: [
      'Private Upper Deck AC Bedroom with Glass Water Views',
      'Floral Bed Decoration & Welcome Drinks',
      'Reserved Private Candlelit Dinner Table on Sundeck',
      'All 4 Fresh Kerala Meals Cooked Live',
      'Vembanad Sunset Cruise & Morning Fog Canal Tour',
    ],
    highlights: [
      'Budget Honeymoon with Premium Upper Deck Room',
      'Private Candlelit Table for Couple',
      'Glass-Walled Bedroom Facing the Lake',
      'Zero Noise Sharing Layout with Sound Insulation',
    ],
    menu: [
      'Welcome Drink: Tropical Strawberry Coconut Shake',
      'Lunch: Kerala Seafood Feast with Karimeen Pollichathu',
      'Evening: Hot Tea & Fresh Pazham Pori Fritters',
      'Dinner: Special Candlelight Dinner with Chicken Curry & Biryani',
      'Breakfast: Warm Kerala Appam with Vegetable Stew & Fresh Juice',
    ],
  },
  {
    id: 12,
    slug: 'sharing-day-cruise',
    title: 'Sharing Day Cruise (Per Seat)',
    category: 'sharing',
    tag: 'Day Cruise Seat',
    rating: 4.8,
    reviews: 210,
    stay: 'Day Cruise (11 AM – 5 PM)',
    capacity: 'Per Person Seat',
    bedrooms: 1,
    price: 1500,
    unit: '/ person',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1000&q=80&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1000&q=80&fit=crop',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=80&fit=crop',
    ],
    desc: 'Affordable individual ticket for a 6-hour daytime cruise. Enjoy Vembanad Lake, authentic banana-leaf Kerala lunch, and evening tea.',
    longDesc: 'The most popular budget option for day travelers in Alleppey. Book single or group seats on our grand day cruise houseboat. Includes 6 hours of scenic cruising, unlimited Kerala buffet lunch, and afternoon tea.',
    chips: ['Day Trip', 'Per Person Seat'],
    inclusions: [
      '6 Hours Continuous Day Cruise (11:30 AM to 5:30 PM)',
      'Traditional Kerala Banana Leaf Sadhya with Fish Fry',
      'Welcome Tender Coconut & Evening Tea with Snack',
      'Cruising Punnamada Lake, Kuttanad & Village Canals',
      'Life Jackets & Marine Safety Compliance',
    ],
    highlights: [
      'Affordable Per-Person Ticket Booking',
      'Great for Solo Travelers, Friends & Backpackers',
      'Full 6 Hours on the Backwaters',
      'Live Kitchen with Authentic Karimeen Fish',
    ],
    menu: [
      'Welcome Drink: Fresh Tender Coconut Water',
      'Lunch: Authentic Kerala Sadhya on Banana Leaf with Karimeen Fry',
      'Evening: Hot Tea / Coffee with Crispy Pazham Pori',
    ],
  },
];
