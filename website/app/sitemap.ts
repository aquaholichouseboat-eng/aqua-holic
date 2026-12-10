import type { MetadataRoute } from 'next';
import { groq } from 'next-sanity';
import { client, isSanityConfigured } from '@/lib/sanity/client';
import { normalizeSlug } from '@/lib/slug';

export const revalidate = 3600;

const BASE_URL = 'https://www.aquaholichouseboatbooking.com';

interface SanitySlugDoc {
  slug: string;
  _updatedAt?: string;
}

const sitemapQuery = groq`{
  "houseboats": *[_type == "product" && defined(slug.current)] {
    "slug": slug.current,
    _updatedAt
  },
  "activities": *[_type == "service" && defined(slug.current)] {
    "slug": slug.current,
    _updatedAt
  }
}`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/houseboats`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/activities`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/gallery`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  if (!isSanityConfigured()) {
    return staticRoutes;
  }

  try {
    const data = await client.fetch<{
      houseboats?: SanitySlugDoc[];
      activities?: SanitySlugDoc[];
    }>(sitemapQuery, {}, { next: { revalidate: 3600 } });

    const houseboatRoutes: MetadataRoute.Sitemap = (data?.houseboats || [])
      .filter((item) => Boolean(item?.slug))
      .map((item) => ({
        url: `${BASE_URL}/houseboats/${normalizeSlug(item.slug)}`,
        lastModified: item._updatedAt ? new Date(item._updatedAt) : undefined,
        changeFrequency: 'weekly',
        priority: 0.8,
      }));

    const activityRoutes: MetadataRoute.Sitemap = (data?.activities || [])
      .filter((item) => Boolean(item?.slug))
      .map((item) => ({
        url: `${BASE_URL}/activities/${normalizeSlug(item.slug)}`,
        lastModified: item._updatedAt ? new Date(item._updatedAt) : undefined,
        changeFrequency: 'weekly',
        priority: 0.8,
      }));

    return [...staticRoutes, ...houseboatRoutes, ...activityRoutes];
  } catch (err) {
    console.warn('[Sitemap Fetch Error]: Returning static routes only.', err);
    return staticRoutes;
  }
}
