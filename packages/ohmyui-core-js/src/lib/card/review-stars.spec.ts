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
 * @file review-stars.spec.ts
 * @description Unit tests of the stars of a review: whole and half ratings,
 * and ratings out of the range from 0 to 5.
 */

import { describe, expect, it } from 'vitest';
import { clampReviewRating, reviewStars } from './review-stars.js';

describe('clampReviewRating', () => {
  it('should keep the rating between 0 and 5', () => {
    expect(clampReviewRating(7)).toBe(5);
    expect(clampReviewRating(-1)).toBe(0);
    expect(clampReviewRating(3.5)).toBe(3.5);
  });
});

describe('reviewStars', () => {
  it('should fill the stars for the rating', () => {
    expect(reviewStars(3)).toEqual(['full', 'full', 'full', 'empty', 'empty']);
    expect(reviewStars(3.5)).toEqual(['full', 'full', 'full', 'half', 'empty']);
    expect(reviewStars(0)).toEqual(Array(5).fill('empty'));
  });

  it('should keep the rating between 0 and 5', () => {
    expect(reviewStars(7)).toEqual(Array(5).fill('full'));
    expect(reviewStars(-1)).toEqual(Array(5).fill('empty'));
  });
});
