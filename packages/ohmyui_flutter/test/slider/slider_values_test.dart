// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file slider_values_test.dart
// @description Unit tests of the values of a slider: the steps and the limits,
// the thumbs, the one that a pointer moves and the positions along the track.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/slider/slider_values.dart';

const SliderLimits _limits = (min: 0, max: 100, step: 10);

void main() {
  test('should keep the value on a step and inside the limits', () {
    double snap(double value, double min, double max, double step) =>
        snapValue(value, (min: min, max: max, step: step));

    expect(snapValue(47, _limits), 50);
    expect(snapValue(140, _limits), 100);
    expect(snapValue(-3, _limits), 0);
    expect(snap(3.1, 0, 5, 0.25), 3);
    expect(snap(0.32, 0, 1, 0.1), 0.3);
    // The limits with decimal steps.
    expect(snap(0.3, 0, 0.3, 0.1), 0.3);
    expect(snap(1.4, 0.5, 3.5, 1), 1.5);
    // A highest value that is not on a step.
    expect(snap(10, 0, 10, 4), 8);
  });

  test('should put the thumbs in order', () {
    expect(sliderThumbs(<double>[42], _limits), <double>[40]);
    expect(sliderThumbs(<double>[60, 20], _limits), <double>[20, 60]);
  });

  test('should move a thumb and keep it on its side', () {
    expect(moveThumb(<double>[40], 0, 73, _limits), <double>[70]);
    expect(moveThumb(<double>[20, 60], 0, 80, _limits), <double>[60, 60]);
    expect(moveThumb(<double>[20, 60], 1, 5, _limits), <double>[20, 20]);
  });

  test('should choose the nearest thumb, or the one that can move', () {
    int nearest(double start, double end, double value) =>
        nearestThumb(<double>[start, end], value, _limits);

    expect(nearestThumb(<double>[40], 90, _limits), 0);
    expect(nearest(20, 60, 30), 0);
    expect(nearest(20, 60, 50), 1);
    expect(nearest(40, 40, 10), 0);
    expect(nearest(40, 40, 90), 1);
    expect(nearest(0, 0, 0), 1);
    expect(nearest(100, 100, 100), 0);
  });

  test('should draw above the last thumb, or the one that can move', () {
    expect(topThumb(<double>[20, 60], 0, _limits), 0);
    expect(topThumb(<double>[100, 100], 1, _limits), 0);
    expect(topThumb(<double>[0, 0], 0, _limits), 1);
  });

  test('should give the position along the track', () {
    expect(shareOf(15, (min: 10, max: 20, step: 1)), 0.5);
    expect(shareOf(5, (min: 5, max: 5, step: 1)), 0);
  });
}
