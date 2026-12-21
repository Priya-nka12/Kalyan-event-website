import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { Check, MessageSquarePlus, Star, Trash2, X } from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { CUSTOMER_REVIEWS, REVIEW_SUMMARY } from '../data/store';
import {
  computeAverageRating,
  formatRelativeTime,
  RATING_LABELS,
  REVIEW_LIMITS,
  ReviewItem,
  validateReviewDraft,
} from '../utils/reviews';

const REVIEWS_COLLECTION = 'reviews';

interface DisplayReview extends ReviewItem {
  meta?: string;
}

export function ReviewsSection() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [communityReviews, setCommunityReviews] = useState<DisplayReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [loadWarning, setLoadWarning] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser?.displayName) {
        setAuthorName((prev) => (prev.trim() ? prev : currentUser.displayName ?? ''));
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchReviews() {
      try {
        const q = query(
          collection(db, REVIEWS_COLLECTION),
          orderBy('createdAt', 'desc'),
          limit(REVIEW_LIMITS.QUERY_LIMIT),
        );
        const snapshot = await getDocs(q);
        if (!active) return;

        const fetched: DisplayReview[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          const createdAtMs =
            data.createdAt instanceof Timestamp
              ? data.createdAt.toMillis()
              : Date.now();
          return {
            id: snap.id,
            authorId: typeof data.authorId === 'string' ? data.authorId : undefined,
            authorName: typeof data.authorName === 'string' ? data.authorName : 'Visitor',
            rating: typeof data.rating === 'number' ? data.rating : undefined,
            comment: typeof data.comment === 'string' ? data.comment : '',
            relativeTime: formatRelativeTime(createdAtMs),
            createdAtMs,
            isCommunity: true,
          };
        });
        setCommunityReviews(fetched);
        setLoadWarning('');
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.LIST, REVIEWS_COLLECTION);
        } catch {
          // Structured error logged
        }
        if (active) {
          setLoadWarning('Live visitor reviews could not be loaded right now.');
        }
      } finally {
        if (active) {
          setLoadingReviews(false);
        }
      }
    }

    void fetchReviews();
    return () => {
      active = false;
    };
  }, []);

  const baselineReviews = useMemo<DisplayReview[]>(
    () =>
      CUSTOMER_REVIEWS.map((review, index) => ({
        id: `baseline-${index}`,
        authorName: review.author,
        meta: review.meta,
        rating: review.rating,
        comment: review.quote,
        relativeTime: review.relativeTime,
        isCommunity: false,
      })),
    [],
  );

  const allReviews = useMemo(
    () => [...communityReviews, ...baselineReviews],
    [communityReviews, baselineReviews],
  );

  const { average: averageRating, totalCount } = useMemo(
    () =>
      computeAverageRating(
        Number(REVIEW_SUMMARY.rating),
        REVIEW_SUMMARY.totalRatings,
        communityReviews
          .map((item) => item.rating)
          .filter((value): value is number => typeof value === 'number'),
      ),
    [communityReviews],
  );

  const activeStarPreview = hoverRating || rating;
  const isVerifiedAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL,
  );

  const handleStarKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentStar: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      setRating(Math.min(REVIEW_LIMITS.RATING_MAX, currentStar + 1));
      if (formError) setFormError('');
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      setRating(Math.max(REVIEW_LIMITS.RATING_MIN, currentStar - 1));
      if (formError) setFormError('');
    }
  };

  const handleSignIn = async () => {
    setFormError('');
    setSigningIn(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.displayName && !authorName.trim()) {
        setAuthorName(result.user.displayName.slice(0, REVIEW_LIMITS.AUTHOR_NAME_MAX));
      }
    } catch {
      setFormError('Sign-in was cancelled or blocked by your browser. Please allow popups and try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore sign-out error
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage('');

    const validation = validateReviewDraft({ authorName, rating, comment });
    if (!validation.valid || !validation.sanitized) {
      setFormError(validation.error ?? 'Please check your review details.');
      return;
    }

    if (!user) {
      setFormError('Please sign in with Google to post your review.');
      return;
    }

    if (!user.emailVerified) {
      setFormError('Please verify your Google email address before posting a review.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    try {
      const payload = {
        authorId: user.uid,
        authorName: validation.sanitized.authorName,
        rating: validation.sanitized.rating,
        comment: validation.sanitized.comment,
        createdAt: serverTimestamp(),
      };
      const docRef = await addDoc(collection(db, REVIEWS_COLLECTION), payload);

      const newReview: DisplayReview = {
        id: docRef.id,
        authorId: user.uid,
        authorName: validation.sanitized.authorName,
        rating: validation.sanitized.rating,
        comment: validation.sanitized.comment,
        relativeTime: 'Just now',
        createdAtMs: Date.now(),
        isCommunity: true,
      };
      setCommunityReviews((prev) => [newReview, ...prev]);
      setRating(0);
      setHoverRating(0);
      setComment('');
      setFormOpen(false);
      setSuccessMessage('Thank you for reviewing Kalyan Event Business.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, REVIEWS_COLLECTION);
      } catch {
        // Logged structurally
      }
      setFormError('We could not save your review right now. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setDeletingId(reviewId);
    const path = `${REVIEWS_COLLECTION}/${reviewId}`;
    try {
      await deleteDoc(doc(db, REVIEWS_COLLECTION, reviewId));
      setCommunityReviews((prev) => prev.filter((item) => item.id !== reviewId));
      setConfirmDeleteId(null);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        // Logged structurally
      }
      setLoadWarning('Could not delete that review right now. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="reviews" className="scroll-mt-20 bg-surface border-y border-hairline py-20 md:py-28">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-hairline">
          <div>
            <p className="text-[13px] text-ink-soft tracking-[0.03em]">
              {REVIEW_SUMMARY.label}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.12] font-medium text-ink">
              Trusted for celebrations in Faridabad
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-3">
              <div
                className="flex items-center gap-0.5 text-brass"
                aria-label={`Rated ${averageRating} out of ${REVIEW_SUMMARY.outOf}`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-brass text-brass"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-[14px] text-ink tabular-nums">
                <span className="font-medium">{averageRating}</span>
                <span className="text-ink-soft">
                  {' '}out of {REVIEW_SUMMARY.outOf} · {totalCount} ratings
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFormOpen((open) => !open);
                setSuccessMessage('');
                setFormError('');
              }}
              aria-expanded={formOpen}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium border border-ink text-ink hover:bg-ink hover:text-canvas transition-colors duration-150 rounded-xs whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {formOpen ? (
                <>
                  <X className="w-3.5 h-3.5" strokeWidth={1.7} aria-hidden="true" />
                  Close
                </>
              ) : (
                <>
                  <MessageSquarePlus className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                  Write a review
                </>
              )}
            </button>
          </div>
        </div>

        {successMessage && (
          <div
            role="status"
            className="mt-6 flex items-center gap-2.5 px-4 py-3 bg-canvas border border-hairline text-[14px] text-ink"
          >
            <Check className="w-4 h-4 text-accent shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        {loadWarning && (
          <p role="alert" className="mt-4 text-[13px] text-[#9b2c2c]">
            {loadWarning}
          </p>
        )}

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 bg-canvas border border-hairline p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-hairline">
              <h3 className="font-serif text-[24px] font-medium text-ink leading-tight">
                Rate your event experience
              </h3>
              {authReady && user && (
                <div className="flex items-center gap-3 text-[12px] text-ink-soft">
                  <span>Signed in as {user.displayName || user.email}</span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <span className="block text-[13px] font-medium text-ink mb-2">
                  Your rating
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    role="radiogroup"
                    aria-label="Star rating"
                    className="inline-flex items-center gap-1"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const filled = star <= activeStarPreview;
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={rating === star}
                          aria-label={`${star} ${star === 1 ? 'star' : 'stars'} — ${RATING_LABELS[star]}`}
                          onMouseEnter={() => setHoverRating(star)}
                          onClick={() => {
                            setRating(star);
                            if (formError) setFormError('');
                          }}
                          onKeyDown={(e) => handleStarKeyDown(e, star)}
                          className="p-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs transition-transform duration-150 hover:scale-110"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              filled
                                ? 'fill-brass text-brass'
                                : 'text-ink-soft/45 hover:text-brass/70'
                            }`}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[13px] text-ink-muted tabular-nums">
                    {activeStarPreview > 0
                      ? `${activeStarPreview} / 5 · ${RATING_LABELS[activeStarPreview]}`
                      : 'Select a rating'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-4">
                  <label
                    htmlFor="review-author-name"
                    className="block text-[13px] font-medium text-ink mb-2"
                  >
                    Your name
                  </label>
                  <input
                    id="review-author-name"
                    type="text"
                    maxLength={REVIEW_LIMITS.AUTHOR_NAME_MAX}
                    value={authorName}
                    onChange={(e) => {
                      setAuthorName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="e.g. Pooja Sharma"
                    className="w-full px-4 py-3 bg-surface/50 border border-hairline text-[15px] text-ink placeholder:text-ink-soft/70 focus:outline-none focus:border-accent transition-colors rounded-xs"
                  />
                </div>

                <div className="md:col-span-8">
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <label
                      htmlFor="review-comment"
                      className="block text-[13px] font-medium text-ink"
                    >
                      Your review
                    </label>
                    <span className="text-[12px] text-ink-soft tabular-nums">
                      {comment.length} / {REVIEW_LIMITS.COMMENT_MAX}
                    </span>
                  </div>
                  <textarea
                    id="review-comment"
                    rows={3}
                    maxLength={REVIEW_LIMITS.COMMENT_MAX}
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Share your feedback on decoration, coordination, and service."
                    className="w-full px-4 py-3 bg-surface/50 border border-hairline text-[15px] text-ink placeholder:text-ink-soft/70 focus:outline-none focus:border-accent transition-colors rounded-xs resize-y"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-[13px] text-[#9b2c2c]">
                  {formError}
                </p>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-4">
                {user ? (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 bg-accent text-canvas text-[14px] font-medium hover:bg-accent-hover transition-colors duration-200 rounded-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {submitting ? 'Posting review…' : 'Post Review'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSignIn}
                    disabled={signingIn || !authReady}
                    className="px-6 py-3 bg-accent text-canvas text-[14px] font-medium hover:bg-accent-hover transition-colors duration-200 rounded-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {signingIn ? 'Opening Google sign-in…' : 'Sign in with Google to Post'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setFormError('');
                  }}
                  className="px-4 py-3 text-[14px] font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                {!user && (
                  <p className="text-[12px] text-ink-soft">
                    Google sign-in keeps reviews authentic. Your email is never shown publicly.
                  </p>
                )}
              </div>
            </div>
          </form>
        )}

        {loadingReviews && communityReviews.length === 0 ? (
          <p className="mt-8 text-[13px] text-ink-soft">Loading recent reviews…</p>
        ) : null}

        <div
          className={`mt-10 grid grid-cols-1 gap-x-12 gap-y-10 ${
            allReviews.length > 1 ? 'md:grid-cols-2' : 'max-w-3xl'
          }`}
        >
          {allReviews.map((review) => {
            const canDelete = Boolean(
              review.isCommunity &&
                user &&
                user.emailVerified &&
                (user.uid === review.authorId || isVerifiedAdmin),
            );
            return (
              <blockquote
                key={review.id}
                className="flex flex-col justify-between pt-6 border-t border-ink/20"
              >
                <div>
                  {typeof review.rating === 'number' && (
                    <div
                      className="mb-3 flex items-center gap-0.5"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < (review.rating ?? 0)
                              ? 'fill-brass text-brass'
                              : 'text-ink-soft/35'
                          }`}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  )}
                  <p className="font-serif text-[22px] md:text-[24px] leading-[1.45] text-ink">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <footer className="mt-6 flex flex-wrap items-baseline justify-between gap-4 text-[13px]">
                  <div>
                    <span className="font-medium text-ink">{review.authorName}</span>
                    {review.meta && (
                      <span className="text-ink-soft">
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {review.meta}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-ink-soft whitespace-nowrap">{review.relativeTime}</span>
                    {canDelete && (
                      confirmDeleteId === review.id ? (
                        <span className="inline-flex items-center gap-2 text-[12px]">
                          <button
                            type="button"
                            disabled={deletingId === review.id}
                            onClick={() => handleDeleteReview(review.id)}
                            className="font-medium text-[#9b2c2c] hover:underline cursor-pointer disabled:opacity-50"
                          >
                            {deletingId === review.id ? 'Removing…' : 'Confirm'}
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
                          onClick={() => setConfirmDeleteId(review.id)}
                          aria-label={`Delete review by ${review.authorName}`}
                          className="text-ink-soft hover:text-[#9b2c2c] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      )
                    )}
                  </div>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </div>
    </section>
  );
}
