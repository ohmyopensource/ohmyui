// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file calendar_grid_test.dart
// @description Unit tests of the pages of a calendar: the days with their
// state, the band of a range, the titles, the other pages and the keys.

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/calendar/calendar_dates.dart';
import 'package:ohmyui_flutter/src/calendar/calendar_grid.dart';
import 'package:ohmyui_flutter/src/calendar/date_language.dart';

DateTime _december(int day) => DateTime(2026, 12, day);

void main() {
  List<List<CalendarDay>> weeks(
    DateTime? start,
    DateTime? end, {
    int? preview,
  }) => calendarWeeks(
    _december(1),
    firstDayOfWeek: DateTime.monday,
    selection: (start: start, end: end),
    preview: _december(preview ?? 1),
    limits: DateLimits(min: _december(2)),
  );
  List<int> daysOf(
    List<List<CalendarDay>> weeks,
    bool Function(CalendarDay day) test,
  ) => <int>[
    for (final List<CalendarDay> week in weeks)
      for (final CalendarDay day in week)
        if (test(day)) day.date.day,
  ];

  test('should have six weeks with the state of each day', () {
    final List<List<CalendarDay>> page = weeks(_december(3), _december(3));
    expect(page, hasLength(6));
    expect(page.first.first.date, DateTime(2026, 11, 30));
    expect(page.last.last.date, DateTime(2027, 1, 10));
    expect(daysOf(page, (CalendarDay day) => day.isDisabled), <int>[30, 1]);
    expect(daysOf(page, (CalendarDay day) => day.isChosen), <int>[3]);
    expect(page.first.first.isOutside, isTrue);
    expect(page.map(rangeBand).nonNulls, isEmpty);
  });

  test('should draw a range, also while its last day is missing', () {
    for (final List<List<CalendarDay>> page in <List<List<CalendarDay>>>[
      weeks(_december(3), _december(6)),
      weeks(_december(3), null, preview: 6),
      weeks(_december(6), null, preview: 3),
    ]) {
      expect(daysOf(page, (CalendarDay day) => day.isRangeStart), <int>[3]);
      expect(daysOf(page, (CalendarDay day) => day.isInRange), <int>[4, 5]);
      expect(daysOf(page, (CalendarDay day) => day.isRangeEnd), <int>[6]);
      expect(rangeBand(page.first), (start: 3.5 / 7, end: 6.5 / 7));
      expect(rangeBand(page[1]), isNull);
    }
    final List<List<CalendarDay>> long = weeks(_december(3), _december(16));
    expect(rangeBand(long[1]), (start: 0.0, end: 1.0));
  });

  test('should name the pages', () {
    final DateLanguage language = DateLanguage.of('en');
    expect(
      <String>[
        for (final CalendarView view in CalendarView.values)
          calendarTitle(view, _december(3), language),
      ],
      <String>['December 2026', '2026', '2016 – 2027'],
    );
  });

  test('should tell whether the other pages have days', () {
    final DateLimits limits = DateLimits(
      min: _december(31),
      max: DateTime(2027, 1, 5),
    );
    expect(calendarPages(CalendarView.days, _december(1), limits), (
      previous: false,
      next: true,
    ));
    expect(calendarPages(CalendarView.months, DateTime(2027), limits), (
      previous: true,
      next: false,
    ));
  });

  test('should move with the keys', () {
    DateTime? move(
      LogicalKeyboardKey key, {
      CalendarView view = CalendarView.days,
      bool isShiftPressed = false,
      bool isLtr = true,
    }) => calendarKeyDate(
      view,
      _december(3),
      key,
      isShiftPressed: isShiftPressed,
      isLtr: isLtr,
      firstDayOfWeek: DateTime.sunday,
    );

    expect(move(LogicalKeyboardKey.arrowRight), _december(4));
    expect(move(LogicalKeyboardKey.arrowRight, isLtr: false), _december(2));
    expect(move(LogicalKeyboardKey.arrowUp), DateTime(2026, 11, 26));
    expect(move(LogicalKeyboardKey.home), DateTime(2026, 11, 29));
    expect(move(LogicalKeyboardKey.end), _december(5));
    expect(move(LogicalKeyboardKey.pageDown), DateTime(2027, 1, 3));
    expect(
      move(LogicalKeyboardKey.pageUp, isShiftPressed: true),
      DateTime(2025, 12, 3),
    );
    expect(move(LogicalKeyboardKey.enter), isNull);

    DateTime? moveIn(CalendarView view, LogicalKeyboardKey key) =>
        move(key, view: view);
    expect(
      moveIn(CalendarView.months, LogicalKeyboardKey.arrowUp),
      DateTime(2026, 9, 3),
    );
    expect(
      moveIn(CalendarView.months, LogicalKeyboardKey.home),
      DateTime(2026, 1, 3),
    );
    expect(
      moveIn(CalendarView.years, LogicalKeyboardKey.end),
      DateTime(2027, 12, 3),
    );
    expect(
      moveIn(CalendarView.years, LogicalKeyboardKey.pageUp),
      DateTime(2014, 12, 3),
    );
  });
}
