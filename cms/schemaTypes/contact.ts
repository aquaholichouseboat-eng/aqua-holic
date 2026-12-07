import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'contactInfo',
  title: 'Contact Section',
  type: 'document',
  fieldsets: [
    { name: 'social', title: '1. Instagram & Facebook Links', options: { collapsible: false } },
    { name: 'header', title: '2. Section Header', options: { collapsible: true, collapsed: false } },
    { name: 'whatsapp', title: '3. WhatsApp Card', options: { collapsible: true, collapsed: false } },
    { name: 'phoneCard', title: '4. Direct Phone Call Card', options: { collapsible: true, collapsed: false } },
    { name: 'locationCard', title: '5. Boarding Jetty, Email & Google Maps', options: { collapsible: true, collapsed: false } },
  ],
  fields: [
    // 1. Instagram & Facebook Links
    defineField({
      name: 'instagramUrl',
      title: 'Instagram Link',
      type: 'string',
      fieldset: 'social',
      description: 'Paste your Instagram page URL (e.g. https://www.instagram.com/yourpage)',
    }),
    defineField({
      name: 'facebookUrl',
      title: 'Facebook Link',
      type: 'string',
      fieldset: 'social',
      description: 'Paste your Facebook page URL (e.g. https://www.facebook.com/yourpage)',
    }),

    // 2. Section Header
    defineField({
      name: 'sectionTitle',
      title: 'Section Heading',
      type: 'string',
      fieldset: 'header',
      initialValue: 'Get in Touch with',
    }),
    defineField({
      name: 'sectionHighlight',
      title: 'Heading Highlight',
      type: 'string',
      fieldset: 'header',
      initialValue: 'AquaHolic',
    }),
    defineField({
      name: 'sectionSubtitle',
      title: 'Section Subtitle',
      type: 'text',
      rows: 2,
      fieldset: 'header',
      initialValue:
        'No login required. Reach us directly via WhatsApp, direct call, or email for instant houseboat quotes and availability.',
    }),

    // 2. WhatsApp Card
    defineField({
      name: 'whatsappTag',
      title: 'WhatsApp Card Label',
      type: 'string',
      fieldset: 'whatsapp',
      initialValue: 'Fastest Response',
    }),
    defineField({
      name: 'whatsappHeading',
      title: 'WhatsApp Card Heading',
      type: 'string',
      fieldset: 'whatsapp',
      initialValue: 'Chat on WhatsApp',
    }),
    defineField({
      name: 'whatsappDesc',
      title: 'WhatsApp Card Description',
      type: 'text',
      rows: 2,
      fieldset: 'whatsapp',
      initialValue:
        'Receive live houseboat photos, customized itineraries, and instant quotes directly on WhatsApp.',
    }),
    defineField({
      name: 'whatsappNumber',
      title: 'Display WhatsApp Number',
      type: 'string',
      fieldset: 'whatsapp',
      initialValue: '9747362645',
    }),
    defineField({
      name: 'whatsappRaw',
      title: 'WhatsApp Digits with Country Code (e.g. 919747362645)',
      type: 'string',
      fieldset: 'whatsapp',
      initialValue: '919747362645',
    }),

    // 3. Direct Phone Call Card
    defineField({
      name: 'phoneTag',
      title: 'Phone Card Label',
      type: 'string',
      fieldset: 'phoneCard',
      initialValue: 'Call Our Coordinator',
    }),
    defineField({
      name: 'phoneHeading',
      title: 'Phone Card Heading',
      type: 'string',
      fieldset: 'phoneCard',
      initialValue: 'Direct Phone Call',
    }),
    defineField({
      name: 'phoneDesc',
      title: 'Phone Card Description',
      type: 'text',
      rows: 2,
      fieldset: 'phoneCard',
      initialValue:
        'Speak directly with our Alleppey cruise manager for same-day bookings and special dietary requests.',
    }),
    defineField({
      name: 'workingHours',
      title: 'Operating Hours',
      type: 'string',
      fieldset: 'phoneCard',
      initialValue: '6:00 AM – 10:00 PM Daily',
    }),
    defineField({
      name: 'phone',
      title: 'Display Phone Number (e.g. +91 9747362645)',
      type: 'string',
      fieldset: 'phoneCard',
      initialValue: '+91 9747362645',
    }),
    defineField({
      name: 'phoneRaw',
      title: 'Direct Dial Phone Number (e.g. +919747362645)',
      type: 'string',
      fieldset: 'phoneCard',
      initialValue: '+919747362645',
    }),

    // 4. Boarding Jetty, Email & Google Maps
    defineField({
      name: 'locationTag',
      title: 'Location Card Label',
      type: 'string',
      fieldset: 'locationCard',
      initialValue: 'Boarding Jetty & Email',
    }),
    defineField({
      name: 'addressTitle',
      title: 'Boarding Jetty Title',
      type: 'string',
      fieldset: 'locationCard',
      initialValue: 'Punnamada Jetty',
    }),
    defineField({
      name: 'addressLine1',
      title: 'Address Line 1',
      type: 'string',
      fieldset: 'locationCard',
      initialValue: 'Finishing Point Road, Punnamada,',
    }),
    defineField({
      name: 'addressLine2',
      title: 'Address Line 2 (City & Pin)',
      type: 'string',
      fieldset: 'locationCard',
      initialValue: 'Alleppey (Alappuzha), Kerala 688013',
    }),
    defineField({
      name: 'email',
      title: 'Official Email Address',
      type: 'string',
      fieldset: 'locationCard',
      initialValue: 'aquaholichouseboat@gmail.com',
    }),
    defineField({
      name: 'googleMapsUrl',
      title: 'Google Maps Link',
      type: 'url',
      fieldset: 'locationCard',
      initialValue: 'https://maps.google.com/?q=Punnamada+Finishing+Point+Alleppey',
    }),
  ],
  preview: {
    select: {
      title: 'addressTitle',
      subtitle: 'email',
    },
    prepare({ title, subtitle }) {
      return {
        title: title || 'Contact Section',
        subtitle: subtitle || 'WhatsApp, Call, Location & Email',
      };
    },
  },
});
