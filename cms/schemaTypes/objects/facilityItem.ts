import { defineType, defineField } from 'sanity';
import { CheckmarkCircleIcon } from '@sanity/icons';

export default defineType({
  name: 'facilityItem',
  title: 'Houseboat Facility',
  type: 'object',
  icon: CheckmarkCircleIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Facility Title',
      type: 'string',
      description: 'e.g. Private & Sharing AC Bedroom with Ensuite Bathroom',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Facility Description (Optional)',
      type: 'text',
      rows: 2,
      description: 'Optional extra details about this facility.',
    }),
    defineField({
      name: 'icon',
      title: 'Optional Icon',
      type: 'string',
      initialValue: 'check',
      options: {
        list: [
          { title: 'Checkmark (Default)', value: 'check' },
          { title: 'Bedroom / Bed', value: 'bed' },
          { title: 'Food / Dining', value: 'utensils' },
          { title: 'Captain / Crew / Boat', value: 'ship' },
          { title: 'Backwater Route / Compass', value: 'compass' },
          { title: 'Air Conditioning / Snowflake', value: 'snowflake' },
          { title: 'Safety / Shield', value: 'shield' },
          { title: 'Guests / Family', value: 'users' },
          { title: 'Tea / Refreshments', value: 'coffee' },
          { title: 'Highlight / Sparkles', value: 'sparkles' },
        ],
      },
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'description',
    },
    prepare({ title, subtitle }) {
      return {
        title: title || 'Facility',
        subtitle: subtitle || '',
      };
    },
  },
});
