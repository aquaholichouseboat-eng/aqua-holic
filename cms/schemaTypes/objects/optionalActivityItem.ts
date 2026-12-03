import { defineType, defineField } from 'sanity';
import { SparklesIcon } from '@sanity/icons';

export default defineType({
  name: 'optionalActivityItem',
  title: 'Optional Experience / Activity',
  type: 'object',
  icon: SparklesIcon,
  fields: [
    defineField({
      name: 'activityRef',
      title: 'Link Existing Activity (Optional)',
      type: 'reference',
      to: [{ type: 'service' }],
      description: 'Pick an existing Backwater Activity, or fill custom details below.',
    }),
    defineField({
      name: 'title',
      title: 'Activity Name (Custom or Override)',
      type: 'string',
      description: 'e.g. Shikara Ride, Village Walk, Canoe Tour',
    }),
    defineField({
      name: 'description',
      title: 'Short Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'duration',
      title: 'Duration',
      type: 'string',
      description: 'e.g. 1 Hour, 2 Hours',
    }),
    defineField({
      name: 'price',
      title: 'Additional Price (INR ₹, optional)',
      type: 'number',
      validation: (Rule) => Rule.min(0),
    }),
    defineField({
      name: 'unit',
      title: 'Price Unit',
      type: 'string',
      description: 'e.g. / boat, / person, / hour',
    }),
    defineField({
      name: 'image',
      title: 'Activity Image (Optional Override)',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string', title: 'Alt Text' }],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      refTitle: 'activityRef.title',
      price: 'price',
      duration: 'duration',
      media: 'image',
      refMedia: 'activityRef.image',
    },
    prepare({ title, refTitle, price, duration, media, refMedia }) {
      const priceText = typeof price === 'number' && price > 0 ? `₹${price.toLocaleString('en-IN')}` : '';
      return {
        title: title || refTitle || 'Optional Activity',
        subtitle: [duration, priceText].filter(Boolean).join(' · '),
        media: media || refMedia,
      };
    },
  },
});
