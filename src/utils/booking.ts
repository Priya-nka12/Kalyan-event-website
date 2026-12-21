// Synchronized verbatim with firebase-blueprint.json
export const EVENT_TYPES = [
  'Wedding & Reception',
  'Haldi / Mehendi & Home Decor',
  'Birthday Party',
  'Engagement / Roka',
  'Entry & Lighting Setup',
  'Other Special Occasion',
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export const BOOKING_STATUSES = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const BOOKING_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 60,
  PHONE_MIN: 8,
  PHONE_MAX: 15,
  PHONE_PATTERN: /^[0-9+\s\-]+$/,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  GUEST_MIN: 10,
  GUEST_MAX: 5000,
  VENUE_MIN: 3,
  VENUE_MAX: 160,
  NOTES_MAX: 500,
  QUERY_LIMIT: 50,
} as const;

export interface BookingDraft {
  customerName: string;
  phone: string;
  eventType: string;
  eventDate: string;
  guestCount: string;
  venue: string;
  notes: string;
}

export interface SanitizedBookingPayload {
  customerName: string;
  phone: string;
  eventType: EventType;
  eventDate: string;
  guestCount: number;
  venue: string;
  notes: string;
  status: 'pending';
}

export interface BookingValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: SanitizedBookingPayload;
}

export function getTodayIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateBookingDraft(
  draft: BookingDraft,
  todayIso: string = getTodayIso(),
): BookingValidationResult {
  const customerName = draft.customerName.trim();
  const phone = draft.phone.trim();
  const eventType = draft.eventType.trim();
  const eventDate = draft.eventDate.trim();
  const venue = draft.venue.trim();
  const notes = draft.notes.trim();
  const rawGuests = draft.guestCount.trim();

  if (customerName.length < BOOKING_LIMITS.NAME_MIN) {
    return { valid: false, error: 'Please enter your full name.' };
  }
  if (customerName.length > BOOKING_LIMITS.NAME_MAX) {
    return { valid: false, error: `Name must be ${BOOKING_LIMITS.NAME_MAX} characters or fewer.` };
  }

  const digitsCount = phone.replace(/\D/g, '').length;
  if (
    phone.length < BOOKING_LIMITS.PHONE_MIN ||
    phone.length > BOOKING_LIMITS.PHONE_MAX ||
    !BOOKING_LIMITS.PHONE_PATTERN.test(phone) ||
    digitsCount < 8
  ) {
    return { valid: false, error: 'Please enter a valid contact phone number.' };
  }

  if (!EVENT_TYPES.includes(eventType as EventType)) {
    return { valid: false, error: 'Please select a valid event type.' };
  }

  if (!BOOKING_LIMITS.DATE_PATTERN.test(eventDate)) {
    return { valid: false, error: 'Please choose your preferred event date.' };
  }
  if (eventDate < todayIso) {
    return { valid: false, error: 'Event date cannot be in the past.' };
  }

  let guestCount = 0;
  if (rawGuests) {
    const parsed = Number(rawGuests);
    if (
      !Number.isInteger(parsed) ||
      parsed < BOOKING_LIMITS.GUEST_MIN ||
      parsed > BOOKING_LIMITS.GUEST_MAX
    ) {
      return {
        valid: false,
        error: `Guest count should be between ${BOOKING_LIMITS.GUEST_MIN} and ${BOOKING_LIMITS.GUEST_MAX}.`,
      };
    }
    guestCount = parsed;
  }

  if (venue.length < BOOKING_LIMITS.VENUE_MIN) {
    return { valid: false, error: 'Please enter the event venue or locality.' };
  }
  if (venue.length > BOOKING_LIMITS.VENUE_MAX) {
    return { valid: false, error: `Venue must be ${BOOKING_LIMITS.VENUE_MAX} characters or fewer.` };
  }

  if (notes.length > BOOKING_LIMITS.NOTES_MAX) {
    return { valid: false, error: `Notes must be ${BOOKING_LIMITS.NOTES_MAX} characters or fewer.` };
  }

  return {
    valid: true,
    sanitized: {
      customerName,
      phone,
      eventType: eventType as EventType,
      eventDate,
      guestCount,
      venue,
      notes,
      status: 'pending',
    },
  };
}

export function formatBookingRef(docId: string): string {
  const clean = docId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
  return `KEB-${clean || 'BOOKED'}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!BOOKING_LIMITS.DATE_PATTERN.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function buildBookingWhatsAppUrl(
  whatsappBase: string,
  refCode: string,
  booking: Omit<SanitizedBookingPayload, 'status'>,
): string {
  const lines = [
    `Hello Kalyan Event Business, I submitted an event booking request.`,
    `Ref: ${refCode}`,
    `Name: ${booking.customerName}`,
    `Phone: ${booking.phone}`,
    `Event: ${booking.eventType}`,
    `Date: ${formatDisplayDate(booking.eventDate)}`,
    `Venue: ${booking.venue}`,
  ];
  if (booking.guestCount > 0) {
    lines.push(`Guests: approx. ${booking.guestCount}`);
  }
  if (booking.notes) {
    lines.push(`Notes: ${booking.notes}`);
  }
  return `${whatsappBase}?text=${encodeURIComponent(lines.join('\n'))}`;
}
