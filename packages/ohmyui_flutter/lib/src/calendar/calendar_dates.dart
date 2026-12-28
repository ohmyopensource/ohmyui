// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file calendar_dates.dart
// @description Days without a time for the calendars: a range of days, the
// arithmetic of days and months, the week of the year and the limits of the
// days that can be chosen.

import 'dart:math' as math;

/// First and last day of a range.
typedef OhmyuiDateRange = ({DateTime start, DateTime end});

/// The day of a [date], without its time.
DateTime dateOnly(DateTime date) => DateTime(date.year, date.month, date.day);

/// The day some [days] later, or earlier with a negative number.
DateTime addDays(DateTime date, int days) =>
    DateTime(date.year, date.month, date.day + days);

/// The same day some [months] later, or earlier with a negative number. A day
/// that the month does not have becomes its last one.
DateTime addMonths(DateTime date, int months) {
  final DateTime month = DateTime(date.year, date.month + months);
  final int days = DateTime(month.year, month.month + 1, 0).day;
  return DateTime(month.year, month.month, math.min(date.day, days));
}

/// First day of the month of a [date].
DateTime startOfMonth(DateTime date) => DateTime(date.year, date.month);

/// First day of the week of a [date], where the weeks start on [firstDay].
DateTime startOfWeek(DateTime date, int firstDay) =>
    addDays(date, -((date.weekday - firstDay) % DateTime.daysPerWeek));

/// Week of the year of a [date] by ISO 8601: weeks start on Monday, and week 1
/// is the one with the first Thursday of the year.
int isoWeek(DateTime date) {
  final DateTime thursday = addDays(date, DateTime.thursday - date.weekday);
  // A day of UTC always has 24 hours.
  final int day = DateTime.utc(
    thursday.year,
    thursday.month,
    thursday.day,
  ).difference(DateTime.utc(thursday.year)).inDays;
  return day ~/ DateTime.daysPerWeek + 1;
}

/// Limits of the days that can be chosen.
class DateLimits {
  /// Creates the limits. The times of the two dates do not count.
  DateLimits({DateTime? min, DateTime? max, this.isDisabled})
    : min = min == null ? null : dateOnly(min),
      max = max == null ? null : dateOnly(max);

  /// Earliest day.
  final DateTime? min;

  /// Latest day.
  final DateTime? max;

  /// Tells which days cannot be chosen.
  final bool Function(DateTime date)? isDisabled;

  /// Whether a day can be chosen.
  bool allows(DateTime date) =>
      clamp(date) == date && !(isDisabled?.call(date) ?? false);

  /// The day closest to a [date] between [min] and [max].
  DateTime clamp(DateTime date) {
    if (min case final DateTime min when date.isBefore(min)) return min;
    if (max case final DateTime max when date.isAfter(max)) return max;
    return date;
  }
}
