// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file rating_values.dart
// @description Values of a rating: how full each icon is, the value under a
// pointer, the steps, and the texts of a value.

import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../number_input/number_text.dart';

/// Part of each icon that is filled, from 0 to 1.
List<double> ratingFills(double? value, int max) => <double>[
  for (int index = 0; index < max; index++)
    ((value ?? 0) - index).clamp(0, 1).toDouble(),
];

/// Value at a distance [x] from the start of the icons, which are [size] pixels
/// wide with a [gap] between them. Half of the gap belongs to each icon.
double ratingAt(
  double x, {
  required double size,
  required double gap,
  required int max,
  required bool allowHalf,
}) {
  final double place = (x + gap / 2) / (size + gap);
  final int index = place.floor().clamp(0, max - 1);
  final bool isHalf = allowHalf && place - index < 0.5;
  return index + (isHalf ? 0.5 : 1);
}

/// Value after a step up, or down with a negative [direction]. A value between
/// two steps goes to the next one.
double stepRating(
  double? value,
  int direction, {
  required int max,
  required bool allowHalf,
}) {
  final double step = allowHalf ? 0.5 : 1;
  final double steps = (value ?? 0) / step;
  final int next = direction > 0 ? steps.floor() + 1 : steps.ceil() - 1;
  return (next * step).clamp(step, max.toDouble());
}

/// Text of a value in a list with one for each icon: a half value has the one
/// of its icon. Empty without a value or a text.
String ratingLabel(double? value, List<String> labels) {
  if (value == null || value <= 0) return '';
  final int index = value.ceil() - 1;
  return index < labels.length ? labels[index] : '';
}

/// Number of a value in a language, with at most one decimal.
String ratingNumber(double value, String language) =>
    formatNumber(roundNumber(value, 1), language: language);

/// Name of a value: "3 stars", or "3 out of 5" when the icon is not a star.
String ratingValueName(
  double value, {
  required int max,
  required bool isStar,
  required OhmyuiRatingMessages texts,
  required String language,
}) {
  final String number = ratingNumber(value, language);
  return isStar
      ? interpolate(value == 1 ? texts.star : texts.stars, <String, Object>{
          'value': number,
        })
      : interpolate(texts.outOf, <String, Object>{'value': number, 'max': max});
}

/// Name of a rating that cannot change: "Rated 4.5 out of 5", or "Not rated".
String ratingImageName(
  double? value, {
  required int max,
  required OhmyuiRatingMessages texts,
  required String language,
}) => value == null
    ? texts.notRated
    : interpolate(texts.rated, <String, Object>{
        'value': ratingNumber(value > max ? max.toDouble() : value, language),
        'max': max,
      });
