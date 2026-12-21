import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAverageRating,
  formatRelativeTime,
  validateReviewDraft,
} from './reviews';

test('validateReviewDraft rejects missing rating and invalid bounds', () => {
  assert.equal(
    validateReviewDraft({ authorName: 'Asha', rating: 0, comment: 'Lovely store and friendly staff.' }).valid,
    false,
  );
  assert.equal(
    validateReviewDraft({ authorName: 'Asha', rating: 6, comment: 'Lovely store and friendly staff.' }).valid,
    false,
  );
  assert.equal(
    validateReviewDraft({ authorName: 'Asha', rating: 4.5, comment: 'Lovely store and friendly staff.' }).valid,
    false,
  );
});

test('validateReviewDraft rejects short or oversized name and comment', () => {
  assert.equal(
    validateReviewDraft({ authorName: 'A', rating: 5, comment: 'Great quality and fair prices!' }).valid,
    false,
  );
  assert.equal(
    validateReviewDraft({ authorName: 'Asha', rating: 5, comment: 'Too short' }).valid,
    false,
  );
  assert.equal(
    validateReviewDraft({ authorName: 'A'.repeat(61), rating: 5, comment: 'Great quality and fair prices!' }).valid,
    false,
  );
  assert.equal(
    validateReviewDraft({ authorName: 'Asha', rating: 5, comment: 'x'.repeat(501) }).valid,
    false,
  );
});

test('validateReviewDraft trims and accepts valid review payload', () => {
  const result = validateReviewDraft({
    authorName: '  Riya Verma  ',
    rating: 5,
    comment: '  Calm boutique with gorgeous modern designs.  ',
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.sanitized, {
    authorName: 'Riya Verma',
    rating: 5,
    comment: 'Calm boutique with gorgeous modern designs.',
  });
});

test('computeAverageRating blends baseline and community reviews accurately', () => {
  assert.deepEqual(computeAverageRating(4.8, 4, []), {
    average: '4.8',
    totalCount: 4,
  });
  // (4.8 * 4 + 5) / 5 = 24.2 / 5 = 4.84 -> 4.8
  assert.deepEqual(computeAverageRating(4.8, 4, [5]), {
    average: '4.8',
    totalCount: 5,
  });
  // (4.8 * 4 + 1) / 5 = 20.2 / 5 = 4.04 -> 4.0
  assert.deepEqual(computeAverageRating(4.8, 4, [1]), {
    average: '4.0',
    totalCount: 5,
  });
});

test('formatRelativeTime formats key thresholds cleanly', () => {
  const now = 1_700_000_000_000;
  assert.equal(formatRelativeTime(now - 20_000, now), 'Just now');
  assert.equal(formatRelativeTime(now - 5 * 60_000, now), '5 minutes ago');
  assert.equal(formatRelativeTime(now - 2 * 3600_000, now), '2 hours ago');
  assert.equal(formatRelativeTime(now - 3 * 86400_000, now), '3 days ago');
  assert.equal(formatRelativeTime(now - 60 * 86400_000, now), '2 months ago');
});
