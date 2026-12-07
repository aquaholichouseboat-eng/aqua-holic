import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'id2x5id1';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

export default defineConfig({
  name: 'default',
  title: 'AQUA_HOLIC Studio',

  projectId,
  dataset,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('AQUA_HOLIC CMS Admin')
          .items([
            S.listItem()
              .title('Site Settings')
              .id('websiteSettingsItem')
              .child(
                S.document()
                  .schemaType('websiteSettings')
                  .documentId('websiteSettings')
                  .title('Site Settings')
              ),

            S.listItem()
              .title('Hero Section')
              .id('heroSectionItem')
              .child(
                S.document()
                  .schemaType('homePage')
                  .documentId('homePage')
                  .title('Hero Section')
              ),

            S.divider(),

            S.listItem()
              .title('Houseboats')
              .schemaType('product')
              .child(
                S.documentTypeList('product')
                  .title('Houseboats')
                  .defaultOrdering([{ field: 'order', direction: 'asc' }])
              ),

            S.listItem()
              .title('Activities')
              .schemaType('service')
              .child(
                S.documentTypeList('service')
                  .title('Activities')
              ),

            S.divider(),

            S.listItem()
              .title('Google Reviews / Testimonials')
              .schemaType('testimonial')
              .child(
                S.documentTypeList('testimonial')
                  .title('Google Reviews / Testimonials')
              ),

            S.listItem()
              .title('Gallery Photos')
              .schemaType('galleryItem')
              .child(
                S.documentTypeList('galleryItem')
                  .title('Gallery Photos')
              ),

            S.divider(),

            S.listItem()
              .title('Contact Section')
              .id('contactInfoItem')
              .child(
                S.document()
                  .schemaType('contactInfo')
                  .documentId('contactInfo')
                  .title('Contact Section')
              ),
          ]),
    }),
  ],

  schema: {
    types: schemaTypes,
  },
});
