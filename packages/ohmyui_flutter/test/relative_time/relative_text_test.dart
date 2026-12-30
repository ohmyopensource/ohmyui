// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file relative_text_test.dart
// @description Unit tests of the text of a relative time: the units, the three
// lengths, the two languages and the date after the threshold.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/relative_time/relative_text.dart';

void main() {
  final DateTime now = DateTime(2026, 12, 5, 12);

  /// Text of an instant, before now when [time] is negative.
  String textOf(
    Duration time, {
    String language = 'en',
    OhmyuiRelativeTimeFormat format = OhmyuiRelativeTimeFormat.long,
    int? threshold = 30,
  }) => relativeText(
    now.add(time),
    now,
    language: language,
    format: format,
    threshold: threshold,
  );

  test('should write the time passed or left', () {
    expect(textOf(const Duration(seconds: -44)), 'now');
    expect(textOf(const Duration(seconds: 20)), 'now');
    expect(textOf(const Duration(seconds: -45)), '1 minute ago');
    expect(textOf(const Duration(minutes: -5)), '5 minutes ago');
    expect(textOf(const Duration(days: 2)), 'in 2 days');
  });

  test('should use the largest unit that fits', () {
    expect(textOf(const Duration(minutes: -44)), '44 minutes ago');
    expect(textOf(const Duration(minutes: -45)), '1 hour ago');
    expect(textOf(const Duration(hours: -21)), '21 hours ago');
    expect(textOf(const Duration(hours: -22)), '1 day ago');
    expect(textOf(const Duration(days: -25)), '25 days ago');
    expect(textOf(const Duration(days: -26)), '1 month ago');
    expect(
      textOf(const Duration(days: -334), threshold: null),
      '11 months ago',
    );
    expect(textOf(const Duration(days: -335), threshold: null), '1 year ago');
    expect(textOf(const Duration(days: 730), threshold: null), 'in 2 years');
  });

  test('should write shorter texts', () {
    const Duration time = Duration(minutes: -5);
    expect(textOf(time, format: .short), '5 min. ago');
    expect(textOf(time, format: .narrow), '5m ago');
    expect(textOf(const Duration(hours: 3), format: .narrow), 'in 3h');
  });

  test('should write in Italian', () {
    String italian(Duration time, [OhmyuiRelativeTimeFormat? format]) =>
        textOf(time, language: 'it', format: format ?? .long);
    expect(italian(Duration.zero), 'ora');
    expect(italian(const Duration(minutes: -5)), '5 minuti fa');
    expect(italian(const Duration(hours: 1)), 'tra 1 ora');
    expect(italian(const Duration(days: -5), .narrow), '5 gg fa');
    expect(italian(const Duration(days: -40)), '26 ott');
    expect(italian(const Duration(days: -400)), '31 ott 2025');
  });

  test('should write the date after the threshold', () {
    expect(textOf(const Duration(days: -40)), 'Oct 26');
    expect(textOf(const Duration(days: -400)), 'Oct 31, 2025');
    expect(textOf(const Duration(days: -3), threshold: 2), 'Dec 2');
    expect(textOf(const Duration(days: -40), threshold: null), '1 month ago');
  });
}
