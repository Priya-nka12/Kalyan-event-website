// Validation constants synchronized verbatim with firebase-blueprint.json
export const REVIEW_LIMITS = {
  AUTHOR_NAME_MIN: 2,
  AUTHOR_NAME_MAX: 60,
  COMMENT_MIN: 10,
  COMMENT_MAX: 500,
  RATING_MIN: 1,
  RATING_MAX: 5,
  QUERY_LIMIT: 50,
  AUTHOR_ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
} as const;

export const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very good',
  5: 'Excellent',
};

export interface ReviewItem {
  id: string;
  authorId?: string;
  authorName: string;
  rating?: number;
  comment: string;
  relativeTime: string;
  createdAtMs?: number;
  isCommunity?: boolean;
}

export interface ReviewDraft {
  authorName: string;
  rating: number;
  comment: string;
}

export interface ReviewValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: {
    authorName: string;
    rating: number;
    comment: string;
  };
}

export function validateReviewDraft(draft: ReviewDraft): ReviewValidationResult {
  const authorName = draft.authorName.trim();
  const comment = draft.comment.trim();
  const rating = draft.rating;

  if (!Number.isInteger(rating) || rating < REVIEW_LIMITS.RATING_MIN || rating > REVIEW_LIMITS.RATING_MAX) {
    return { valid: false, error: 'Please select a rating between 1 and 5 stars.' };
  }

  if (authorName.length < REVIEW_LIMITS.AUTHOR_NAME_MIN) {
    return { valid: false, error: `Please enter your name (at least ${REVIEW_LIMITS.AUTHOR_NAME_MIN} characters).` };
  }

  if (authorName.length > REVIEW_LIMITS.AUTHOR_NAME_MAX) {
    return { valid: false, error: `Name must be ${REVIEW_LIMITS.AUTHOR_NAME_MAX} characters or fewer.` };
  }

  if (comment.length < REVIEW_LIMITS.COMMENT_MIN) {
    return {
      valid: false,
      error: `Please share a brief review (at least ${REVIEW_LIMITS.COMMENT_MIN} characters).`,
    };
  }

  if (comment.length > REVIEW_LIMITS.COMMENT_MAX) {
    return {
      valid: false,
      error: `Review must be ${REVIEW_LIMITS.COMMENT_MAX} characters or fewer.`,
    };
  }

  return {
    valid: true,
    sanitized: { authorName, rating, comment },
  };
}

export function computeAverageRating(
  baselineAverage: number,
  baselineCount: number,
  communityRatings: number[],
): { average: string; totalCount: number } {
  const validCommunity = communityRatings.filter(
    (r) => Number.isFinite(r) && r >= REVIEW_LIMITS.RATING_MIN && r <= REVIEW_LIMITS.RATING_MAX,
  );
  const totalCount = baselineCount + validCommunity.length;
  if (totalCount === 0) {
    return { average: '0.0', totalCount: 0 };
  }
  const weightedSum =
    baselineAverage * baselineCount + validCommunity.reduce((acc, value) => acc + value, 0);
  const rawAverage = weightedSum / totalCount;
  return {
    average: (Math.round(rawAverage * 10) / 10).toFixed(1),
    totalCount,
  };
}

export function formatRelativeTime(createdAtMs: number, nowMs: number = Date.now()): string {
  const diffSeconds = Math.max(0, Math.floor((nowMs - createdAtMs) / 1000));
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return diffMinutes === 1 ? '1 minute ago' : `${diffMinutes} minutes ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return diffMonths === 1 ? '1 month ago' : `${diffMonths} months ago`;
  const diffYears = Math.floor(diffMonths / 12);
  return diffYears === 1 ? '1 year ago' : `${diffYears} years ago`;
}
