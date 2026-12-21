import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { Phone, RefreshCw, Trash2, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BOOKING_LIMITS,
  BOOKING_STATUSES,
  BookingStatus,
  formatBookingRef,
  formatDisplayDate,
} from '../utils/booking';

interface BookingRecord {
  id: string;
  customerName: string;
  phone: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  venue: string;
  notes: string;
  status: BookingStatus;
  createdAtLabel: string;
}

interface BookingAdminDrawerProps {
  open: boolean;
  onClose: () => void;
}

const BOOKINGS_COLLECTION = 'bookings';

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function BookingAdminDrawer({ open, onClose }: BookingAdminDrawerProps) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const q = query(
        collection(db, BOOKINGS_COLLECTION),
        orderBy('createdAt', 'desc'),
        limit(BOOKING_LIMITS.QUERY_LIMIT),
      );
      const snapshot = await getDocs(q);
      const items: BookingRecord[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        const createdAtLabel =
          d.createdAt instanceof Timestamp
            ? d.createdAt.toDate().toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              })
            : 'Recent';
        return {
          id: snap.id,
          customerName: String(d.customerName ?? ''),
          phone: String(d.phone ?? ''),
          eventType: String(d.eventType ?? ''),
          eventDate: String(d.eventDate ?? ''),
          guestCount: typeof d.guestCount === 'number' ? d.guestCount : 0,
          venue: String(d.venue ?? ''),
          notes: String(d.notes ?? ''),
          status: (BOOKING_STATUSES.includes(d.status) ? d.status : 'pending') as BookingStatus,
          createdAtLabel,
        };
      });
      setBookings(items);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, BOOKINGS_COLLECTION);
      } catch {
        // Logged structurally
      }
      setError('Could not load bookings. Ensure you are signed in with the verified owner account.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void loadBookings();
    }
  }, [open]);

  if (!open) return null;

  const handleStatusChange = async (id: string, nextStatus: BookingStatus) => {
    setUpdatingId(id);
    setError('');
    try {
      await updateDoc(doc(db, BOOKINGS_COLLECTION, id), { status: nextStatus });
      setBookings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `${BOOKINGS_COLLECTION}/${id}`);
      } catch {
        // Logged structurally
      }
      setError('Could not update booking status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setUpdatingId(id);
    setError('');
    try {
      await deleteDoc(doc(db, BOOKINGS_COLLECTION, id));
      setBookings((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `${BOOKINGS_COLLECTION}/${id}`);
      } catch {
        // Logged structurally
      }
      setError('Could not remove booking.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Manage event bookings"
      className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-canvas h-full flex flex-col border-l border-hairline"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-hairline flex items-center justify-between gap-4">
          <div>
            <p className="text-[12px] text-ink-soft">Owner Dashboard</p>
            <h2 className="font-serif text-[28px] font-medium text-ink leading-tight">
              Event Bookings
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadBookings}
              disabled={loading}
              aria-label="Refresh bookings"
              className="w-10 h-10 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface rounded-xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bookings drawer"
              className="w-10 h-10 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface rounded-xs cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {error && (
            <p role="alert" className="text-[13px] text-[#9b2c2c]">
              {error}
            </p>
          )}

          {loading ? (
            <p className="text-[14px] text-ink-soft">Loading saved bookings…</p>
          ) : bookings.length === 0 ? (
            <div className="py-12 text-center border border-hairline bg-surface/50 px-6">
              <p className="font-serif text-[22px] text-ink">No bookings yet</p>
              <p className="mt-2 text-[14px] text-ink-muted">
                New event booking requests submitted on the site will appear here.
              </p>
            </div>
          ) : (
            bookings.map((booking) => (
              <article
                key={booking.id}
                className="p-5 bg-surface/60 border border-hairline space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[12px] text-ink-soft tabular-nums">
                      {formatBookingRef(booking.id)}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      Received {booking.createdAtLabel}
                    </p>
                    <h3 className="mt-1 font-serif text-[22px] font-medium text-ink leading-snug">
                      {booking.customerName}
                    </h3>
                  </div>

                  <select
                    aria-label={`Status for ${booking.customerName}`}
                    value={booking.status}
                    disabled={updatingId === booking.id}
                    onChange={(e) =>
                      handleStatusChange(booking.id, e.target.value as BookingStatus)
                    }
                    className="px-3 py-1.5 text-[12px] font-medium bg-canvas border border-hairline text-ink rounded-xs focus:outline-none focus:border-accent"
                  >
                    {BOOKING_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px] text-ink-muted">
                  <p>
                    <span className="text-ink-soft">Event: </span>
                    <span className="text-ink">{booking.eventType}</span>
                  </p>
                  <p className="tabular-nums">
                    <span className="text-ink-soft">Date: </span>
                    <span className="text-ink">{formatDisplayDate(booking.eventDate)}</span>
                  </p>
                  <p>
                    <span className="text-ink-soft">Venue: </span>
                    <span className="text-ink">{booking.venue}</span>
                  </p>
                  {booking.guestCount > 0 && (
                    <p className="tabular-nums">
                      <span className="text-ink-soft">Guests: </span>
                      <span className="text-ink">approx. {booking.guestCount}</span>
                    </p>
                  )}
                </div>

                {booking.notes && (
                  <p className="text-[13px] text-ink-muted border-t border-hairline/70 pt-2.5 whitespace-pre-line">
                    {booking.notes}
                  </p>
                )}

                <div className="pt-2 border-t border-hairline/70 flex items-center justify-between gap-4 text-[13px]">
                  <a
                    href={`tel:${booking.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 font-medium text-accent hover:text-accent-hover tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                    {booking.phone}
                  </a>

                  {confirmDeleteId === booking.id ? (
                    <span className="inline-flex items-center gap-2 text-[12px]">
                      <button
                        type="button"
                        disabled={updatingId === booking.id}
                        onClick={() => handleDelete(booking.id)}
                        className="font-medium text-[#9b2c2c] hover:underline cursor-pointer"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-ink-soft hover:text-ink cursor-pointer"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(booking.id)}
                      aria-label={`Delete booking from ${booking.customerName}`}
                      className="text-ink-soft hover:text-[#9b2c2c] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
