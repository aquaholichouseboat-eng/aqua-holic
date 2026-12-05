import type { CruiseTypeKey } from '@/data/houseboats';

const DEFAULT_WHATSAPP_NUMBER = '919876543210';

/**
 * Resolve the active AQUA_HOLIC WhatsApp business number in priority order:
 * 1. Configured Sanity number (websiteSettings.primaryWhatsApp / contactInfo)
 * 2. NEXT_PUBLIC_WHATSAPP_NUMBER env var
 * 3. Existing project fallback number
 *
 * Automatically normalizes 10-digit Indian mobile numbers (e.g. 9747362645 -> 919747362645)
 * so wa.me links work reliably.
 */
export function resolveWhatsAppNumber(cmsNumber?: string | null): string {
  const candidates = [
    cmsNumber,
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
    DEFAULT_WHATSAPP_NUMBER,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    let digits = candidate.replace(/\D/g, '');
    if (digits.length === 11 && digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    if (digits.length === 10) {
      digits = `91${digits}`;
    }
    if (digits.length >= 10) {
      return digits;
    }
  }

  return DEFAULT_WHATSAPP_NUMBER;
}

/**
 * Resolve display and tel: phone numbers from Sanity Site Settings.
 */
export function resolveSupportPhone(cmsPhone?: string | null): {
  display: string;
  tel: string;
} {
  const raw = (cmsPhone || '').trim() || '+91 98765 43210';
  const digits = raw.replace(/\D/g, '');
  let tel = raw.replace(/\s+/g, '');
  if (digits.length === 10) {
    tel = `+91${digits}`;
  } else if (!tel.startsWith('+') && digits.length >= 10) {
    tel = `+${digits}`;
  }
  return {
    display: raw,
    tel,
  };
}

export interface HouseboatWhatsAppPayload {
  houseboatName: string;
  categoryLabel: string;
  bedrooms?: number;
  houseboatUrl?: string;
  cruiseTypeLabel: string;
  cruiseTypeKey: CruiseTypeKey;
  checkInDate: string;
  checkOutDate?: string;
  boardingTime: string;
  returnTime: string;
  nights?: number;
  adults: number;
  children: number;
  childrenAges?: string[];
  totalGuests: number;
  foodPreference: string;
  acPreference: string;
  selectedActivities: string[];
  specialRequests?: string;
  additionalNotes?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  estimatedPriceText?: string;
}

/**
 * Build the structured WhatsApp booking enquiry message for AQUA_HOLIC.
 */
export function buildHouseboatWhatsAppMessage(payload: HouseboatWhatsAppPayload): string {
  const lines: string[] = [
    'Hello AQUA_HOLIC,',
    '',
    'I would like to enquire about a houseboat booking.',
    '',
    'HOUSEBOAT DETAILS',
    `Houseboat: ${payload.houseboatName}`,
    `Category: ${payload.categoryLabel}`,
  ];

  if (payload.bedrooms) {
    lines.push(`Bedrooms: ${payload.bedrooms}`);
  }
  if (payload.houseboatUrl) {
    lines.push(`Houseboat Link: ${payload.houseboatUrl}`);
  }

  lines.push(
    '',
    'CRUISE DETAILS',
    `Cruise Type: ${payload.cruiseTypeLabel}`,
    `Check-in Date: ${payload.checkInDate}`
  );

  if (payload.cruiseTypeKey !== 'dayCruise' && payload.checkOutDate) {
    lines.push(`Check-out Date: ${payload.checkOutDate}`);
  }

  lines.push(
    `Boarding Time: ${payload.boardingTime}`,
    `Return Time: ${payload.returnTime}`
  );

  if (payload.cruiseTypeKey !== 'dayCruise' && payload.nights) {
    lines.push(`Number of Nights: ${payload.nights}`);
  }

  lines.push(
    '',
    'GUEST DETAILS',
    `Adults: ${payload.adults}`,
    `Children: ${payload.children}`
  );

  if (payload.children > 0 && payload.childrenAges && payload.childrenAges.length > 0) {
    lines.push(`Children Ages: ${payload.childrenAges.join(', ')}`);
  }

  lines.push(
    `Total Guests: ${payload.totalGuests}`,
    '',
    'PREFERENCES',
    `Food: ${payload.foodPreference}`,
    `AC: ${payload.acPreference}`,
    `Activities: ${payload.selectedActivities.length > 0 ? payload.selectedActivities.join(', ') : 'None selected'}`
  );

  const combinedRequests = [payload.specialRequests, payload.additionalNotes]
    .map((v) => v?.trim())
    .filter(Boolean)
    .join(' | ');

  lines.push(
    `Special Requests: ${combinedRequests || 'None'}`,
    '',
    'CUSTOMER DETAILS',
    `Name: ${payload.customerName}`,
    `WhatsApp: ${payload.customerPhone}`
  );

  if (payload.customerEmail && payload.customerEmail.trim()) {
    lines.push(`Email: ${payload.customerEmail.trim()}`);
  }

  if (payload.estimatedPriceText) {
    lines.push('', `Estimated Reference: ${payload.estimatedPriceText}`);
  }

  lines.push(
    '',
    'Please check availability and send me the final price.',
    '',
    'Thank you.'
  );

  return lines.join('\n');
}

/**
 * Generate a safe wa.me link using encodeURIComponent.
 */
export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanNumber = resolveWhatsAppNumber(phoneNumber);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
