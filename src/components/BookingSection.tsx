import { FormEvent, useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { REVIEW_SUMMARY, STORE_INFO } from '../data/store';
import {
  BOOKING_LIMITS,
  buildBookingWhatsAppUrl,
  EVENT_TYPES,
  formatBookingRef,
  formatDisplayDate,
  getTodayIso,
  SanitizedBookingPayload,
  validateBookingDraft,
} from '../utils/booking';

interface BookingSectionProps {
  selectedEventType: string;
  onEventTypeConsumed?: () => void;
}

const BOOKINGS_COLLECTION = 'bookings';

interface ConfirmedBooking {
  refCode: string;
  details: Omit<SanitizedBookingPayload, 'status'>;
  whatsappUrl: string;
}

export function BookingSection({ selectedEventType }: BookingSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState<string>(selectedEventType || EVENT_TYPES[0]);
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [venue, setVenue] = useState('');
  const [notes, setNotes] = useState('');

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [copiedField, setCopiedField] = useState<'address' | 'phone' | null>(null);

  useEffect(() => {
    if (selectedEventType) {
      setEventType(selectedEventType);
    }
  }, [selectedEventType]);

  const todayIso = getTodayIso();

  const handleCopy = async (value: string, field: 'address' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateBookingDraft(
      { customerName, phone, eventType, eventDate, guestCount, venue, notes },
      todayIso,
    );

    if (!validation.valid || !validation.sanitized) {
      setFormError(validation.error ?? 'Please review your booking details.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    try {
      const docRef = await addDoc(collection(db, BOOKINGS_COLLECTION), {
        ...validation.sanitized,
        createdAt: serverTimestamp(),
      });
      const refCode = formatBookingRef(docRef.id);
      const { status: _status, ...details } = validation.sanitized;
      const whatsappUrl = buildBookingWhatsAppUrl(
        STORE_INFO.whatsappHref,
        refCode,
        details,
      );

      setConfirmed({ refCode, details, whatsappUrl });
      setCustomerName('');
      setPhone('');
      setEventDate('');
      setGuestCount('');
      setVenue('');
      setNotes('');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, BOOKINGS_COLLECTION);
      } catch {
        // Logged structurally by handleFirestoreError
      }
      setFormError(
        'We could not save your booking online right now. Please call 078276 53836 or try again shortly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="scroll-mt-20 py-20 md:py-28">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Contact & Location Column */}
          <div id="contact" className="scroll-mt-24 lg:col-span-5">
            <p className="text-[13px] text-ink-soft tracking-[0.03em]">
              Contact &amp; Location
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.12] font-medium text-ink">
              Plan your celebration with Kalyan Event
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-ink-muted">
              Serving weddings, haldi-mehendi, birthdays, and special occasions across Sector 48,
              Faridabad and nearby areas. Reserve your date online or speak with our team directly.
            </p>

            <div className="mt-9 space-y-6 border-t border-hairline pt-7">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-4 h-4 text-accent mt-1 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <div>
                    <p className="text-[12px] text-ink-soft">Office Address</p>
                    <address className="mt-1 not-italic text-[15px] leading-[1.58] text-ink">
                      <a
                        href={STORE_INFO.mapsHref}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-accent transition-colors"
                      >
                        {STORE_INFO.addressLine1}
                        <br />
                        {STORE_INFO.addressLine2}
                        <br />
                        {STORE_INFO.addressLine3}
                      </a>
                    </address>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(STORE_INFO.fullAddress, 'address')}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer pt-5"
                  aria-label="Copy office address"
                >
                  {copiedField === 'address' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent" strokeWidth={1.8} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 pt-6 border-t border-hairline">
                <div className="flex items-start gap-3.5">
                  <Phone className="w-4 h-4 text-accent mt-1 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <div>
                    <p className="text-[12px] text-ink-soft">Phone &amp; WhatsApp</p>
                    <a
                      href={STORE_INFO.phoneHref}
                      className="mt-1 inline-block text-[18px] font-medium text-ink hover:text-accent transition-colors tabular-nums"
                    >
                      {STORE_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(STORE_INFO.phoneRaw, 'phone')}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer pt-5"
                  aria-label="Copy phone number"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent" strokeWidth={1.8} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="pt-6 border-t border-hairline flex items-center gap-3.5">
                <Star className="w-4 h-4 text-brass fill-brass shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <p className="text-[14px] text-ink tabular-nums">
                  <span className="font-medium">{REVIEW_SUMMARY.rating}</span>
                  <span className="text-ink-muted">
                    {' '}out of {REVIEW_SUMMARY.outOf} · {REVIEW_SUMMARY.totalRatings} customer ratings
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href={STORE_INFO.mapsHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-ink text-canvas text-[14px] font-medium hover:bg-accent transition-colors rounded-xs whitespace-nowrap"
              >
                Open in Google Maps
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              </a>
              <a
                href={STORE_INFO.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-hairline text-ink text-[14px] font-medium hover:border-ink transition-colors rounded-xs whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-accent" strokeWidth={1.6} aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Booking Form Column */}
          <div className="lg:col-span-7 bg-surface p-7 sm:p-10 md:p-12 border border-hairline">
            {confirmed ? (
              <div className="py-2">
                <div className="inline-flex items-center gap-2 text-[13px] font-medium text-accent">
                  <Check className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  Booking request received
                </div>
                <h3 className="mt-3 font-serif text-[32px] leading-[1.15] text-ink font-medium">
                  Thank you, {confirmed.details.customerName}.
                </h3>
                <p className="mt-3 text-[15px] leading-[1.65] text-ink-muted max-w-[50ch]">
                  Your request has been saved with reference{' '}
                  <span className="font-medium text-ink tabular-nums">{confirmed.refCode}</span>. Our
                  team will call you to confirm availability, decoration options, and quote details.
                </p>

                <dl className="mt-7 p-5 bg-canvas border border-hairline text-[14px] space-y-2.5">
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Reference</dt>
                    <dd className="font-medium text-ink tabular-nums">{confirmed.refCode}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Event</dt>
                    <dd className="text-ink text-right">{confirmed.details.eventType}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Date</dt>
                    <dd className="text-ink tabular-nums">
                      {formatDisplayDate(confirmed.details.eventDate)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Venue</dt>
                    <dd className="text-ink text-right">{confirmed.details.venue}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Phone</dt>
                    <dd className="text-ink tabular-nums">{confirmed.details.phone}</dd>
                  </div>
                  {confirmed.details.guestCount > 0 && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-soft">Guests</dt>
                      <dd className="text-ink tabular-nums">
                        approx. {confirmed.details.guestCount}
                      </dd>
                    </div>
                  )}
                  {confirmed.details.notes && (
                    <div className="pt-2.5 border-t border-hairline">
                      <dt className="text-ink-soft text-[12px]">Notes</dt>
                      <dd className="mt-1 text-ink whitespace-pre-line">{confirmed.details.notes}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href={confirmed.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-accent text-canvas text-[14px] font-medium hover:bg-accent-hover transition-colors rounded-xs whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    Send Copy on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setConfirmed(null)}
                    className="px-5 py-3 text-[14px] font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
                  >
                    Book another event
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="flex items-center gap-2 text-[13px] text-accent font-medium">
                  <Calendar className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  Online Event Booking
                </div>
                <h3 className="mt-2 font-serif text-[28px] md:text-[34px] leading-[1.12] font-medium text-ink">
                  Reserve your event date
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink-muted">
                  Share your event date, venue, and preferences. Your booking request is saved
                  instantly and our team follows up at{' '}
                  <a
                    href={STORE_INFO.phoneHref}
                    className="text-ink underline underline-offset-4 tabular-nums"
                  >
                    {STORE_INFO.phoneDisplay}
                  </a>
                  .
                </p>

                <div className="mt-8 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="booking-name" className="block text-[13px] font-medium text-ink mb-2">
                        Full name
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        maxLength={BOOKING_LIMITS.NAME_MAX}
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="e.g. Rohit Sharma"
                        className="w-full px-4 py-3 bg-canvas border border-hairline text-[15px] text-ink placeholder:text-ink-soft/70 focus:outline-none focus:border-accent transition-colors rounded-xs"
                      />
                    </div>

                    <div>
                      <label htmlFor="booking-phone" className="block text-[13px] font-medium text-ink mb-2">
                        Phone number
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        maxLength={BOOKING_LIMITS.PHONE_MAX}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="10-digit mobile number"
                        className="w-full px-4 py-3 bg-canvas border border-hairline text-[15px] text-ink placeholder:text-ink-soft/70 focus:outline-none focus:border-accent transition-colors rounded-xs tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="booking-event-type" className="block text-[13px] font-medium text-ink mb-2">
                        Event type
                      </label>
                      <select
                        id="booking-event-type"
                        value={eventType}
                        onChange={(e) => {
                          setEventType(e.target.value);
                          if (formError) setFormError('');
                        }}
                        className="w-full px-4 py-3 bg-canvas border border-hairline text-[15px] text-ink focus:outline-none focus:border-accent transition-colors rounded-xs"
                      >
                        {EVENT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="booking-date" className="block text-[13px] font-medium text-ink mb-2">
                        Event date
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        min={todayIso}
                        value={eventDate}
                        onChange={(e) => {
                          setEventDate(e.target.value);
                          if (formError) setFormError('');
                        }}
                        className="w-full px-4 py-3 bg-canvas border border-hairline text-[15px] text-ink focus:outline-none focus:border-accent transition-colors rounded-xs tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                    <div className="sm:col-span-8">
                      <label htmlFor="booking-venue" className="block text-[13px] font-medium text-ink mb-2">
                        Venue / locality
                      </label>
                      <input
                        id="booking-venue"
                        type="text"
                        maxLength={BOOKING_LIMITS.VENUE_MAX}
                        value={venue}
                        onChange={(e) => {
                          setVenue(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="e.g. Sector 48, Faridabad or banquet name"
                        className="w-full px-4 py-3 bg-canvas border border-hairline text-[15px] text-ink placeholder:text-ink-soft/70 focus:outline-none focus:border-accent transition-colors rounded-xs"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label htmlFor="booking-guests" className="block text-[13px] font-medium text-ink mb-2">
                        Guests (optional)
                      </label>
                      <input
                        id="booking-guests"
                        type="number"
                        min={BOOKING_LIMITS.GUEST_MIN}
                        max={BOOKING_LIMITS.GUEST_MAX}
                        value={guestCount}
                        onChange={(e) => {
                          setGuestCount(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="e.g. 200"
                        className="w-full px-4 py-3 bg-canvas border border-hairline text-[15px] text-ink placeholder:text-ink-soft/70 focus:outline-none focus:border-accent transition-colors rounded-xs tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <label htmlFor="booking-notes" className="block text-[13px] font-medium text-ink">
                        Decoration preferences &amp; notes (optional)
                      </label>
                      <span className="text-[12px] text-ink-soft tabular-nums">
                        {notes.length} / {BOOKING_LIMITS.NOTES_MAX}
                      </span>
                    </div>
                    <textarea
                      id="booking-notes"
                      rows={3}
                      maxLength={BOOKING_LIMITS.NOTES_MAX}
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Color theme, canopy / tunnel lights, home facade draping, stage backdrop, or preferred call time."
                      className="w-full px-4 py-3 bg-canvas border border-hairline text-[15px] text-ink placeholder:text-ink-soft/70 focus:outline-none focus:border-accent transition-colors rounded-xs resize-y"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-[13px] text-[#9b2c2c]">
                      {formError}
                    </p>
                  )}

                  <div className="pt-1 flex flex-wrap items-center gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-7 py-3.5 bg-accent text-canvas text-[14px] font-medium hover:bg-accent-hover transition-colors duration-200 rounded-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {submitting ? 'Saving booking…' : 'Confirm Booking Request'}
                    </button>
                    <p className="text-[12px] text-ink-soft">
                      No advance payment needed to reserve your inquiry.
                    </p>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
