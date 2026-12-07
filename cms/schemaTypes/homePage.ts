import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'homePage',
  title: 'Hero Section',
  type: 'document',
  fields: [
    defineField({
      name: 'heroHeading',
      title: 'Hero Heading',
      type: 'string',
      description: 'Main headline shown on website (e.g. Experience the Beauty of)',
      initialValue: 'Experience the Beauty of',
    }),
    defineField({
      name: 'heroHeadingHighlight',
      title: 'Hero Heading Highlight',
      type: 'string',
      description: 'Highlighted text below main heading (e.g. Alleppey Backwaters)',
      initialValue: 'Alleppey Backwaters',
    }),
    defineField({
      name: 'heroSubtitle',
      title: 'Hero Subtitle',
      type: 'text',
      rows: 3,
      description: 'Subtitle shown below the heading on the website',
      initialValue:
        'AquaHolic luxury Kerala houseboats (private & sharing), day cruises, and romantic shikaras. Transparent pricing, chef-prepared meals, and instant booking.',
    }),
    defineField({
      name: 'heroMediaType',
      title: 'Background Media Type',
      type: 'string',
      initialValue: 'image',
      options: {
        list: [
          { title: 'Image (Photo)', value: 'image' },
          { title: 'Video (Looping MP4 / WebM)', value: 'video' },
        ],
        layout: 'radio',
      },
      description: 'Choose whether the Hero section shows an image or looping video.',
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero Image',
      type: 'image',
      options: { hotspot: true },
      description: 'Hero background photo (also used as poster while video loads).',
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
        },
      ],
    }),
    defineField({
      name: 'heroVideoFile',
      title: 'Hero Video File (MP4 / WebM)',
      type: 'file',
      options: { accept: 'video/*' },
      description: 'Upload a looping video file.',
    }),
    defineField({
      name: 'heroVideoUrl',
      title: 'Hero Video URL (Optional External MP4 / WebM)',
      type: 'url',
      description: 'Optional external video link if not uploading a file above.',
    }),
    defineField({
      name: 'heroFeatures',
      title: 'Hero Feature Pills',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Short badges shown in the Hero section (e.g. All Meals Included, Private & Sharing AC, Instant Confirmation)',
      initialValue: ['All Meals Included', 'Private & Sharing AC', 'Instant Confirmation'],
    }),

    // --- HIDDEN LEGACY FIELDS (kept for existing document compatibility) ---
    defineField({ name: 'heroWhatsAppText', title: 'WhatsApp CTA Button Text', type: 'string', hidden: true }),
    defineField({ name: 'heroWhatsAppNumber', title: 'WhatsApp Phone Number', type: 'string', hidden: true }),
    defineField({ name: 'heroCallText', title: 'Call CTA Button Text', type: 'string', hidden: true }),
    defineField({ name: 'heroCallNumber', title: 'Direct Call Phone Number', type: 'string', hidden: true }),
    defineField({
      name: 'statsBar',
      title: 'Stats Bar',
      type: 'array',
      hidden: true,
      of: [{ type: 'object', fields: [{ name: 'label', type: 'string' }, { name: 'desc', type: 'string' }, { name: 'icon', type: 'string' }] }],
    }),
    defineField({ name: 'houseboatsSectionTitle', title: 'Houseboats Section Title', type: 'string', hidden: true }),
    defineField({ name: 'houseboatsSectionHighlight', title: 'Houseboats Title Highlight', type: 'string', hidden: true }),
    defineField({ name: 'houseboatsSectionSubtitle', title: 'Houseboats Section Subtitle', type: 'text', hidden: true }),
    defineField({ name: 'activitiesSectionTitle', title: 'Activities Section Title', type: 'string', hidden: true }),
    defineField({ name: 'activitiesSectionHighlight', title: 'Activities Title Highlight', type: 'string', hidden: true }),
    defineField({ name: 'activitiesSectionSubtitle', title: 'Activities Section Subtitle', type: 'text', hidden: true }),
    defineField({ name: 'gallerySectionTitle', title: 'Gallery Section Title', type: 'string', hidden: true }),
    defineField({ name: 'gallerySectionHighlight', title: 'Gallery Title Highlight', type: 'string', hidden: true }),
    defineField({ name: 'gallerySectionSubtitle', title: 'Gallery Section Subtitle', type: 'text', hidden: true }),
    defineField({ name: 'testimonialsSectionTitle', title: 'Testimonials Section Title', type: 'string', hidden: true }),
    defineField({ name: 'testimonialsSectionHighlight', title: 'Testimonials Title Highlight', type: 'string', hidden: true }),
    defineField({ name: 'testimonialsSectionSubtitle', title: 'Testimonials Section Subtitle', type: 'text', hidden: true }),
    defineField({ name: 'contactSectionTitle', title: 'Contact Section Title', type: 'string', hidden: true }),
    defineField({ name: 'contactSectionHighlight', title: 'Contact Title Highlight', type: 'string', hidden: true }),
    defineField({ name: 'contactSectionSubtitle', title: 'Contact Section Subtitle', type: 'text', hidden: true }),
  ],
  preview: {
    select: {
      title: 'heroHeading',
      subtitle: 'heroHeadingHighlight',
      media: 'heroImage',
    },
    prepare({ title, subtitle, media }) {
      return {
        title: title || 'Hero Section',
        subtitle: subtitle || 'Heading, Image & Video',
        media,
      };
    },
  },
});
