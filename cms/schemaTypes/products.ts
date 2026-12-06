import { defineType, defineField, defineArrayMember } from 'sanity';
import { HomeIcon } from '@sanity/icons';

export default defineType({
  name: 'product',
  title: 'Houseboats',
  type: 'document',
  icon: HomeIcon,
  orderings: [
    {
      title: 'Website Display Order (1, 2, 3...)',
      name: 'displayOrderAsc',
      by: [
        { field: 'order', direction: 'asc' },
        { field: '_createdAt', direction: 'asc' },
      ],
    },
  ],
  fields: [
    // Website Display Order
    defineField({
      name: 'order',
      title: 'Website Display Order (1, 2, 3, 4, 5...)',
      type: 'number',
      description: 'Set display order on the website: 1 shows first, 2 second, 3 third, etc.',
      initialValue: 1,
      validation: (Rule) => Rule.min(1).integer(),
    }),

    // 1. Private or Sharing
    defineField({
      name: 'category',
      title: 'Private or Sharing',
      type: 'string',
      initialValue: 'private',
      options: {
        list: [
          { title: 'Private Houseboat', value: 'private' },
          { title: 'Sharing Houseboat', value: 'sharing' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),

    // 2. Houseboat Name & Slug
    defineField({
      name: 'title',
      title: 'Houseboat Name',
      type: 'string',
      description: 'e.g. 1 Bedroom Deluxe, 2 Bedroom Premium',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),

    // 3. Images and Video
    defineField({
      name: 'image',
      title: 'Main Image',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string', title: 'Alt text' }],
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery Images',
      type: 'array',
      description: 'Upload multiple images and drag to reorder.',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [{ name: 'alt', type: 'string', title: 'Alt text' }],
        }),
      ],
    }),
    defineField({
      name: 'videos',
      title: 'Videos',
      type: 'array',
      of: [defineArrayMember({ type: 'videoItem' })],
    }),

    // 4. Separate Prices for Overnight and Day Cruise
    defineField({
      name: 'overnightPrice',
      title: 'Overnight Price (₹)',
      type: 'number',
      validation: (Rule) => Rule.min(0),
      description: 'Price shown on webpage for Overnight Stay.',
    }),
    defineField({
      name: 'overnightTiming',
      title: 'Overnight Timing',
      type: 'string',
      description: 'e.g. 12:00 PM – 9:00 AM',
    }),
    defineField({
      name: 'dayCruisePrice',
      title: 'Day Cruise Price (₹)',
      type: 'number',
      validation: (Rule) => Rule.min(0),
      description: 'Price shown on webpage for Day Cruise.',
    }),
    defineField({
      name: 'dayCruiseTiming',
      title: 'Day Cruise Timing',
      type: 'string',
      description: 'e.g. 11:00 AM – 5:00 PM',
    }),
    defineField({
      name: 'fullTimeAcPrice',
      title: 'Full-Time AC Price (₹)',
      type: 'number',
      validation: (Rule) => Rule.min(0),
      description: 'Extra charge in ₹ added when guest clicks FULL AC on the website.',
    }),

    // 5. Guest Capacity and Bedrooms
    defineField({
      name: 'bedrooms',
      title: 'Bedrooms',
      type: 'number',
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'minGuests',
      title: 'Minimum Guests',
      type: 'number',
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: 'maxGuests',
      title: 'Maximum Guests',
      type: 'number',
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: 'capacity',
      title: 'Guest Capacity Label',
      type: 'string',
      description: 'e.g. 2–3 Guests, 4–6 Guests',
    }),

    // 6. Overnight Route (1 to N) & Food Details
    defineField({
      name: 'routeSchedule',
      title: 'Overnight Route (1 to N)',
      type: 'array',
      description: 'Add route stops 1 to N for Overnight Stay. Shown with numbered dots (1, 2, 3...) when Overnight is selected.',
      of: [defineArrayMember({ type: 'routeStop' })],
    }),
    defineField({
      name: 'foodMenuDetailed',
      title: 'Overnight Food Details & Timing',
      type: 'array',
      description: 'Add meal timing and food details for Overnight Stay.',
      of: [defineArrayMember({ type: 'foodCourse' })],
    }),

    // 7. Day Cruise Route (1 to N) & Food Details
    defineField({
      name: 'dayCruiseRouteSchedule',
      title: 'Day Cruise Route (1 to N)',
      type: 'array',
      description: 'Add route stops 1 to N for Day Cruise. Shown with numbered dots (1, 2, 3...) when Day Cruise is selected.',
      of: [defineArrayMember({ type: 'routeStop' })],
    }),
    defineField({
      name: 'dayCruiseFoodMenu',
      title: 'Day Cruise Food Details & Timing',
      type: 'array',
      description: 'Add meal timing and food details for Day Cruise.',
      of: [defineArrayMember({ type: 'foodCourse' })],
    }),

    // --- HIDDEN LEGACY FIELDS (kept for existing document compatibility only) ---
    defineField({ name: 'tag', title: 'Tag', type: 'string', hidden: true }),
    defineField({ name: 'rating', title: 'Star Rating', type: 'number', hidden: true }),
    defineField({ name: 'reviews', title: 'Number of Reviews', type: 'number', hidden: true }),
    defineField({ name: 'location', title: 'Primary Location', type: 'string', hidden: true }),
    defineField({ name: 'price', title: 'Fallback Starting Price', type: 'number', hidden: true }),
    defineField({ name: 'unit', title: 'Pricing Unit', type: 'string', hidden: true }),
    defineField({ name: 'cruisePackages', title: 'Cruise Packages', type: 'array', hidden: true, of: [defineArrayMember({ type: 'cruisePackage' })] }),
    defineField({
      name: 'bookingRestrictions',
      title: 'Booking Restrictions',
      type: 'object',
      hidden: true,
      fields: [
        defineField({ name: 'blackoutDates', title: 'Blackout Dates', type: 'array', of: [defineArrayMember({ type: 'date' })] }),
        defineField({ name: 'bookingNotice', title: 'Booking Note', type: 'string' }),
      ],
    }),
    defineField({ name: 'bedroomType', title: 'Bedroom Type', type: 'string', hidden: true }),
    defineField({ name: 'baseGuests', title: 'Base Guests', type: 'number', hidden: true }),
    defineField({ name: 'bathrooms', title: 'Attached Bathrooms', type: 'number', hidden: true }),
    defineField({ name: 'stay', title: 'Default Stay Label', type: 'string', hidden: true }),
    defineField({
      name: 'acDetails',
      title: 'AC Details',
      type: 'object',
      hidden: true,
      fields: [
        defineField({ name: 'availabilityType', title: 'AC Type', type: 'string' }),
        defineField({ name: 'timingText', title: 'AC Timing', type: 'string' }),
        defineField({ name: 'fullTimeAcAvailable', title: 'Full Time AC', type: 'boolean' }),
        defineField({ name: 'fullTimeAcCharge', title: 'Full Time AC Charge', type: 'number' }),
      ],
    }),
    defineField({ name: 'boardingLocation', title: 'Boarding Location', type: 'string', hidden: true }),
    defineField({ name: 'returnLocation', title: 'Return Location', type: 'string', hidden: true }),
    defineField({ name: 'routeSummary', title: 'Route Summary', type: 'text', rows: 2, hidden: true }),
    defineField({ name: 'foodNotes', title: 'Food Note', type: 'text', rows: 2, hidden: true }),
    defineField({ name: 'menu', title: 'Legacy Text Food Menu', type: 'array', hidden: true, of: [defineArrayMember({ type: 'string' })] }),
    defineField({ name: 'desc', title: 'Short Summary', type: 'text', rows: 3, hidden: true }),
    defineField({ name: 'longDesc', title: 'About Description', type: 'text', rows: 5, hidden: true }),
    defineField({ name: 'highlights', title: 'Highlights', type: 'array', of: [defineArrayMember({ type: 'string' })], hidden: true }),
    defineField({ name: 'facilitiesDetailed', title: 'Facilities', type: 'array', of: [defineArrayMember({ type: 'facilityItem' })], hidden: true }),
    defineField({ name: 'inclusions', title: 'Inclusions', type: 'array', of: [defineArrayMember({ type: 'string' })], hidden: true }),
    defineField({ name: 'amenities', title: 'Amenities', type: 'array', of: [defineArrayMember({ type: 'string' })], hidden: true }),
    defineField({
      name: 'vesselDetails',
      title: 'Vessel Details',
      type: 'object',
      hidden: true,
      fields: [
        defineField({ name: 'livingArea', title: 'Living Area', type: 'string' }),
        defineField({ name: 'diningArea', title: 'Dining Area', type: 'string' }),
        defineField({ name: 'upperDeck', title: 'Upper Deck', type: 'string' }),
        defineField({ name: 'suitableFor', title: 'Suitable For', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
        defineField({ name: 'specialFacilities', title: 'Special Facilities', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
      ],
    }),
    defineField({
      name: 'policies',
      title: 'Policies',
      type: 'object',
      hidden: true,
      fields: [
        defineField({ name: 'checkInOutRules', title: 'Check-in Rules', type: 'text', rows: 2 }),
        defineField({ name: 'additionalGuestPolicy', title: 'Additional Guest Policy', type: 'text', rows: 2 }),
        defineField({ name: 'childrenPolicy', title: 'Children Policy', type: 'text', rows: 2 }),
        defineField({ name: 'foodPolicy', title: 'Food Policy', type: 'text', rows: 2 }),
        defineField({ name: 'cruiseSafetyInfo', title: 'Safety Info', type: 'text', rows: 2 }),
        defineField({ name: 'cancellationPolicy', title: 'Cancellation Policy', type: 'text', rows: 2 }),
        defineField({ name: 'seasonalPricingInfo', title: 'Seasonal Pricing', type: 'text', rows: 2 }),
        defineField({ name: 'bookingInstructions', title: 'Booking Instructions', type: 'text', rows: 2 }),
      ],
    }),
    defineField({ name: 'chips', title: 'Chips', type: 'array', of: [defineArrayMember({ type: 'string' })], hidden: true }),
    defineField({ name: 'optionalActivities', title: 'Optional Activities', type: 'array', of: [defineArrayMember({ type: 'optionalActivityItem' })], hidden: true }),
    defineField({ name: 'faqs', title: 'FAQs', type: 'array', of: [defineArrayMember({ type: 'houseboatFaq' })], hidden: true }),
    defineField({ name: 'featured', title: 'Featured', type: 'boolean', initialValue: true, hidden: true }),
  ],
  preview: {
    select: {
      title: 'title',
      order: 'order',
      category: 'category',
      capacity: 'capacity',
      price: 'price',
      overnightPrice: 'overnightPrice',
      media: 'image',
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    prepare({ title, order, category, capacity, price, overnightPrice, media }: any) {
      const catLabel = category === 'sharing' ? 'Sharing Houseboat' : 'Private Houseboat';
      const orderPrefix = typeof order === 'number' && order > 0 ? `#${order} · ` : '';
      const displayPrice = overnightPrice || price;
      const priceText = displayPrice ? ` · ₹${displayPrice.toLocaleString('en-IN')}` : '';
      const capText = capacity ? ` · ${capacity}` : '';
      return {
        title: title || 'Houseboat',
        subtitle: `${orderPrefix}[${catLabel}]${capText}${priceText}`,
        media,
      };
    },
  },
});
