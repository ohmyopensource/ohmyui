// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file calendar_dates_test.dart
// @description Unit tests of the days without a time: the arithmetic, the week
// of the year and the limits.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/calendar/calendar_dates.dart';

void main() {
  test('should add days and months', () {
    expect(addDays(DateTime(2026, 12, 31), 1), DateTime(2027));
    expect(addDays(DateTime(2026, 3), -1), DateTime(2026, 2, 28));
    expect(addMonths(DateTime(2026, 12, 15), 1), DateTime(2027, 1, 15));
    expect(addMonths(DateTime(2027, 1, 31), 1), DateTime(2027, 2, 28));
    expect(addMonths(DateTime(2028, 2, 29), -12), DateTime(2027, 2, 28));
  });

  test('should find the start of a week', () {
    final DateTime thursday = DateTime(2026, 12, 3);
    expect(startOfWeek(thursday, DateTime.monday), DateTime(2026, 11, 30));
    expect(startOfWeek(thursday, DateTime.sunday), DateTime(2026, 11, 29));
    expect(startOfWeek(thursday, DateTime.thursday), thursday);
  });

  test('should number the weeks by ISO 8601', () {
    expect(isoWeek(DateTime(2026, 12, 3)), 49);
    expect(isoWeek(DateTime(2026, 12, 31)), 53);
    expect(isoWeek(DateTime(2027)), 53);
    expect(isoWeek(DateTime(2027, 1, 4)), 1);
  });

  test('should keep a day within the limits', () {
    final DateLimits limits = DateLimits(
      min: DateTime(2026, 12, 10, 18, 30),
      max: DateTime(2026, 12, 20),
      isDisabled: (DateTime date) => date.weekday == DateTime.sunday,
    );
    expect(limits.allows(DateTime(2026, 12, 9)), isFalse);
    expect(limits.allows(DateTime(2026, 12, 10)), isTrue);
    expect(limits.allows(DateTime(2026, 12, 13)), isFalse);
    expect(limits.allows(DateTime(2026, 12, 21)), isFalse);
    expect(limits.clamp(DateTime(2026)), DateTime(2026, 12, 10));
    expect(limits.clamp(DateTime(2027)), DateTime(2026, 12, 20));
  });
}
