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

export async function generateStaticParams() {
  const fallbackParams = houseboats.map((b) => ({ slug: b.slug }));
  try {
    const cmsBoats = await sanityFetch<Houseboat[]>({
      query: houseboatsQuery,
      fallback: houseboats,
    });
    return (cmsBoats && cmsBoats.length > 0 ? cmsBoats : houseboats).map((b) => ({
      slug: b.slug,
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
  const localBoat = houseboats.find((b) => b.slug === slug);
  const boat = await sanityFetch<Houseboat | null>({
    query: houseboatBySlugQuery,
    params: { slug },
    fallback: localBoat || null,
  });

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

  const [boat, cmsAllBoats, cmsServices, cmsGlobalFaqs, settingsData, contactData] =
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

  if (!boat) {
    notFound();
  }

  const fallbackImg =
    localBoat?.image ||
    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop';

  const coverImage =
    urlForImage(boat.image) ||
    (typeof boat.image === 'string' ? boat.image : fallbackImg);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resolvedGallery = (boat.gallery && boat.gallery.length > 0
    ? boat.gallery.map((g: any) => urlForImage(g) || (typeof g === 'string' ? g : '')).filter(Boolean)
    : localBoat?.gallery || [fallbackImg]) as string[];

  // Ensure cover image is included cleanly as first gallery image if missing
  const uniqueGallery = Array.from(new Set([coverImage, ...resolvedGallery].filter(Boolean)));

  const normalizedBoat: Houseboat = {
    ...(localBoat || {}),
    ...boat,
    // Respect Sanity values explicitly when present; do not fabricate rating/reviews if omitted in CMS doc
    rating: boat.rating !== undefined ? boat.rating : localBoat?.rating ?? null,
    reviews: boat.reviews !== undefined ? boat.reviews : localBoat?.reviews ?? null,
    location: boat.location || 'Alleppey / Alappuzha Backwaters',
    boardingLocation:
      boat.boardingLocation ||
      (contactData?.addressTitle
        ? `${contactData.addressTitle}, ${contactData.addressLine1 || ''} ${contactData.addressLine2 || ''}`.trim()
        : 'Alleppey / Alappuzha Backwaters'),
    returnLocation:
      boat.returnLocation ||
      boat.boardingLocation ||
      (contactData?.addressTitle
        ? `${contactData.addressTitle}, ${contactData.addressLine2 || 'Alleppey'}`.trim()
        : 'Alleppey / Alappuzha Backwaters'),
    image: coverImage,
    gallery: uniqueGallery.length > 0 ? uniqueGallery : [fallbackImg],
    chips:
      boat.chips && Array.isArray(boat.chips) && boat.chips.length > 0
        ? boat.chips
        : localBoat?.chips || [],
    highlights:
      boat.highlights && Array.isArray(boat.highlights) && boat.highlights.length > 0
        ? boat.highlights
        : localBoat?.highlights || [],
    inclusions:
      boat.inclusions && Array.isArray(boat.inclusions) && boat.inclusions.length > 0
        ? boat.inclusions
        : localBoat?.inclusions || [],
    menu:
      boat.menu && Array.isArray(boat.menu) && boat.menu.length > 0
        ? boat.menu
        : localBoat?.menu || [],
  };

  // Normalize all houseboats from Sanity CMS (for category/bedroom switcher & similar boats)
  const allBoatsSource = cmsAllBoats && cmsAllBoats.length > 0 ? cmsAllBoats : houseboats;
  const normalizedAllBoats: Houseboat[] = allBoatsSource.map((b) => {
    const localMatch = houseboats.find((lb) => lb.slug === b.slug || lb.id === b.id);
    const imgFallback =
      localMatch?.image ||
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop';
    const bCover =
      urlForImage(b.image) ||
      (typeof b.image === 'string' ? b.image : imgFallback);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const bGalleryRaw = (b.gallery && b.gallery.length > 0
      ? b.gallery.map((g: any) => urlForImage(g) || (typeof g === 'string' ? g : '')).filter(Boolean)
      : localMatch?.gallery || [imgFallback]) as string[];
    const bUniqueGallery = Array.from(new Set([bCover, ...bGalleryRaw].filter(Boolean)));
    return {
      ...(localMatch || {}),
      ...b,
      rating: b.rating !== undefined ? b.rating : localMatch?.rating ?? null,
      reviews: b.reviews !== undefined ? b.reviews : localMatch?.reviews ?? null,
      image: bCover,
      gallery: bUniqueGallery.length > 0 ? bUniqueGallery : [imgFallback],
    };
  });

  const similarBoats: Houseboat[] = normalizedAllBoats
    .filter((b) => b.slug !== normalizedBoat.slug)
    .slice(0, 4);

  const resolvedWhatsApp =
    contactData?.whatsappRaw || settingsData?.primaryWhatsApp || null;
  const resolvedPhone =
    contactData?.phoneRaw || settingsData?.supportPhone || '+919876543210';

  return (
    <HouseboatDetailClient
      boat={normalizedBoat}
      allBoats={normalizedAllBoats}
      similarBoats={similarBoats}
      services={cmsServices && cmsServices.length > 0 ? cmsServices : activities}
      globalFaqs={cmsGlobalFaqs || []}
      whatsappNumber={resolvedWhatsApp}
      supportPhone={resolvedPhone}
      footerSettings={settingsData || undefined}
    />
  );
}
