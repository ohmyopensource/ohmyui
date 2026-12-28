// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file review_stars_test.dart
// @description Unit tests of the stars of a review: whole and half ratings, and
// ratings out of the range from 0 to 5.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/card/review_stars.dart';

void main() {
  const ReviewStar full = ReviewStar.full;
  const ReviewStar half = ReviewStar.half;
  const ReviewStar empty = ReviewStar.empty;

  test('should keep the rating between 0 and 5', () {
    expect(clampReviewRating(7), 5);
    expect(clampReviewRating(-1), 0);
    expect(clampReviewRating(3.5), 3.5);
  });

  test('should fill the stars for the rating', () {
    expect(reviewStars(3), <ReviewStar>[full, full, full, empty, empty]);
    expect(reviewStars(3.5), <ReviewStar>[full, full, full, half, empty]);
    expect(reviewStars(-1), List<ReviewStar>.filled(5, empty));
    expect(reviewStars(7), List<ReviewStar>.filled(5, full));
  });
}
