import { defineType, defineField, defineArrayMember } from 'sanity';
import { CalendarIcon } from '@sanity/icons';

export default defineType({
  name: 'cruisePackage',
  title: 'Cruise Package Option',
  type: 'object',
  icon: CalendarIcon,
  fields: [
    defineField({
      name: 'cruiseType',
      title: 'Cruise Type',
      type: 'string',
      options: {
        list: [
          { title: 'Overnight Cruise', value: 'overnight' },
          { title: 'Day Cruise', value: 'dayCruise' },
          { title: 'Night Stay', value: 'nightStay' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'enabled',
      title: 'Available on This Houseboat',
      type: 'boolean',
      initialValue: true,
      description: 'Turn off if this houseboat does not support this cruise type.',
    }),
    defineField({
      name: 'title',
      title: 'Custom Cruise Title (Optional)',
      type: 'string',
      description: 'Overrides the default cruise name if needed (e.g. "Private Overnight Cruise").',
    }),
    defineField({
      name: 'description',
      title: 'Cruise Description',
      type: 'text',
      rows: 3,
      description: 'Describe what guests experience during this cruise option.',
    }),
    defineField({
      name: 'checkInTime',
      title: 'Start Time (Check-in / Boarding)',
      type: 'string',
      description: 'e.g. 12:00 PM (Overnight) or 11:00 AM (Day Cruise)',
    }),
    defineField({
      name: 'checkOutTime',
      title: 'End Time (Check-out / Return)',
      type: 'string',
      description: 'e.g. 9:00 AM Next Day or 5:00 PM',
    }),
    defineField({
      name: 'duration',
      title: 'Duration',
      type: 'string',
      description: 'e.g. 21 Hours, 6 Hours, 15 Hours',
    }),
    defineField({
      name: 'price',
      title: 'Price (₹)',
      type: 'number',
      description: 'Leave blank to show "Price on Request" for this cruise option.',
      validation: (Rule) => Rule.min(0),
    }),
    defineField({
      name: 'priceUnit',
      title: 'Price Unit',
      type: 'string',
      description: 'e.g. / cruise, / night, / stay, / person',
    }),
    defineField({
      name: 'acType',
      title: 'AC Type',
      type: 'string',
      options: {
        list: [
          { title: 'Full AC', value: 'Full AC' },
          { title: 'Bedroom AC', value: 'Bedroom AC' },
          { title: 'No AC', value: 'No AC' },
        ],
        layout: 'radio',
      },
      description: 'Select the air-conditioning level included in this cruise package.',
    }),
    defineField({
      name: 'maxGuests',
      title: 'Maximum Guest Capacity',
      type: 'number',
      validation: (Rule) => Rule.min(1),
      description: 'Maximum guests allowed for this cruise option (optional override).',
    }),
    defineField({
      name: 'extraGuestCharge',
      title: 'Extra Guest Charge (INR ₹ per person, optional)',
      type: 'number',
      validation: (Rule) => Rule.min(0),
    }),
    defineField({
      name: 'includedMeals',
      title: 'Included Meals',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Only list meals genuinely included in this cruise (e.g. Welcome Drink, Lunch, Evening Tea & Snacks).',
    }),
    defineField({
      name: 'facilities',
      title: 'Available Facilities for This Cruise',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'supportsMultiNight',
      title: 'Allow Multi-Night Stays',
      type: 'boolean',
      initialValue: true,
      description: 'Applicable mainly for Overnight Cruise bookings.',
    }),
    defineField({
      name: 'supportsFullTimeAc',
      title: 'Full-Time AC Option Available',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'acTimingNote',
      title: 'AC Timing Note for This Cruise',
      type: 'string',
      description: 'e.g. Bedroom AC from 9:00 PM to 6:00 AM, or Full-Time AC included',
    }),
  ],
  preview: {
    select: {
      cruiseType: 'cruiseType',
      title: 'title',
      enabled: 'enabled',
      price: 'price',
      duration: 'duration',
    },
    prepare({ cruiseType, title, enabled, price, duration }) {
      const labels: Record<string, string> = {
        overnight: 'Overnight Cruise',
        dayCruise: 'Day Cruise',
        nightStay: 'Night Stay',
      };
      const baseLabel = title || labels[cruiseType] || 'Cruise Package';
      const status = enabled === false ? ' [Disabled]' : '';
      const priceText = typeof price === 'number' && price > 0 ? `₹${price.toLocaleString('en-IN')}` : 'Price on Request';
      return {
        title: `${baseLabel}${status}`,
        subtitle: [duration, priceText].filter(Boolean).join(' · '),
      };
    },
  },
});
