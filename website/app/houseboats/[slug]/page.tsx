import { notFound } from 'next/navigation';
import { houseboats, Houseboat, HouseboatFaqItem } from '@/data/houseboats';
import { activities } from '@/data/activities';
import HouseboatDetailClient from '@/components/HouseboatDetailClient';
import { sanityFetch } from '@/lib/sanity/client';
import {
  contactQuery,
  faqQuery,
  houseboatBySlugQuery,
  houseboatsQuery,
  servicesQuery,
  websiteSettingsQuery,
} from '@/lib/sanity/queries';
import { urlForImage } from '@/lib/sanity/image';
import { normalizeSlug } from '@/lib/slug';

export const dynamicParams = true;
export const revalidate = 30;

function matchHouseboatBySlug(list: Houseboat[], rawSlug: string): Houseboat | null {
  const targetNorm = normalizeSlug(rawSlug);
  return (
    list.find(
      (b) =>
        b.slug === rawSlug ||
        (b.slug && normalizeSlug(b.slug) === targetNorm) ||
        (b.title && normalizeSlug(b.title) === targetNorm)
    ) || null
  );
}

export async function generateStaticParams() {
  const fallbackParams = houseboats.map((b) => ({ slug: b.slug }));
  try {
    const cmsBoats = await sanityFetch<Houseboat[]>({
      query: houseboatsQuery,
      fallback: houseboats,
    });
    const list = cmsBoats && cmsBoats.length > 0 ? cmsBoats : houseboats;
    const slugSet = new Set<string>();
    list.forEach((b) => {
      const clean = normalizeSlug(b.slug || b.title);
      if (clean) slugSet.add(clean);
      if (b.slug && !/\s/.test(b.slug)) slugSet.add(b.slug);
    });
    return Array.from(slugSet).map((slug) => ({ slug }));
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
  const localBoat = houseboats.find((b) => b.slug === slug);
  const directBoat = await sanityFetch<Houseboat | null>({
    query: houseboatBySlugQuery,
    params: { slug },
    fallback: localBoat || null,
  });

  let boat = directBoat;
  if (!boat) {
    const allBoats = await sanityFetch<Houseboat[]>({
      query: houseboatsQuery,
      fallback: houseboats,
    });
    boat = matchHouseboatBySlug(allBoats, slug);
  }

  if (!boat) return { title: 'Houseboat Not Found - Aquaholic' };

  return {
    title: `${boat.title} | AquaHolic Alleppey Houseboats`,
    description:
      boat.desc ||
      `Explore ${boat.title} in Alleppey Backwaters with AquaHolic. Check cruise schedules, onboard Kerala food menu, amenities, and send a direct WhatsApp enquiry.`,
  };
}

export default async function HouseboatPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const localBoat = houseboats.find((b) => b.slug === slug);

  const [directBoat, cmsAllBoats, cmsServices, cmsGlobalFaqs, settingsData, contactData] =
    await Promise.all([
      sanityFetch<Houseboat | null>({
        query: houseboatBySlugQuery,
        params: { slug },
        fallback: localBoat || null,
      }),
      sanityFetch<Houseboat[]>({
        query: houseboatsQuery,
        fallback: houseboats,
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sanityFetch<any[]>({
        query: servicesQuery,
        fallback: activities,
      }),
      sanityFetch<HouseboatFaqItem[]>({
        query: faqQuery,
        fallback: [],
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sanityFetch<any | null>({
        query: websiteSettingsQuery,
        fallback: null,
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sanityFetch<any | null>({
        query: contactQuery,
        fallback: null,
      }),
    ]);

  const boat =
    directBoat || matchHouseboatBySlug(cmsAllBoats || [], slug) || localBoat || null;

  if (!boat) {
    notFound();
  }

  const coverImage =
    urlForImage(boat.image) ||
    (typeof boat.image === 'string' ? boat.image : '');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resolvedGallery = (boat.gallery && boat.gallery.length > 0
    ? boat.gallery.map((g: any) => urlForImage(g) || (typeof g === 'string' ? g : '')).filter(Boolean)
    : []) as string[];

  // Ensure cover image is included cleanly as first gallery image if missing
  const uniqueGallery = Array.from(new Set([coverImage, ...resolvedGallery].filter(Boolean)));

  const hasCmsDoc = Boolean((boat as Houseboat & { _id?: string })._id);

  // Normalize strictly from Sanity CMS when a CMS document exists (only fall back cover/gallery images if missing)
  const normalizedBoat: Houseboat = {
    ...(hasCmsDoc ? {} : localBoat || {}),
    ...boat,
    // Respect Sanity values explicitly when present; do not fabricate rating/reviews if omitted in CMS doc
    rating:
      boat.rating !== undefined
        ? boat.rating
        : hasCmsDoc
          ? null
          : localBoat?.rating ?? null,
    reviews:
      boat.reviews !== undefined
        ? boat.reviews
        : hasCmsDoc
          ? null
          : localBoat?.reviews ?? null,
    location: boat.location || undefined,
    boardingLocation: boat.boardingLocation || null,
    returnLocation: boat.returnLocation || null,
    image: coverImage,
    gallery: uniqueGallery,
    chips:
      boat.chips && Array.isArray(boat.chips) && boat.chips.length > 0
        ? boat.chips
        : hasCmsDoc
          ? []
          : localBoat?.chips || [],
    highlights:
      boat.highlights && Array.isArray(boat.highlights) && boat.highlights.length > 0
        ? boat.highlights
        : hasCmsDoc
          ? []
          : localBoat?.highlights || [],
    inclusions:
      boat.inclusions && Array.isArray(boat.inclusions) && boat.inclusions.length > 0
        ? boat.inclusions
        : hasCmsDoc
          ? []
          : localBoat?.inclusions || [],
    menu:
      boat.menu && Array.isArray(boat.menu) && boat.menu.length > 0
        ? boat.menu
        : hasCmsDoc
          ? []
          : localBoat?.menu || [],
  };

  // Normalize all houseboats from Sanity CMS (for similar boats)
  const allBoatsSource = cmsAllBoats && cmsAllBoats.length > 0 ? cmsAllBoats : houseboats;
  const normalizedAllBoats: Houseboat[] = allBoatsSource.map((b) => {
    const bHasCms = Boolean((b as Houseboat & { _id?: string })._id);
    const localMatch = houseboats.find((lb) => lb.slug === b.slug || lb.id === b.id);
    const bCover =
      urlForImage(b.image) ||
      (typeof b.image === 'string' ? b.image : '');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const bGalleryRaw = (b.gallery && b.gallery.length > 0
      ? b.gallery.map((g: any) => urlForImage(g) || (typeof g === 'string' ? g : '')).filter(Boolean)
      : []) as string[];
    const bUniqueGallery = Array.from(new Set([bCover, ...bGalleryRaw].filter(Boolean)));
    return {
      ...(bHasCms ? {} : localMatch || {}),
      ...b,
      rating: b.rating !== undefined ? b.rating : bHasCms ? null : localMatch?.rating ?? null,
      reviews: b.reviews !== undefined ? b.reviews : bHasCms ? null : localMatch?.reviews ?? null,
      image: bCover,
      gallery: bUniqueGallery,
    };
  });

  const similarBoats: Houseboat[] = normalizedAllBoats
    .filter((b) => b.slug !== normalizedBoat.slug)
    .slice(0, 4);

  const resolvedWhatsApp =
    settingsData?.primaryWhatsApp || contactData?.whatsappRaw || null;
  const resolvedPhone =
    settingsData?.supportPhone || contactData?.phoneRaw || '+919876543210';

  return (
    <HouseboatDetailClient
      boat={normalizedBoat}
      similarBoats={similarBoats}
      services={cmsServices && cmsServices.length > 0 ? cmsServices : activities}
      globalFaqs={cmsGlobalFaqs || []}
      whatsappNumber={resolvedWhatsApp}
      supportPhone={resolvedPhone}
      footerSettings={settingsData || undefined}
    />
  );
}
