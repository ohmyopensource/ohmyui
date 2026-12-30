// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_time.dart
// @description Days with a time for the date and time field: the ones that can
// be chosen by their limits and steps, the times of each day, and the typed
// text read back.

import '../calendar/calendar_dates.dart';
import '../calendar/date_language.dart';
import '../i18n/messages.dart';
import '../time_picker/clock.dart';
import '../time_picker/time.dart';

/// Space between the day and the time in the field.
const String _separator = ', ';

/// A day with the time of some [seconds].
DateTime dayAt(DateTime day, int seconds) => DateTime(
  day.year,
  day.month,
  day.day,
  seconds ~/ 3600,
  seconds ~/ 60 % 60,
  seconds % 60,
);

/// Seconds of the day of a [date].
int clockOfDate(DateTime date) => clockOf(OhmyuiTime.fromDateTime(date));

/// Text of a day and of a time, or of their formats.
String joinDateTime(String day, String time) => '$day$_separator$time';

/// Days and times that can be chosen.
class DateTimeRules {
  /// Creates the rules. The two limits count with their times.
  DateTimeRules({
    DateTime? min,
    DateTime? max,
    bool Function(DateTime date)? isDateDisabled,
    required this.minuteStep,
    required this.secondStep,
    required this.hasSeconds,
  }) : _min = min,
       _max = max,
       days = DateLimits(min: min, max: max, isDisabled: isDateDisabled);

  final DateTime? _min;
  final DateTime? _max;

  /// Days that can be chosen.
  final DateLimits days;

  /// Minutes between two times.
  final int minuteStep;

  /// Seconds between two times.
  final int secondStep;

  /// Whether the times have the seconds.
  final bool hasSeconds;

  /// Times that can be chosen on a [day]: the limits count on their own days,
  /// and a day that cannot be chosen has no times.
  ClockRules clockOn(DateTime day) {
    final bool isAllowed = days.allows(day);
    return (
      minuteStep: minuteStep,
      secondStep: secondStep,
      hasSeconds: hasSeconds,
      min: switch (_min) {
        _ when !isAllowed => daySeconds,
        final DateTime min when dateOnly(min) == day => clockOfDate(min),
        _ => 0,
      },
      max: switch (_max) {
        _ when !isAllowed => 0,
        final DateTime max when dateOnly(max) == day => clockOfDate(max),
        _ => daySeconds - 1,
      },
    );
  }

  /// Day whose times the dialog shows: the chosen one, or today, or the nearest
  /// one within the limits.
  DateTime dayOf(DateTime? chosen) =>
      chosen != null ? dateOnly(chosen) : days.clamp(dateOnly(DateTime.now()));

  /// A day with the nearest time that can be chosen, or null when there is
  /// none.
  DateTime? nearestOn(DateTime day, int seconds) =>
      switch (nearestAllowed(seconds, clockOn(day))) {
        final int time => dayAt(day, time),
        null => null,
      };

  /// The current day and time, or null when today cannot be chosen.
  DateTime? now() {
    final DateTime today = dateOnly(DateTime.now());
    return switch (currentClock(clockOn(today))) {
      final int time => dayAt(today, time),
      null => null,
    };
  }

  /// Day and time of a typed [text], or null when they are not ones that can be
  /// chosen. A comma or a space divides them. A day alone keeps the [chosen]
  /// time, or takes the one that the dialog starts from.
  ///
  /// While the user [isTyping], a text without the whole time can go on.
  DateTime? parse(
    String text,
    DateLanguage language,
    OhmyuiTimePickerMessages texts,
    OhmyuiHourCycle cycle, {
    DateTime? chosen,
    OhmyuiTime? initialTime,
    required bool isTyping,
  }) {
    final String typed = text.trim();
    final int comma = typed.indexOf(',');
    final int end = comma >= 0 ? comma : typed.indexOf(RegExp(r'\s'));
    final String dayText = end < 0 ? typed : typed.substring(0, end);
    final String timeText = end < 0 ? '' : typed.substring(end + 1).trim();
    final DateTime? day = language.parse(dayText, isTyping: isTyping);
    if (day == null) return null;
    final ClockRules rules = clockOn(day);
    if (timeText != '') {
      final int? time = parseClock(
        timeText,
        texts,
        cycle,
        rules,
        isTyping: isTyping,
      );
      return time == null ? null : dayAt(day, time);
    }
    if (isTyping) return null;
    return nearestOn(
      day,
      chosen == null ? startClock(initialTime, rules) : clockOfDate(chosen),
    );
  }
}
