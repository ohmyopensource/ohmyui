// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file rating_values_test.dart
// @description Unit tests of the values of a rating: the fill of the icons, the
// value under a pointer, the steps and the texts.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/rating/rating_values.dart';

void main() {
  test('should fill the icons up to the value', () {
    expect(ratingFills(2.5, 4), <double>[1, 1, 0.5, 0]);
    expect(ratingFills(null, 2), <double>[0, 0]);
    expect(ratingFills(9, 2), <double>[1, 1]);
  });

  test('should find the value under a pointer', () {
    double at(double x, {bool allowHalf = false}) =>
        ratingAt(x, size: 24, gap: 4, max: 5, allowHalf: allowHalf);

    expect(at(-9), 1);
    expect(at(12), 1);
    expect(at(25), 1);
    expect(at(27), 2);
    expect(at(300), 5);
    expect(at(6, allowHalf: true), 0.5);
    expect(at(18, allowHalf: true), 1);
  });

  test('should step inside the limits', () {
    double step(double? value, int direction, {bool allowHalf = false}) =>
        stepRating(value, direction, max: 5, allowHalf: allowHalf);

    expect(step(null, 1), 1);
    expect(step(3, 1), 4);
    expect(step(5, 1), 5);
    expect(step(1, -1), 1);
    expect(step(3.7, 1), 4);
    expect(step(3.7, -1), 3);
    expect(step(3, -1, allowHalf: true), 2.5);
  });

  test('should name a value', () {
    final OhmyuiRatingMessages texts = OhmyuiMessages.en.rating;
    String nameOf(double value, {bool isStar = true, String language = 'en'}) =>
        ratingValueName(
          value,
          max: 5,
          isStar: isStar,
          texts: texts,
          language: language,
        );

    expect(nameOf(1), '1 star');
    expect(nameOf(3.5), '3.5 stars');
    expect(nameOf(3.5, isStar: false, language: 'it'), '3,5 out of 5');
    expect(ratingLabel(2.5, const <String>['Poor', 'Fair', 'Good']), 'Good');
    expect(ratingLabel(null, const <String>['Poor']), '');
    expect(ratingLabel(5, const <String>['Poor']), '');
    expect(
      ratingImageName(4.46, max: 5, texts: texts, language: 'en'),
      'Rated 4.5 out of 5',
    );
    expect(
      ratingImageName(null, max: 5, texts: texts, language: 'en'),
      'Not rated',
    );
  });
}
