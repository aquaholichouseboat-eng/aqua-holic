import { defineType, defineField, defineArrayMember } from 'sanity';
import { HomeIcon } from '@sanity/icons';

export default defineType({
  name: 'product',
  title: 'Houseboats Fleet & Details',
  type: 'document',
  icon: HomeIcon,
  fieldsets: [
    { name: 'basic', title: '1. Basic Information & Pricing', options: { collapsible: true, collapsed: false } },
    { name: 'capacity', title: '2. Capacity, Bathrooms & AC', options: { collapsible: true, collapsed: false } },
    { name: 'cruises', title: '3. Cruise Types, Schedules & Pricing', options: { collapsible: true, collapsed: false } },
    { name: 'content', title: '4. Description, Spaces & Vessel Details', options: { collapsible: true, collapsed: false } },
    { name: 'media', title: '5. Featured Image, Photo Gallery & Videos', options: { collapsible: true, collapsed: false } },
    { name: 'route', title: '6. Cruise Route & Itinerary Timeline', options: { collapsible: true, collapsed: true } },
    { name: 'features', title: '7. Amenities, Inclusions & Highlights', options: { collapsible: true, collapsed: true } },
    { name: 'food', title: '8. Food Menu (Veg & Non-Veg)', options: { collapsible: true, collapsed: true } },
    { name: 'activities', title: '9. Optional Backwater Activities', options: { collapsible: true, collapsed: true } },
    { name: 'policies', title: '10. Policies & Important Information', options: { collapsible: true, collapsed: true } },
    { name: 'faqs', title: '11. Houseboat FAQs', options: { collapsible: true, collapsed: true } },
    { name: 'meta', title: '12. Ratings & Admin Settings', options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    // --- 1. BASIC INFORMATION ---
    defineField({
      name: 'category',
      title: 'Houseboat Category',
      type: 'string',
      fieldset: 'basic',
      initialValue: 'private',
      options: {
        list: [
          { title: 'Private Houseboat (Exclusive Charter)', value: 'private' },
          { title: 'Sharing Houseboat (Per-Room / Budget)', value: 'sharing' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.warning('Selecting a category (Private or Sharing) is recommended'),
      description: 'Select whether this vessel is a Private Houseboat or a Sharing Houseboat',
    }),
    defineField({
      name: 'title',
      title: 'Houseboat Name',
      type: 'string',
      fieldset: 'basic',
      description: 'e.g. 1 Bedroom Deluxe, 2 Bedroom Premium, 3 Bedroom Luxury',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      fieldset: 'basic',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tag',
      title: 'Card Badge Tag',
      type: 'string',
      fieldset: 'basic',
      description: 'e.g. Top Rated, Most Popular, Best Value, Luxury Heritage',
    }),
    defineField({
      name: 'location',
      title: 'Primary Location',
      type: 'string',
      fieldset: 'basic',
      initialValue: 'Alleppey / Alappuzha Backwaters',
    }),
    defineField({
      name: 'price',
      title: 'Starting Price in INR (₹)',
      type: 'number',
      fieldset: 'basic',
      validation: (Rule) => Rule.min(0),
      description: 'Default starting price if Overnight Price is not set. Leave blank or 0 if Price on Request.',
    }),
    defineField({
      name: 'overnightPrice',
      title: 'Overnight Stay Price in INR (₹)',
      type: 'number',
      fieldset: 'basic',
      validation: (Rule) => Rule.min(0),
      description: 'Separate price for Overnight Stay (e.g. 12000). Falls back to Starting Price if left blank.',
    }),
    defineField({
      name: 'overnightTiming',
      title: 'Overnight Stay Timing (Optional)',
      type: 'string',
      fieldset: 'basic',
      description: 'e.g. 12:00 PM – 9:00 AM or 1:30 PM – 8:30 AM',
    }),
    defineField({
      name: 'dayCruisePrice',
      title: 'Day Cruise Price in INR (₹)',
      type: 'number',
      fieldset: 'basic',
      validation: (Rule) => Rule.min(0),
      description: 'Separate price for Day Cruise (e.g. 8000). When set, Day Cruise appears as a selectable button.',
    }),
    defineField({
      name: 'dayCruiseTiming',
      title: 'Day Cruise Timing (Optional)',
      type: 'string',
      fieldset: 'basic',
      description: 'e.g. 11:00 AM – 5:00 PM or 12 pm to 5pm',
    }),
    defineField({
      name: 'unit',
      title: 'Pricing Unit',
      type: 'string',
      fieldset: 'basic',
      initialValue: '/ night',
      description: 'e.g. / night, / day cruise, / room',
    }),

    // --- 2. CAPACITY, BATHROOMS & AC ---
    defineField({
      name: 'bedrooms',
      title: 'Number of Bedrooms',
      type: 'number',
      fieldset: 'capacity',
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'bathrooms',
      title: 'Attached Bathrooms',
      type: 'number',
      fieldset: 'capacity',
      validation: (Rule) => Rule.min(0),
      description: 'Number of en-suite attached bathrooms.',
    }),
    defineField({
      name: 'capacity',
      title: 'Guest Capacity Label',
      type: 'string',
      fieldset: 'capacity',
      description: 'e.g. 2–3 Guests, 4–6 Guests, 8–12 Guests',
    }),
    defineField({
      name: 'maxGuests',
      title: 'Maximum Guest Limit (Numeric)',
      type: 'number',
      fieldset: 'capacity',
      validation: (Rule) => Rule.min(1),
      description: 'Used to validate guest count in the WhatsApp booking form.',
    }),
    defineField({
      name: 'baseGuests',
      title: 'Base Included Guests (Optional)',
      type: 'number',
      fieldset: 'capacity',
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: 'stay',
      title: 'Default Cruise Stay Label',
      type: 'string',
      fieldset: 'capacity',
      initialValue: 'Overnight Stay',
      options: {
        list: [
          { title: 'Overnight Stay', value: 'Overnight Stay' },
          { title: 'Day Cruise', value: 'Day Cruise' },
          { title: '24 Hours', value: '24 Hours' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'acDetails',
      title: 'Air-Conditioning Configuration',
      type: 'object',
      fieldset: 'capacity',
      fields: [
        defineField({
          name: 'availabilityType',
          title: 'AC Type',
          type: 'string',
          options: {
            list: [
              { title: 'Scheduled Bedroom AC (e.g. 9 PM – 6 AM)', value: 'scheduled' },
              { title: 'Full-Time AC Included', value: 'fullTime' },
              { title: 'Full-Time AC Available as Add-on', value: 'upgradeable' },
            ],
          },
        }),
        defineField({
          name: 'timingText',
          title: 'AC Timing Description',
          type: 'string',
          description: 'e.g. Bedroom AC operates from 9:00 PM to 6:00 AM',
        }),
        defineField({
          name: 'fullTimeAcAvailable',
          title: 'Allow Full-Time AC Request in Booking Form',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'fullTimeAcCharge',
          title: 'Full-Time AC Upgrade Charge (INR ₹ / night, optional)',
          type: 'number',
          validation: (Rule) => Rule.min(0),
        }),
      ],
    }),

    // --- 3. CRUISE TYPES, SCHEDULES & AVAILABILITY ---
    defineField({
      name: 'cruisePackages',
      title: 'Supported Cruise Packages',
      type: 'array',
      fieldset: 'cruises',
      description: 'Configure Overnight Cruise, Day Cruise, and/or Night Stay individually. Only enabled packages can be booked.',
      of: [defineArrayMember({ type: 'cruisePackage' })],
    }),
    defineField({
      name: 'bookingRestrictions',
      title: 'Availability & Booking Instructions',
      type: 'object',
      fieldset: 'cruises',
      fields: [
        defineField({
          name: 'blackoutDates',
          title: 'Unavailable / Blackout Dates',
          type: 'array',
          of: [defineArrayMember({ type: 'date' })],
          description: 'Optional dates unavailable for booking.',
        }),
        defineField({
          name: 'bookingNotice',
          title: 'Availability / Advance Booking Note',
          type: 'string',
          description: 'e.g. Minimum 24 hours advance notice recommended during peak season.',
        }),
      ],
    }),

    // --- 4. DESCRIPTION & VESSEL DETAILS ---
    defineField({
      name: 'desc',
      title: 'Short Card Summary Description',
      type: 'text',
      rows: 3,
      fieldset: 'content',
      description: 'Displayed on the houseboat card preview',
      validation: (Rule) => Rule.warning('Card summary is recommended'),
    }),
    defineField({
      name: 'longDesc',
      title: 'Detailed Overview & Vessel Story',
      type: 'text',
      rows: 6,
      fieldset: 'content',
      description: 'Displayed in the "About This Houseboat" section of the details page',
    }),
    defineField({
      name: 'vesselDetails',
      title: 'Vessel Spaces & Suitability',
      type: 'object',
      fieldset: 'content',
      fields: [
        defineField({
          name: 'livingArea',
          title: 'Living Area Description',
          type: 'string',
          description: 'e.g. Open-front wooden lounge with panoramic lake seating',
        }),
        defineField({
          name: 'diningArea',
          title: 'Dining Area Description',
          type: 'string',
          description: 'e.g. Dedicated indoor dining area overlooking the canal',
        }),
        defineField({
          name: 'upperDeck',
          title: 'Upper Deck / Sundeck Details',
          type: 'string',
          description: 'e.g. Upper viewing deck with cushioned lounge chairs',
        }),
        defineField({
          name: 'suitableFor',
          title: 'Suitable Guest Types',
          type: 'array',
          of: [defineArrayMember({ type: 'string' })],
          description: 'e.g. Couples, Honeymooners, Small Families, Corporate Groups',
        }),
        defineField({
          name: 'specialFacilities',
          title: 'Special Facilities',
          type: 'array',
          of: [defineArrayMember({ type: 'string' })],
          description: 'e.g. Honeymoon floral decor on request, Fishing rods, Bluetooth music system',
        }),
      ],
    }),

    // --- 5. MEDIA ---
    defineField({
      name: 'image',
      title: 'Featured Cover Image',
      type: 'image',
      fieldset: 'media',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string', title: 'Alt text' }],
      validation: (Rule) => Rule.warning('Cover image is recommended. If left empty, website will display fallback photo.'),
    }),
    defineField({
      name: 'gallery',
      title: 'Vessel Photo Gallery',
      type: 'array',
      fieldset: 'media',
      description: 'Photos displayed on the houseboat details view gallery slider and lightbox',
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
      title: 'Vessel Video Gallery',
      type: 'array',
      fieldset: 'media',
      description: 'Optional walkthrough or aerial videos of this houseboat',
      of: [defineArrayMember({ type: 'videoItem' })],
    }),

    // --- 6. ROUTE & ITINERARY ---
    defineField({
      name: 'boardingLocation',
      title: 'Boarding Location / Jetty',
      type: 'string',
      fieldset: 'route',
      description: 'e.g. Punnamada Finishing Point Jetty, Alleppey',
    }),
    defineField({
      name: 'returnLocation',
      title: 'Return / Drop-off Location',
      type: 'string',
      fieldset: 'route',
      description: 'e.g. Punnamada Finishing Point Jetty, Alleppey',
    }),
    defineField({
      name: 'routeSummary',
      title: 'Backwater Route Summary',
      type: 'text',
      rows: 3,
      fieldset: 'route',
      description: 'High-level route overview (e.g. Punnamada Lake -> Vembanad Lake -> R-Block -> Kuttanad Canals).',
    }),
    defineField({
      name: 'routeSchedule',
      title: 'Cruise Route & Schedule Timeline',
      type: 'array',
      fieldset: 'route',
      of: [defineArrayMember({ type: 'routeStop' })],
    }),

    // --- 7. FEATURES & INCLUSIONS ---
    defineField({
      name: 'chips',
      title: 'Card Badge Pills / Tags',
      type: 'array',
      fieldset: 'features',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Quick pills shown on card (e.g. Top Rated, Overnight stay, 2–3 Guests)',
    }),
    defineField({
      name: 'amenities',
      title: 'Houseboat Amenities List',
      type: 'array',
      fieldset: 'features',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Amenities onboard (e.g. En-suite Bathroom, Fresh Towels, Life Jackets, Power Backup)',
    }),
    defineField({
      name: 'inclusions',
      title: 'Package Inclusions (Checklist)',
      type: 'array',
      fieldset: 'features',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Items shown under "What\'s Included in This Cruise" on the details page',
    }),
    defineField({
      name: 'highlights',
      title: 'Vessel Key Highlights',
      type: 'array',
      fieldset: 'features',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Key bullet points shown under "Key Vessel Highlights"',
    }),

    // --- 8. FOOD MENU ---
    defineField({
      name: 'foodMenuDetailed',
      title: 'Structured Food Menu (With Images, Veg & Non-Veg)',
      type: 'array',
      fieldset: 'food',
      description: 'Rich course-by-course menu with photos, veg/non-veg options, and cruise applicability.',
      of: [defineArrayMember({ type: 'foodCourse' })],
    }),
    defineField({
      name: 'foodNotes',
      title: 'Dietary & Food Customization Note',
      type: 'text',
      rows: 2,
      fieldset: 'food',
      description: 'e.g. Vegetarian, Jain, or spice-adjusted meals available when requested during booking.',
    }),
    defineField({
      name: 'menu',
      title: 'Legacy Text Food Menu (Fallback)',
      type: 'array',
      fieldset: 'food',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Simple course strings used if Structured Food Menu is not configured.',
    }),

    // --- 9. OPTIONAL ACTIVITIES ---
    defineField({
      name: 'optionalActivities',
      title: 'Optional Add-on Activities & Experiences',
      type: 'array',
      fieldset: 'activities',
      description: 'Configure optional experiences guests can add to their enquiry (Shikara, Speedboat, Kayaking, Village Walk, etc.).',
      of: [defineArrayMember({ type: 'optionalActivityItem' })],
    }),

    // --- 10. POLICIES & IMPORTANT INFORMATION ---
    defineField({
      name: 'policies',
      title: 'Verified Vessel Policies & Rules',
      type: 'object',
      fieldset: 'policies',
      description: 'Only filled fields are displayed to guests. Leave unverified policies blank.',
      fields: [
        defineField({ name: 'checkInOutRules', title: 'Check-in & Check-out Rules', type: 'text', rows: 2 }),
        defineField({ name: 'additionalGuestPolicy', title: 'Additional Guest Policy & Charges', type: 'text', rows: 2 }),
        defineField({ name: 'childrenPolicy', title: 'Children Policy', type: 'text', rows: 2 }),
        defineField({ name: 'foodPolicy', title: 'Food & Alcohol Policy', type: 'text', rows: 2 }),
        defineField({ name: 'cruiseSafetyInfo', title: 'Cruise Safety Information', type: 'text', rows: 2 }),
        defineField({ name: 'cancellationPolicy', title: 'Cancellation Policy', type: 'text', rows: 2 }),
        defineField({ name: 'seasonalPricingInfo', title: 'Seasonal Pricing Information', type: 'text', rows: 2 }),
        defineField({ name: 'bookingInstructions', title: 'Booking Instructions', type: 'text', rows: 2 }),
      ],
    }),

    // --- 11. FAQs ---
    defineField({
      name: 'faqs',
      title: 'Houseboat Specific FAQs',
      type: 'array',
      fieldset: 'faqs',
      description: 'Leave empty to automatically display the global AquaHolic FAQs.',
      of: [defineArrayMember({ type: 'houseboatFaq' })],
    }),

    // --- 12. ADMIN & METADATA ---
    defineField({
      name: 'rating',
      title: 'Guest Star Rating (e.g. 4.8)',
      type: 'number',
      fieldset: 'meta',
      description: 'Only shown if a rating greater than 0 is entered.',
    }),
    defineField({
      name: 'reviews',
      title: 'Review Count (e.g. 142)',
      type: 'number',
      fieldset: 'meta',
      description: 'Only shown if a count greater than 0 is entered.',
    }),
    defineField({
      name: 'featured',
      title: 'Featured on Homepage',
      type: 'boolean',
      fieldset: 'meta',
      initialValue: true,
    }),
    defineField({
      name: 'order',
      title: 'Display Sequence Order',
      type: 'number',
      fieldset: 'meta',
      initialValue: 0,
    }),
  ],
  preview: {
    select: {
      title: 'title',
      category: 'category',
      capacity: 'capacity',
      price: 'price',
      media: 'image',
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    prepare({ title, category, capacity, price, media }: any) {
      const catLabel = category === 'sharing' ? 'Sharing Houseboat' : 'Private Houseboat';
      const priceText = price ? ` · ₹${price.toLocaleString('en-IN')}` : '';
      const capText = capacity ? ` · ${capacity}` : '';
      return {
        title,
        subtitle: `[${catLabel}]${capText}${priceText}`,
        media,
      };
    },
  },
});
