import { notFound } from 'next/navigation';
import { activities, Activity } from '@/data/activities';
import ActivityDetailClient from '@/components/ActivityDetailClient';
import { sanityFetch } from '@/lib/sanity/client';
import { serviceBySlugQuery, servicesQuery, websiteSettingsQuery } from '@/lib/sanity/queries';
import { urlForImage } from '@/lib/sanity/image';

export async function generateStaticParams() {
  const fallbackParams = activities.map((a) => ({ slug: a.slug }));
  try {
    const cmsActivities = await sanityFetch<Activity[]>({
      query: servicesQuery,
      fallback: activities,
    });
    return (cmsActivities && cmsActivities.length > 0 ? cmsActivities : activities).map((a) => ({
      slug: a.slug,
    }));
  } catch {
    return fallbackParams;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const localAct = activities.find((a) => a.slug === slug);
  const act = await sanityFetch<Activity | null>({
    query: serviceBySlugQuery,
    params: { slug },
    fallback: localAct || null,
  });

  if (!act) return { title: 'Activity Not Found - Aquaholic' };

  return {
    title: `${act.title} | Aquaholic Kerala Activities`,
    description: act.desc,
  };
}

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const localAct = activities.find((a) => a.slug === slug);
  const [act, cmsActivities, settingsData] = await Promise.all([
    sanityFetch<Activity | null>({
      query: serviceBySlugQuery,
      params: { slug },
      fallback: localAct || null,
    }),
    sanityFetch<Activity[]>({
      query: servicesQuery,
      fallback: activities,
    }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sanityFetch<any | null>({
      query: websiteSettingsQuery,
      fallback: null,
    }),
  ]);

  if (!act) {
    notFound();
  }

  // Normalize image urls if returned from Sanity image asset objects
  const coverImage =
    urlForImage(act.image) ||
    (typeof act.image === 'string' ? act.image : '');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resolvedGallery = act.gallery && act.gallery.length > 0
    ? act.gallery.map((g: any) => urlForImage(g) || (typeof g === 'string' ? g : '')).filter(Boolean)
    : [];
  const uniqueGallery = Array.from(new Set([coverImage, ...resolvedGallery].filter(Boolean)));

  const normalizedAct: Activity = {
    ...(localAct || {}),
    ...act,
    image: coverImage,
    gallery: uniqueGallery,
    chips:
      act.chips && Array.isArray(act.chips) && act.chips.length > 0
        ? act.chips
        : [],
    highlights:
      act.highlights && Array.isArray(act.highlights) && act.highlights.length > 0
        ? act.highlights
        : [],
    inclusions:
      act.inclusions && Array.isArray(act.inclusions) && act.inclusions.length > 0
        ? act.inclusions
        : [],
    safety:
      act.safety && Array.isArray(act.safety) && act.safety.length > 0
        ? act.safety
        : [],
  };

  const normalizedAllActivities: Activity[] = (
    cmsActivities && cmsActivities.length > 0 ? cmsActivities : activities
  ).map((item) => ({
    ...item,
    image:
      urlForImage(item.image) ||
      (typeof item.image === 'string' ? item.image : ''),
  }));

  return (
    <ActivityDetailClient
      act={normalizedAct}
      otherActivities={normalizedAllActivities}
      whatsappNumber={settingsData?.primaryWhatsApp}
      supportPhone={settingsData?.supportPhone}
      footerSettings={settingsData || undefined}
    />
  );
}
