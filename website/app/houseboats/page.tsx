import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AllHouseboatsClient from '@/components/AllHouseboatsClient';
import { houseboats, Houseboat, HouseboatFaqItem } from '@/data/houseboats';
import { activities } from '@/data/activities';
import { sanityFetch } from '@/lib/sanity/client';
import {
  contactQuery,
  faqQuery,
  houseboatsQuery,
  servicesQuery,
  websiteSettingsQuery,
} from '@/lib/sanity/queries';
import { urlForImage } from '@/lib/sanity/image';

export const metadata: Metadata = {
  title: 'All Houseboats | AquaHolic Alleppey Backwater Fleet',
  description:
    'Browse all private and sharing luxury Kerala houseboats in Alleppey by AquaHolic. Compare 1 to 6 bedroom houseboats, live prices, cruise schedules, menus & WhatsApp booking.',
};

export default async function AllHouseboatsPage() {
  const [cmsBoats, cmsServices, cmsGlobalFaqs, settingsData, contactData] =
    await Promise.all([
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

  const boatsSource = cmsBoats && cmsBoats.length > 0 ? cmsBoats : houseboats;

  const normalizedBoats: Houseboat[] = boatsSource.map((b) => {
    const bHasCms = Boolean((b as Houseboat & { _id?: string })._id);
    const localBoat = houseboats.find((lb) => lb.slug === b.slug || lb.id === b.id);
    const coverImage =
      urlForImage(b.image) ||
      (typeof b.image === 'string' ? b.image : '');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const resolvedGallery = (b.gallery && b.gallery.length > 0
      ? b.gallery.map((g: any) => urlForImage(g) || (typeof g === 'string' ? g : '')).filter(Boolean)
      : []) as string[];
    const uniqueGallery = Array.from(
      new Set([coverImage, ...resolvedGallery].filter(Boolean))
    );

    return {
      ...(bHasCms ? {} : localBoat || {}),
      ...b,
      rating: b.rating !== undefined ? b.rating : bHasCms ? null : localBoat?.rating ?? null,
      reviews: b.reviews !== undefined ? b.reviews : bHasCms ? null : localBoat?.reviews ?? null,
      location: b.location || undefined,
      boardingLocation: b.boardingLocation || null,
      returnLocation: b.returnLocation || null,
      image: coverImage,
      gallery: uniqueGallery,
      chips:
        b.chips && Array.isArray(b.chips) && b.chips.length > 0
          ? b.chips
          : bHasCms
            ? []
            : localBoat?.chips || [],
      highlights:
        b.highlights && Array.isArray(b.highlights) && b.highlights.length > 0
          ? b.highlights
          : bHasCms
            ? []
            : localBoat?.highlights || [],
      inclusions:
        b.inclusions && Array.isArray(b.inclusions) && b.inclusions.length > 0
          ? b.inclusions
          : bHasCms
            ? []
            : localBoat?.inclusions || [],
      menu:
        b.menu && Array.isArray(b.menu) && b.menu.length > 0
          ? b.menu
          : bHasCms
            ? []
            : localBoat?.menu || [],
    };
  });

  const resolvedWhatsApp =
    settingsData?.primaryWhatsApp || contactData?.whatsappRaw || null;
  const resolvedPhone =
    settingsData?.supportPhone || contactData?.phoneRaw || '+919876543210';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-50 text-slate-800 pt-20 sm:pt-24 flex flex-col justify-between">
      <Navbar
        whatsappNumber={resolvedWhatsApp}
        supportPhone={resolvedPhone}
      />

      <AllHouseboatsClient
        initialBoats={normalizedBoats}
        services={cmsServices && cmsServices.length > 0 ? cmsServices : activities}
        globalFaqs={cmsGlobalFaqs || []}
        whatsappNumber={resolvedWhatsApp}
        supportPhone={resolvedPhone}
      />

      <Footer settings={settingsData || undefined} />
    </div>
  );
}
