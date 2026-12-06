import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'galleryItem',
  title: 'Gallery Photos',
  type: 'document',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'title', title: 'Photo Title / Caption', type: 'string', hidden: true }),
    defineField({ name: 'category', title: 'Category', type: 'string', hidden: true }),
    defineField({ name: 'categoryLabel', title: 'Category Label', type: 'string', hidden: true }),
    defineField({ name: 'order', title: 'Display Order', type: 'number', initialValue: 0, hidden: true }),
  ],
  preview: {
    select: {
      title: 'title',
      media: 'image',
    },
    prepare({ title, media }) {
      return {
        title: title || 'Gallery Photo',
        media,
      };
    },
  },
});
