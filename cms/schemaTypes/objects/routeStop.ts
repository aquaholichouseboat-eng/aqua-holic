import { defineType, defineField, defineArrayMember } from 'sanity';
import { PinIcon } from '@sanity/icons';

export default defineType({
  name: 'routeStop',
  title: 'Cruise Route & Schedule Stop',
  type: 'object',
  icon: PinIcon,
  fields: [
    defineField({
      name: 'stopNumber',
      title: 'Stop Number (1, 2, 3...)',
      type: 'number',
      validation: (Rule) => Rule.min(1),
      description: 'Route order number (1 to N).',
    }),
    defineField({
      name: 'time',
      title: 'Time / Window',
      type: 'string',
      description: 'e.g. 12:00 PM, 1:30 PM – 2:30 PM, 5:30 PM',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Stop / Milestone Title',
      type: 'string',
      description: 'e.g. Boarding & Welcome Drink, Vembanad Lake Cruise, Overnight Anchoring',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'location',
      title: 'Location / Destination',
      type: 'string',
      description: 'e.g. Punnamada Finishing Point, R-Block & C-Block Paddy Fields',
    }),
    defineField({
      name: 'stopType',
      title: 'Milestone Type',
      type: 'string',
      initialValue: 'cruise',
      hidden: true,
      options: {
        list: [
          { title: 'Boarding & Departure', value: 'boarding' },
          { title: 'Backwater Cruise', value: 'cruise' },
          { title: 'Meal Break', value: 'meal' },
          { title: 'Village & Canal Experience', value: 'village' },
          { title: 'Overnight Anchoring', value: 'anchoring' },
          { title: 'Return & Check-out', value: 'return' },
        ],
      },
    }),
    defineField({
      name: 'description',
      title: 'Route Details',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'applicableCruises',
      title: 'Applicable Cruise Types',
      type: 'array',
      hidden: true,
      of: [
        defineArrayMember({
          type: 'string',
          options: {
            list: [
              { title: 'Overnight Cruise', value: 'overnight' },
              { title: 'Day Cruise', value: 'dayCruise' },
              { title: 'Night Stay', value: 'nightStay' },
            ],
          },
        }),
      ],
      description: 'Select which cruise types include this stop. Leave empty to show for all.',
    }),
  ],
  preview: {
    select: {
      stopNumber: 'stopNumber',
      time: 'time',
      title: 'title',
      location: 'location',
    },
    prepare({ stopNumber, time, title, location }) {
      const numPrefix = typeof stopNumber === 'number' ? `${stopNumber}. ` : '';
      return {
        title: `${numPrefix}${time ? `${time} — ` : ''}${title || 'Route Stop'}`,
        subtitle: location || '',
      };
    },
  },
});
