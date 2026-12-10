import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Clock, ShieldCheck, Users } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { activities, Activity } from '@/data/activities';
import { sanityFetch } from '@/lib/sanity/client';
import {
  homePageQuery,
  HomePageData,
  servicesQuery,
  websiteSettingsQuery,
} from '@/lib/sanity/queries';
import { urlForImage } from '@/lib/sanity/image';
import { normalizeSlug } from '@/lib/slug';

export const metadata: Metadata = {
  title: 'All Backwater Activities | AquaHolic Alleppey',
  description:
    'Explore all Kerala backwater activities in Alleppey by AquaHolic: Speed Boat Rides, Backwater Kayaking, Traditional Shikara Cruises, Open Boat Tours & more.',
};

export default async function AllActivitiesPage() {
  const [cmsActivities, homeData, settingsData] = await Promise.all([
    sanityFetch<Activity[]>({
      query: servicesQuery,
      fallback: activities,
    }),
    sanityFetch<HomePageData | null>({
      query: homePageQuery,
      fallback: null,
    }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sanityFetch<any | null>({
      query: websiteSettingsQuery,
      fallback: null,
    }),
  ]);

  const list = (cmsActivities && cmsActivities.length > 0 ? cmsActivities : activities).map(
    (act) => ({
      ...act,
      image:
        urlForImage(act.image) ||
        (typeof act.image === 'string' ? act.image : ''),
    })
  );

  const sectionTitle = homeData?.activitiesSectionTitle || 'Backwater';
  const sectionHighlight = homeData?.activitiesSectionHighlight || 'Activities';
  const sectionSubtitle =
    homeData?.activitiesSectionSubtitle ||
    "Experience thrilling speed boats, eco kayaking, scenic shikaras, and open boats across Kerala's most beautiful backwaters.";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pt-20 sm:pt-24 flex flex-col justify-between w-full max-w-full overflow-x-hidden">
      <Navbar
        whatsappNumber={settingsData?.primaryWhatsApp}
        supportPhone={settingsData?.supportPhone}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-10 flex-1 w-full">
        {/* Breadcrumb & Back Link */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-400 font-medium"
          >
            <Link href="/" className="hover:text-sky-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-700 font-medium">Activities</span>
          </nav>

          <Link
            href="/#activities"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-sky-600 transition-colors bg-white hover:bg-sky-50 px-3 py-1.5 rounded-full border border-slate-200 shadow-xs shrink-0"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8 sm:mb-10">
          <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-semibold text-slate-800 leading-[1.2]">
            {sectionTitle} <span className="text-sky-600">{sectionHighlight}</span>
          </h1>
          <p className="text-slate-500 text-[15px] sm:text-base mt-2 max-w-2xl leading-[1.7]">
            {sectionSubtitle}
          </p>
        </div>

        {/* All Activities Grid */}
        {list.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {list.map((act) => {
              const tag = act.tag || '';
              const duration = act.duration || '';
              const capacity = act.capacity || '';
              const price = act.price || 0;
              const unit = act.unit || '/ boat';
              const desc = act.desc || '';
              const chips = act.chips || [];

              return (
                <Link
                  key={act.id || act.slug}
                  href={`/activities/${normalizeSlug(act.slug)}`}
                  aria-label={`View details for ${act.title}`}
                  className="group relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#1c2923] via-[#131d19] to-[#0b120f] text-white shadow-xl shadow-black/20 hover:shadow-2xl hover:shadow-sky-950/40 transition-all duration-300 flex flex-col h-full border border-white/15 hover:border-sky-400/50 hover:-translate-y-1 cursor-pointer"
                >
                  <div className="relative h-52 w-full overflow-hidden bg-gradient-to-br from-[#1b2621] via-[#141e1a] to-[#0d1411]">
                    {act.image && (
                      <Image
                        src={act.image}
                        alt={act.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-108"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141e1a] via-[#141e1a]/25 to-transparent" />

                    {duration && (
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 text-xs font-semibold text-emerald-300 shadow-md">
                        <Clock size={12} className="text-emerald-300 shrink-0" />
                        <span>{duration}</span>
                      </div>
                    )}

                    {tag && (
                      <span className="absolute top-3 right-3 bg-sky-600/85 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-md border border-white/20">
                        {tag}
                      </span>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
                    <div className="space-y-2">
                      <h2 className="font-semibold text-base sm:text-lg text-white group-hover:text-sky-300 transition-colors tracking-tight leading-snug line-clamp-1">
                        {act.title}
                      </h2>

                      <div className="flex items-center gap-2 text-xs text-white/75 flex-wrap font-medium">
                        {capacity && (
                          <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-[11px]">
                            <Users size={12} className="text-sky-400 shrink-0" />
                            <span>{capacity}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-[11px]">
                          <ShieldCheck size={12} className="text-emerald-400 shrink-0" />
                          <span>Safety Gear</span>
                        </span>
                      </div>

                      {desc && (
                        <p className="text-white/70 text-xs leading-relaxed line-clamp-2">
                          {desc}
                        </p>
                      )}

                      {chips.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {chips.slice(0, 2).map((chip) => (
                            <span
                              key={chip}
                              className="inline-flex items-center bg-white/10 backdrop-blur-sm text-white/90 px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-white/10"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 mt-auto">
                      <div>
                        <span className="text-[10px] text-white/50 block font-normal uppercase tracking-wider">
                          Starts From
                        </span>
                        <div className="text-sky-400 font-bold text-base sm:text-lg leading-tight">
                          ₹{price.toLocaleString('en-IN')}
                          <span className="text-[11px] text-white/60 font-normal">
                            {' '}
                            {unit}
                          </span>
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-1.5 text-xs text-sky-300 font-semibold bg-sky-500/15 group-hover:bg-sky-500/25 border border-sky-400/30 px-3 py-1.5 rounded-full transition-colors shrink-0">
                        <span>View</span>
                        <span className="group-hover:translate-x-0.5 transition-transform">
                          →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 text-slate-500">
            No activities available right now. Please check back soon.
          </div>
        )}
      </main>

      <Footer settings={settingsData || undefined} />
    </div>
  );
}
