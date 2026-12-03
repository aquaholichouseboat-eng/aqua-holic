import { defineType, defineField } from 'sanity';
import { PlayIcon } from '@sanity/icons';

export default defineType({
  name: 'videoItem',
  title: 'Houseboat Video',
  type: 'object',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Video Title',
      type: 'string',
    }),
    defineField({
      name: 'videoFile',
      title: 'Upload Video File (MP4 / WebM)',
      type: 'file',
      options: { accept: 'video/*' },
    }),
    defineField({
      name: 'videoUrl',
      title: 'Or External Video URL (MP4 / YouTube)',
      type: 'url',
    }),
    defineField({
      name: 'posterImage',
      title: 'Thumbnail / Poster Image',
      type: 'image',
      options: { hotspot: true },
    }),
  ],
  preview: {
    select: {
      title: 'title',
      media: 'posterImage',
    },
    prepare({ title, media }) {
      return {
        title: title || 'Houseboat Video',
        media,
      };
    },
  },
});
