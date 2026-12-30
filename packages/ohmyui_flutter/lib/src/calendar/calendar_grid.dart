// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file calendar_grid.dart
// @description Pages of a calendar: the days of a month, the months of a year
// and the years, with the state of each one, the band of a range, the titles,
// and the day where a key or a button moves the focus.

import 'package:flutter/services.dart';

import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import 'calendar_dates.dart';
import 'date_language.dart';

/// What a calendar shows.
enum CalendarView {
  /// The days of a month.
  days(1),

  /// The months of a year.
  months(12),

  /// The years.
  years(12 * CalendarView.yearsPerPage);

  const CalendarView(this.monthsPerPage);

  /// Number of years in a page of [years].
  static const int yearsPerPage = 12;

  /// Number of months in a page.
  final int monthsPerPage;
}

/// Cells in a row of the months and of the years.
const int picksPerRow = 3;

/// Chosen day, as both ends, or the ends of a chosen range. While the last day
/// of a range is missing, only the start.
typedef CalendarSelection = ({DateTime? start, DateTime? end});

/// Selection of a chosen [day] or of a chosen [range], without their times.
CalendarSelection selectionOf({DateTime? day, OhmyuiDateRange? range}) {
  final DateTime? start = day ?? range?.start;
  final DateTime? end = day ?? range?.end;
  return (
    start: start == null ? null : dateOnly(start),
    end: end == null ? null : dateOnly(end),
  );
}

/// Day of a page, with its state.
typedef CalendarDay = ({
  DateTime date,
  bool isOutside,
  bool isDisabled,
  bool isChosen,
  bool isInRange,
  bool isRangeStart,
  bool isRangeEnd,
});

/// The six weeks of the month of [shown], from the one of its first day. Six
/// weeks keep the calendar as high in every month.
///
/// While the last day of a range is missing, the range goes up to [preview].
List<List<CalendarDay>> calendarWeeks(
  DateTime shown, {
  required int firstDayOfWeek,
  required CalendarSelection selection,
  required DateTime preview,
  required DateLimits limits,
}) {
  final (:DateTime? start, :DateTime? end) = selection;
  final DateTime other = end ?? preview;
  final bool isForward = start == null || !other.isBefore(start);
  final DateTime? from = isForward ? start : other;
  final DateTime? to = start == null
      ? null
      : isForward
      ? other
      : start;
  final DateTime first = startOfWeek(startOfMonth(shown), firstDayOfWeek);

  CalendarDay dayOf(DateTime date) => (
    date: date,
    isOutside: date.month != shown.month,
    isDisabled: !limits.allows(date),
    isChosen: date == start || date == end,
    isInRange:
        from != null && to != null && date.isAfter(from) && date.isBefore(to),
    isRangeStart: from != to && date == from,
    isRangeEnd: from != to && date == to,
  );
  return <List<CalendarDay>>[
    for (int week = 0; week < 6; week++)
      <CalendarDay>[
        for (int day = 0; day < DateTime.daysPerWeek; day++)
          dayOf(addDays(first, week * DateTime.daysPerWeek + day)),
      ],
  ];
}

/// Part of a week, from 0 to 1, that the band of a range covers, or null. The
/// band starts and ends in the center of the two chosen days.
({double start, double end})? rangeBand(List<CalendarDay> week) {
  bool isCovered(CalendarDay day) =>
      day.isInRange || day.isRangeStart || day.isRangeEnd;
  final int first = week.indexWhere(isCovered);
  if (first < 0) return null;
  final int last = week.lastIndexWhere(isCovered);
  return (
    start: (first + (week[first].isRangeStart ? 0.5 : 0)) / week.length,
    end: (last + (week[last].isRangeEnd ? 0.5 : 1)) / week.length,
  );
}

/// First day of the page of a [view] that has the day [shown].
DateTime pageStart(CalendarView view, DateTime shown) => switch (view) {
  CalendarView.days => startOfMonth(shown),
  CalendarView.months => DateTime(shown.year),
  CalendarView.years => DateTime(
    shown.year - shown.year % CalendarView.yearsPerPage,
  ),
};

/// Whether the pages before and after the one shown have days within the
/// limits.
({bool previous, bool next}) calendarPages(
  CalendarView view,
  DateTime shown,
  DateLimits limits,
) {
  final DateTime first = pageStart(view, shown);
  final DateTime last = addDays(addMonths(first, view.monthsPerPage), -1);
  return (
    previous: limits.clamp(addDays(first, -1)).isBefore(first),
    next: limits.clamp(addDays(last, 1)).isAfter(last),
  );
}

/// Title of the page that has the day [shown]: the month, the year or the
/// years.
String calendarTitle(CalendarView view, DateTime shown, DateLanguage language) {
  final int year = pageStart(view, shown).year;
  return switch (view) {
    CalendarView.days => language.monthTitle(shown),
    CalendarView.months => '$year',
    CalendarView.years => '$year – ${year + CalendarView.yearsPerPage - 1}',
  };
}

/// Names of the title, which opens the view above, and of the buttons to the
/// page before and to the one after.
({String title, String previous, String next}) calendarLabels(
  CalendarView view,
  String title,
  OhmyuiCalendarMessages texts,
) => switch (view) {
  CalendarView.days => (
    title: interpolate(texts.chooseMonth, <String, Object>{'title': title}),
    previous: texts.previousMonth,
    next: texts.nextMonth,
  ),
  CalendarView.months => (
    title: interpolate(texts.chooseYear, <String, Object>{'title': title}),
    previous: texts.previousYear,
    next: texts.nextYear,
  ),
  CalendarView.years => (
    title: title,
    previous: texts.previousYears,
    next: texts.nextYears,
  ),
};

/// Day where a key moves the focus from [current], or null for a key that does
/// not move it: the arrows, Home, End, Page Up and Page Down, with Shift by
/// year.
DateTime? calendarKeyDate(
  CalendarView view,
  DateTime current,
  LogicalKeyboardKey key, {
  required bool isShiftPressed,
  required bool isLtr,
  required int firstDayOfWeek,
}) {
  final int forward = isLtr ? 1 : -1;
  if (view == CalendarView.days) {
    final DateTime weekStart = startOfWeek(current, firstDayOfWeek);
    final int months = isShiftPressed ? 12 : 1;
    return switch (key) {
      LogicalKeyboardKey.arrowLeft => addDays(current, -forward),
      LogicalKeyboardKey.arrowRight => addDays(current, forward),
      LogicalKeyboardKey.arrowUp => addDays(current, -DateTime.daysPerWeek),
      LogicalKeyboardKey.arrowDown => addDays(current, DateTime.daysPerWeek),
      LogicalKeyboardKey.home => weekStart,
      LogicalKeyboardKey.end => addDays(weekStart, DateTime.daysPerWeek - 1),
      LogicalKeyboardKey.pageUp => addMonths(current, -months),
      LogicalKeyboardKey.pageDown => addMonths(current, months),
      _ => null,
    };
  }
  // Months of a cell.
  final int unit = view == CalendarView.months ? 1 : 12;
  final DateTime first = pageStart(view, current);
  final int index =
      (12 * (current.year - first.year) + current.month - 1) ~/ unit;
  final int last = view.monthsPerPage ~/ unit - 1;
  final int? step = switch (key) {
    LogicalKeyboardKey.arrowLeft => -forward,
    LogicalKeyboardKey.arrowRight => forward,
    LogicalKeyboardKey.arrowUp => -picksPerRow,
    LogicalKeyboardKey.arrowDown => picksPerRow,
    LogicalKeyboardKey.home => -index,
    LogicalKeyboardKey.end => last - index,
    LogicalKeyboardKey.pageUp => -last - 1,
    LogicalKeyboardKey.pageDown => last + 1,
    _ => null,
  };
  return step == null ? null : addMonths(current, step * unit);
}
