import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingWhatsAppUrl,
  formatBookingRef,
  formatDisplayDate,
  validateBookingDraft,
} from './booking';

test('validateBookingDraft accepts valid complete booking and optional guests', () => {
  const res = validateBookingDraft(
    {
      customerName: '  Rohit Sharma  ',
      phone: '078276 53836',
      eventType: 'Wedding & Reception',
      eventDate: '2027-02-14',
      guestCount: '250',
      venue: 'Sector 48, Faridabad',
      notes: 'Pink drapes and fairy light tunnel entrance.',
    },
    '2026-12-21',
  );
  assert.equal(res.valid, true);
  assert.deepEqual(res.sanitized, {
    customerName: 'Rohit Sharma',
    phone: '078276 53836',
    eventType: 'Wedding & Reception',
    eventDate: '2027-02-14',
    guestCount: 250,
    venue: 'Sector 48, Faridabad',
    notes: 'Pink drapes and fairy light tunnel entrance.',
    status: 'pending',
  });

  const optionalGuests = validateBookingDraft(
    {
      customerName: 'Neha Verma',
      phone: '9876543210',
      eventType: 'Birthday Party',
      eventDate: '2026-12-25',
      guestCount: '',
      venue: 'Pocket A, Faridabad',
      notes: '',
    },
    '2026-12-21',
  );
  assert.equal(optionalGuests.valid, true);
  assert.equal(optionalGuests.sanitized?.guestCount, 0);
});

test('validateBookingDraft rejects past date, bad phone, invalid event type, and out-of-range guests', () => {
  const base = {
    customerName: 'Amit Kumar',
    phone: '9876543210',
    eventType: 'Wedding & Reception',
    eventDate: '2027-01-10',
    guestCount: '100',
    venue: 'Faridabad',
    notes: '',
  };

  assert.equal(validateBookingDraft({ ...base, eventDate: '2026-12-01' }, '2026-12-21').valid, false);
  assert.equal(validateBookingDraft({ ...base, phone: '1234' }, '2026-12-21').valid, false);
  assert.equal(validateBookingDraft({ ...base, eventType: 'Concert' }, '2026-12-21').valid, false);
  assert.equal(validateBookingDraft({ ...base, guestCount: '5' }, '2026-12-21').valid, false);
  assert.equal(validateBookingDraft({ ...base, guestCount: '9999' }, '2026-12-21').valid, false);
  assert.equal(validateBookingDraft({ ...base, venue: 'Hi' }, '2026-12-21').valid, false);
});

test('formatBookingRef and formatDisplayDate produce clean readable outputs', () => {
  assert.equal(formatBookingRef('a9f3-b2c1d0'), 'KEB-A9F3B2');
  assert.match(formatDisplayDate('2027-02-14'), /14 Feb 2027/);
});

test('buildBookingWhatsAppUrl encodes booking summary cleanly', () => {
  const url = buildBookingWhatsAppUrl('https://wa.me/917827653836', 'KEB-123456', {
    customerName: 'Karan Singh',
    phone: '9876543210',
    eventType: 'Birthday Party',
    eventDate: '2027-01-20',
    guestCount: 80,
    venue: 'Sector 48, Faridabad',
    notes: 'Warm lights',
  });
  assert.ok(url.startsWith('https://wa.me/917827653836?text='));
  assert.ok(decodeURIComponent(url).includes('KEB-123456'));
  assert.ok(decodeURIComponent(url).includes('approx. 80'));
});
