// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_text.dart
// @description Text of a date field: a range of days as the user types it, read
// back within the limits.

import '../calendar/calendar_dates.dart';
import '../calendar/date_language.dart';

/// Two texts of days as the text of a range.
String joinDays(String start, String end) => '$start – $end';

/// Day of a typed [text], or null when it is not one that can be chosen.
DateTime? parseDay(
  String text,
  DateLanguage language,
  DateLimits limits, {
  required bool isTyping,
}) {
  final DateTime? date = language.parse(text, isTyping: isTyping);
  return date != null && limits.allows(date) ? date : null;
}

/// Range of a typed [text], or null when it does not have two days that can be
/// chosen. The two days can be in any order, with a dash, a hyphen or a space
/// between them.
OhmyuiDateRange? parseDays(
  String text,
  DateLanguage language,
  DateLimits limits, {
  required bool isTyping,
}) {
  // The keyboard of a phone does not always have a dash: count the numbers.
  final List<String> numbers = text.trim().split(RegExp(r'[\s./–-]+'));
  if (numbers.length != 6) return null;
  DateTime? dayFrom(int index) => parseDay(
    numbers.sublist(index, index + 3).join('-'),
    language,
    limits,
    isTyping: isTyping,
  );
  final DateTime? first = dayFrom(0);
  final DateTime? last = dayFrom(3);
  if (first == null || last == null) return null;
  return last.isBefore(first)
      ? (start: last, end: first)
      : (start: first, end: last);
}
