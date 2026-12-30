// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file slider_values.dart
// @description Values of a slider: the steps and the limits, the thumbs of a
// single value or of a range, the thumb that a pointer moves and the positions
// along the track.

import 'dart:math' as math;

import '../number_input/number_text.dart';

/// Lowest and highest value of a slider, and the distance between two values.
typedef SliderLimits = ({double min, double max, double step});

/// Nearest value on a step, inside the limits. As in the sliders of the
/// browsers, a highest value that is not on a step is out of reach.
double snapValue(double value, SliderLimits limits) {
  final double min = limits.min;
  final double max = math.max(min, limits.max);
  final double step = limits.step > 0 ? limits.step : 1;
  final int decimals = math.max(decimalsOf(min), decimalsOf(step));
  double onStep(int steps) =>
      roundNumber(min + steps * step, decimals).toDouble();
  // The margin covers the errors of the binary decimals, as in 0.3 / 0.1.
  final int last = ((max - min) / step + 1e-9).floor();
  return onStep(((value - min) / step).round().clamp(0, last));
}

/// Values of the thumbs, one or two, on a step, inside the limits and in order.
List<double> sliderThumbs(List<double> values, SliderLimits limits) =>
    <double>[for (final double value in values) snapValue(value, limits)]
      ..sort();

/// Values of the thumbs after one of them moves. It stays on its side of the
/// other one.
List<double> moveThumb(
  List<double> thumbs,
  int index,
  double value,
  SliderLimits limits,
) {
  double next = snapValue(value, limits);
  if (thumbs.length > 1) {
    next = index == 0 ? math.min(next, thumbs[1]) : math.max(next, thumbs[0]);
  }
  return <double>[
    for (final (int position, double thumb) in thumbs.indexed)
      position == index ? next : thumb,
  ];
}

/// Index of the thumb that is the nearest to a value. When the two are there,
/// it is the one that can move the most.
int nearestThumb(List<double> thumbs, double value, SliderLimits limits) {
  if (thumbs.length == 1) return 0;
  final [double start, double end] = thumbs;
  if (value < start) return 0;
  if (value > end) return 1;
  if (start == end) return topThumb(thumbs, 0, limits);
  return value - start <= end - value ? 0 : 1;
}

/// Index of the thumb drawn above the other one: the last one that the user
/// moved or, when the two are at the same value, the one that can move the
/// most.
int topThumb(List<double> thumbs, int last, SliderLimits limits) {
  if (thumbs.length == 1) return 0;
  final [double start, double end] = thumbs;
  if (start != end) return last;
  return start >= (limits.min + limits.max) / 2 ? 0 : 1;
}

/// Position of a value along the track, from 0 to 1.
double shareOf(double value, SliderLimits limits) {
  final double length = limits.max - limits.min;
  return length > 0 ? (value - limits.min) / length : 0;
}
