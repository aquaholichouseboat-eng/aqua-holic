import { defineType, defineField, defineArrayMember } from 'sanity';
import { UlistIcon } from '@sanity/icons';

export default defineType({
  name: 'foodCourse',
  title: 'Onboard Food Menu Course',
  type: 'object',
  icon: UlistIcon,
  fields: [
    defineField({
      name: 'mealType',
      title: 'Meal Course',
      type: 'string',
      options: {
        list: [
          { title: 'Welcome Drink', value: 'welcomeDrink' },
          { title: 'Lunch', value: 'lunch' },
          { title: 'Evening Tea & Snacks', value: 'eveningSnacks' },
          { title: 'Dinner', value: 'dinner' },
          { title: 'Breakfast', value: 'breakfast' },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Course Title (Optional Override)',
      type: 'string',
      description: 'e.g. Traditional Kerala Sadhya Lunch',
    }),
    defineField({
      name: 'timing',
      title: 'Serving Timing',
      type: 'string',
      description: 'e.g. 1:30 PM – 2:30 PM',
    }),
    defineField({
      name: 'description',
      title: 'Course Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'vegItems',
      title: 'Vegetarian Menu Items',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'nonVegItems',
      title: 'Non-Vegetarian Menu Items',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'image',
      title: 'Dish / Spread Photo',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string', title: 'Alt Text' }],
    }),
    defineField({
      name: 'applicableCruises',
      title: 'Included in Cruise Types',
      type: 'array',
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
      mealType: 'mealType',
      title: 'title',
      timing: 'timing',
      media: 'image',
    },
    prepare({ mealType, title, timing, media }) {
      const labels: Record<string, string> = {
        welcomeDrink: 'Welcome Drink',
        lunch: 'Lunch',
        eveningSnacks: 'Evening Tea & Snacks',
        dinner: 'Dinner',
        breakfast: 'Breakfast',
      };
      return {
        title: title || labels[mealType] || 'Food Course',
        subtitle: timing || '',
        media,
      };
    },
  },
});
