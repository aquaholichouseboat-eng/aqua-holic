import { defineType, defineField, defineArrayMember } from 'sanity';
import { UlistIcon } from '@sanity/icons';

export default defineType({
  name: 'foodCourse',
  title: 'Onboard Food Menu Course',
  type: 'object',
  icon: UlistIcon,
  fields: [
    defineField({
      name: 'orderNumber',
      title: 'Menu Order Number',
      type: 'number',
      validation: (Rule) => Rule.min(1),
      description: 'Controls display order on the menu (e.g. 1, 2, 3, 4, 5).',
    }),
    defineField({
      name: 'mealType',
      title: 'Meal Title',
      type: 'string',
      options: {
        list: [
          { title: 'Welcome Drink', value: 'welcomeDrink' },
          { title: 'Breakfast', value: 'breakfast' },
          { title: 'Lunch', value: 'lunch' },
          { title: 'Evening', value: 'eveningSnacks' },
          { title: 'Dinner', value: 'dinner' },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Custom Meal Title (Optional)',
      type: 'string',
      description: 'Optional custom heading (e.g. Traditional Kerala Sadhya Lunch)',
    }),
    defineField({
      name: 'timing',
      title: 'Serving Timing (Optional)',
      type: 'string',
      description: 'e.g. 1:30 PM – 2:30 PM',
    }),
    defineField({
      name: 'description',
      title: 'Food Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'vegItems',
      title: 'Vegetarian Menu Items',
      type: 'array',
      hidden: true,
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'nonVegItems',
      title: 'Non-Vegetarian Menu Items',
      type: 'array',
      hidden: true,
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'image',
      title: 'Food Image (Optional)',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string', title: 'Alt Text' }],
    }),
    defineField({
      name: 'applicableCruises',
      title: 'Included in Cruise Types',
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
      description: 'Specify which cruise types include this meal so guests are only shown included meals.',
    }),
  ],
  preview: {
    select: {
      orderNumber: 'orderNumber',
      mealType: 'mealType',
      title: 'title',
      timing: 'timing',
      media: 'image',
    },
    prepare({ orderNumber, mealType, title, timing, media }) {
      const labels: Record<string, string> = {
        welcomeDrink: 'Welcome Drink',
        lunch: 'Lunch',
        eveningSnacks: 'Evening',
        dinner: 'Dinner',
        breakfast: 'Breakfast',
      };
      const prefix = typeof orderNumber === 'number' ? `${orderNumber}. ` : '';
      return {
        title: `${prefix}${title || labels[mealType] || 'Food Course'}`,
        subtitle: timing || '',
        media,
      };
    },
  },
});
