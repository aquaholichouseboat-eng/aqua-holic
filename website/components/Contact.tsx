'use client';

import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { resolveSupportPhone, resolveWhatsAppNumber } from '@/lib/whatsapp';

interface ContactProps {
  data?: {
    sectionTitle?: string;
    sectionHighlight?: string;
    sectionSubtitle?: string;
    whatsappTag?: string;
    whatsappHeading?: string;
    whatsappDesc?: string;
    whatsappNumber?: string;
    whatsappRaw?: string;
    phoneTag?: string;
    phoneHeading?: string;
    phoneDesc?: string;
    phone?: string;
    phoneRaw?: string;
    workingHours?: string;
    locationTag?: string;
    addressTitle?: string;
    addressLine1?: string;
    addressLine2?: string;
    email?: string;
    googleMapsUrl?: string;
    instagramUrl?: string;
    facebookUrl?: string;
  };
  whatsappNumber?: string | null;
  supportPhone?: string | null;
  supportEmail?: string | null;
  googleMapsUrl?: string | null;
}

export default function Contact({
  data,
  whatsappNumber,
  supportPhone,
  supportEmail,
  googleMapsUrl,
}: ContactProps) {
  const resolvedPhone = resolveSupportPhone(data?.phone || data?.phoneRaw || supportPhone);
  const phone = data?.phone || resolvedPhone.display;
  const phoneRaw = resolvedPhone.tel;
  const waRaw = resolveWhatsAppNumber(data?.whatsappRaw || data?.whatsappNumber || whatsappNumber);
  const waNumber = data?.whatsappNumber || resolveSupportPhone(waRaw).display;
  const email = (data?.email || supportEmail || 'aquaholichouseboat@gmail.com').trim();
  const addressTitle = data?.addressTitle || 'Punnamada Jetty';
  const addressLine1 = data?.addressLine1 || 'Finishing Point Road, Punnamada,';
  const addressLine2 = data?.addressLine2 || 'Alleppey (Alappuzha), Kerala 688013';
  const workingHours = data?.workingHours || '6:00 AM – 10:00 PM Daily';
  const sectionTitle = data?.sectionTitle || 'Get in Touch with';
  const sectionHighlight = data?.sectionHighlight || 'AquaHolic';
  const sectionSubtitle =
    data?.sectionSubtitle ||
    'No login required. Reach us directly via WhatsApp, direct call, or email for instant houseboat quotes and availability.';
  const whatsappTag = data?.whatsappTag || 'Fastest Response';
  const whatsappHeading = data?.whatsappHeading || 'Chat on WhatsApp';
  const whatsappDesc =
    data?.whatsappDesc ||
    'Receive live houseboat photos, customized itineraries, and instant quotes directly on WhatsApp.';
  const phoneTag = data?.phoneTag || 'Call Our Coordinator';
  const phoneHeading = data?.phoneHeading || 'Direct Phone Call';
  const phoneDesc =
    data?.phoneDesc ||
    'Speak directly with our Alleppey cruise manager for same-day bookings and special dietary requests.';
  const locationTag = data?.locationTag || 'Boarding Jetty & Email';
  const resolvedMapsUrl =
    data?.googleMapsUrl ||
    googleMapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(addressTitle + ' ' + addressLine1 + ' ' + addressLine2)}`;
  const instagramUrl = data?.instagramUrl || 'https://www.instagram.com/';
  const facebookUrl = data?.facebookUrl || 'https://www.facebook.com/';

  return (
    <section id="contact" className="py-[15px] bg-gradient-to-b from-slate-50 via-sky-50/30 to-slate-50 border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-8">
        {/* Desktop Header */}
        <div className="hidden md:block text-center max-w-2xl mx-auto mb-[15px]">
          <h2 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-semibold text-slate-800 leading-[1.2]">
            {sectionTitle} <span className="text-sky-600">{sectionHighlight}</span>
          </h2>
          <p className="text-slate-500 text-[15px] sm:text-base mt-2 leading-[1.7]">
            {sectionSubtitle}
          </p>
        </div>

        {/* Mobile View: Warm Cream Card with 3 Side-by-Side Tiles */}
        <div className="md:hidden relative overflow-hidden rounded-3xl bg-[#faf6ef] border border-[#e7dfd1] px-3.5 py-5 shadow-md">
          {/* Subtle Top-Left Palm Leaf Accent */}
          <svg
            viewBox="0 0 120 120"
            className="absolute -top-3 -left-3 w-24 h-24 text-slate-400/20 pointer-events-none"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 108 C22 72, 46 44, 96 18 C70 46, 52 72, 42 108 Z" />
            <path d="M6 88 C18 58, 42 36, 86 14 C60 40, 40 62, 26 92 Z" />
            <path d="M26 112 C38 78, 60 54, 108 30 C82 56, 66 80, 56 112 Z" />
          </svg>

          {/* Card Header */}
          <div className="relative z-10 text-center mb-4">
            <div className="flex items-center justify-center gap-2 mb-1.5">
              <span className="h-[1px] w-7 bg-sky-500/60" />
              <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#0f2544]">
                Contact Us
              </span>
              <span className="h-[1px] w-7 bg-sky-500/60" />
            </div>
            <h2 className="font-playfair text-[24px] font-bold text-[#0f2544] leading-tight">
              {sectionTitle} <span className="text-sky-600">{sectionHighlight}</span>
            </h2>
            <p className="text-[11px] text-slate-600 mt-1 leading-snug max-w-xs mx-auto">
              {sectionSubtitle}
            </p>
          </div>

          {/* 2-Column Top Row: WhatsApp + Direct Call */}
          <div className="relative z-10 grid grid-cols-2 gap-2.5">
            {/* Tile 1: WhatsApp */}
            <a
              href={`https://wa.me/${waRaw}?text=Hello%20Aquaholic,%20I%20would%20like%20to%20enquire%20about%20houseboat%20booking`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-2xl p-3.5 border border-slate-200/70 shadow-xs flex flex-col items-center justify-between text-center min-h-[138px] active:scale-98 transition-transform"
            >
              <span className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xs">
                <WhatsAppIcon size={18} className="text-white fill-white" />
              </span>
              <div className="my-1.5 min-w-0 w-full">
                <p className="font-bold text-sm text-[#0f2544] leading-tight">
                  Message
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                  {waNumber}
                </p>
              </div>
              <span className="w-7 h-7 rounded-full bg-[#0a2342] text-white flex items-center justify-center text-xs font-bold">
                →
              </span>
            </a>

            {/* Tile 2: Direct Call */}
            <a
              href={`tel:${phoneRaw}`}
              className="bg-white rounded-2xl p-3.5 border border-slate-200/70 shadow-xs flex flex-col items-center justify-between text-center min-h-[138px] active:scale-98 transition-transform"
            >
              <span className="w-9 h-9 rounded-full bg-sky-600 text-white flex items-center justify-center shadow-xs">
                <Phone size={16} />
              </span>
              <div className="my-1.5 min-w-0 w-full">
                <p className="font-bold text-sm text-[#0f2544] leading-tight">
                  Direct Call
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                  {phone}
                </p>
              </div>
              <span className="w-7 h-7 rounded-full bg-[#0a2342] text-white flex items-center justify-center text-xs font-bold">
                →
              </span>
            </a>
          </div>

          {/* Full-Width Straight Row Below: Location & View Maps */}
          <a
            href={resolvedMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-2.5 bg-white rounded-2xl p-3.5 border border-slate-200/70 shadow-xs flex items-center justify-between gap-3 active:scale-99 transition-transform"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin size={17} />
              </span>
              <div className="min-w-0">
                <p className="font-bold text-[11px] uppercase tracking-wide text-amber-800 leading-tight">
                  {addressTitle}
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  {addressLine1} {addressLine2}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200 text-[#0f2544] text-[11px] font-bold px-3 py-1.5 rounded-full shrink-0">
              <MapPin size={11} className="text-[#0a2342]" />
              <span>View Maps</span>
            </span>
          </a>

          {/* Bottom Strip: Working Hours, Email & Social Icons */}
          <div className="relative z-10 mt-3.5 pt-3 border-t border-[#e7dfd1] flex items-center justify-between gap-2">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#0f2544] font-medium">
                <Clock size={12} className="text-[#0a2342] shrink-0" />
                <span className="truncate">{workingHours}</span>
              </div>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-1.5 text-[10.5px] text-[#0f2544] font-medium truncate"
              >
                <Mail size={12} className="text-[#0a2342] shrink-0" />
                <span className="truncate">{email}</span>
              </a>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-[#0f2544] hover:text-pink-600 flex items-center justify-center shadow-xs"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-[#0f2544] hover:text-blue-600 flex items-center justify-center shadow-xs"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Desktop Direct Contact Glassmorphism Cards Grid */}
        <div className="hidden md:grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Card 1: WhatsApp Instant Booking */}
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 sm:p-7 border border-white/90 shadow-lg shadow-slate-200/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#25D366]/15 text-[#25D366] flex items-center justify-center mb-5 border border-[#25D366]/30 shadow-sm">
                <WhatsAppIcon size={24} />
              </div>
              <span className="text-[#25D366] text-xs font-semibold uppercase tracking-wider block mb-1">
                {whatsappTag}
              </span>
              <h3 className="font-playfair text-xl font-semibold text-slate-800 mb-2 leading-[1.2]">
                {whatsappHeading}
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-[1.7] mb-6">
                {whatsappDesc}
              </p>
            </div>
            <a
              href={`https://wa.me/${waRaw}?text=Hello%20Aquaholic,%20I%20would%20like%20to%20enquire%20about%20houseboat%20booking`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl font-semibold text-sm transition-all shadow-md shadow-[#25D366]/25 hover:shadow-[#25D366]/40 active:scale-98 cursor-pointer"
            >
              <WhatsAppIcon size={18} className="text-white fill-white" />
              <span>Message {waNumber}</span>
            </a>
          </div>

          {/* Card 2: Phone Hotline */}
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 sm:p-7 border border-white/90 shadow-lg shadow-slate-200/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-600 flex items-center justify-center mb-5 border border-sky-500/20 shadow-sm">
                <Phone size={24} />
              </div>
              <span className="text-sky-600 text-xs font-semibold uppercase tracking-wider block mb-1">
                {phoneTag}
              </span>
              <h3 className="font-playfair text-xl font-semibold text-slate-800 mb-2 leading-[1.2]">
                {phoneHeading}
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-[1.7] mb-2">
                {phoneDesc}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-6">
                <Clock size={13} className="text-sky-500" />
                <span>{workingHours}</span>
              </div>
            </div>
            <a
              href={`tel:${phoneRaw}`}
              className="flex items-center justify-center gap-2 w-full py-3 bg-sky-500 hover:bg-sky-600 text-white rounded-xl font-semibold text-sm transition-all shadow-md shadow-sky-500/20 hover:shadow-sky-500/35 cursor-pointer"
            >
              <Phone size={16} />
              <span>Call {phone}</span>
            </a>
          </div>

          {/* Card 3: Boarding Jetty & Email */}
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 sm:p-7 border border-white/90 shadow-lg shadow-slate-200/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-5 border border-amber-500/20 shadow-sm">
                <MapPin size={24} />
              </div>
              <span className="text-amber-600 text-xs font-semibold uppercase tracking-wider block mb-1">
                {locationTag}
              </span>
              <h3 className="font-playfair text-xl font-semibold text-slate-800 mb-2 leading-[1.2]">
                {addressTitle}
              </h3>
              <p className="text-slate-700 font-medium text-xs sm:text-sm mb-1">
                {addressLine1}
              </p>
              <p className="text-slate-400 text-xs mb-3">
                {addressLine2}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-6">
                <Mail size={13} className="text-amber-600" />
                <a href={`mailto:${email}`} className="hover:text-sky-600 font-semibold underline">
                  {email}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={resolvedMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-semibold text-xs text-center transition-colors shadow-sm"
              >
                View on Google Maps
              </a>
              <a
                href={`mailto:${email}`}
                className="px-4 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-semibold text-xs transition-colors shadow-sm"
              >
                Email
              </a>
            </div>
          </div>
        </div>

        {/* Desktop Social Media Icons (Instagram & Facebook) */}
        <div className="hidden md:flex mt-6 items-center justify-center gap-3">
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/80 backdrop-blur-md border border-slate-200/90 text-slate-700 hover:text-pink-600 hover:border-pink-300 shadow-xs transition-all text-xs sm:text-sm font-semibold"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <span>Instagram</span>
          </a>

          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/80 backdrop-blur-md border border-slate-200/90 text-slate-700 hover:text-blue-600 hover:border-blue-300 shadow-xs transition-all text-xs sm:text-sm font-semibold"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </svg>
            <span>Facebook</span>
          </a>
        </div>
      </div>
    </section>
  );
}
