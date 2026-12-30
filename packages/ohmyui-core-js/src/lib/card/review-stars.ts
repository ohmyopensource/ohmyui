/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file review-stars.ts
 * @description Stars of the rating of a review: the rating kept between 0 and
 * 5, and the fill of each of the five stars.
 */

/** Fill of one star of the rating. */
export type CardReviewStar = 'full' | 'half' | 'empty';

/**
 * Rating kept between 0 and 5.
 *
 * @param rating Rating of the review.
 */
export function clampReviewRating(rating: number): number {
  return Math.min(5, Math.max(0, rating));
}

/**
 * Fill of the five stars of a rating: a fraction shows a half star.
 *
 * @param rating Rating of the review, kept between 0 and 5.
 */
export function reviewStars(rating: number): CardReviewStar[] {
  const shown = clampReviewRating(rating);
  return Array.from({ length: 5 }, (_, index) => {
    if (index + 1 <= shown) return 'full';
    if (index < shown) return 'half';
    return 'empty';
  });
}
