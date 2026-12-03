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
    const localBoat = houseboats.find((lb) => lb.slug === b.slug || lb.id === b.id);
    const fallbackImg =
      localBoat?.image ||
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000&q=80&fit=crop';
    const coverImage =
      urlForImage(b.image) ||
      (typeof b.image === 'string' ? b.image : fallbackImg);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const resolvedGallery = (b.gallery && b.gallery.length > 0
      ? b.gallery.map((g: any) => urlForImage(g) || (typeof g === 'string' ? g : '')).filter(Boolean)
      : localBoat?.gallery || [fallbackImg]) as string[];
    const uniqueGallery = Array.from(
      new Set([coverImage, ...resolvedGallery].filter(Boolean))
    );

    return {
      ...(localBoat || {}),
      ...b,
      rating: b.rating !== undefined ? b.rating : localBoat?.rating ?? null,
      reviews: b.reviews !== undefined ? b.reviews : localBoat?.reviews ?? null,
      location: b.location || 'Alleppey / Alappuzha Backwaters',
      boardingLocation:
        b.boardingLocation ||
        (contactData?.addressTitle
          ? `${contactData.addressTitle}, ${contactData.addressLine1 || ''} ${contactData.addressLine2 || ''}`.trim()
          : 'Alleppey / Alappuzha Backwaters'),
      returnLocation:
        b.returnLocation ||
        b.boardingLocation ||
        (contactData?.addressTitle
          ? `${contactData.addressTitle}, ${contactData.addressLine2 || 'Alleppey'}`.trim()
          : 'Alleppey / Alappuzha Backwaters'),
      image: coverImage,
      gallery: uniqueGallery.length > 0 ? uniqueGallery : [fallbackImg],
      chips:
        b.chips && Array.isArray(b.chips) && b.chips.length > 0
          ? b.chips
          : localBoat?.chips || [],
      highlights:
        b.highlights && Array.isArray(b.highlights) && b.highlights.length > 0
          ? b.highlights
          : localBoat?.highlights || [],
      inclusions:
        b.inclusions && Array.isArray(b.inclusions) && b.inclusions.length > 0
          ? b.inclusions
          : localBoat?.inclusions || [],
      menu:
        b.menu && Array.isArray(b.menu) && b.menu.length > 0
          ? b.menu
          : localBoat?.menu || [],
    };
  });

  const resolvedWhatsApp =
    contactData?.whatsappRaw || settingsData?.primaryWhatsApp || null;
  const resolvedPhone =
    contactData?.phoneRaw || settingsData?.supportPhone || '+919876543210';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-50 text-slate-800 pt-20 sm:pt-24 flex flex-col justify-between">
      <Navbar />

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
