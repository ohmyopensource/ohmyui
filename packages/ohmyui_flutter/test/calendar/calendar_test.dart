// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file calendar_test.dart
// @description Unit tests of OhmyuiCalendar: a day and a range, the limits, the
// months and the years, the keyboard, the swipe, a new value, the language,
// what screen readers read and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

DateTime _december(int day) => DateTime(2026, 12, day);

void main() {
  late List<DateTime> changes;
  late List<DateTime> months;
  setUp(() {
    changes = <DateTime>[];
    months = <DateTime>[];
  });

  /// Calendar that keeps its value, as an application does.
  Widget calendar({
    DateTime? value,
    DateTime? min,
    DateTime? max,
    bool Function(DateTime date)? isDateDisabled,
    bool showWeekNumbers = false,
  }) => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) => OhmyuiCalendar(
      value: value,
      min: min,
      max: max,
      isDateDisabled: isDateDisabled,
      initialMonth: _december(1),
      showWeekNumbers: showWeekNumbers,
      onChanged: (DateTime next) {
        changes.add(next);
        setState(() => value = next);
      },
      onMonthChanged: months.add,
    ),
  );

  Future<void> tap(WidgetTester tester, Finder finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  testWidgets('should choose a day, also of the next month', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, calendar());
    await tap(tester, find.text('15'));
    expect(
      find.semantics.byLabel('Tuesday, December 15, 2026'),
      isSemantics(
        label: 'Tuesday, December 15, 2026',
        isButton: true,
        hasSelectedState: true,
        isSelected: true,
      ),
    );
    await tap(tester, find.text('5').last);
    expect(changes, <DateTime>[_december(15), DateTime(2027, 1, 5)]);
    expect(find.text('January 2027'), findsOne);
    expect(months, <DateTime>[DateTime(2027)]);
  });

  testWidgets('should not choose a day outside the limits', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      calendar(
        min: _december(10),
        max: _december(20),
        isDateDisabled: (DateTime date) => date.weekday == DateTime.sunday,
      ),
    );
    for (final String day in <String>['11', '13', '14', '21']) {
      await tap(tester, find.text(day));
    }
    expect(changes, <DateTime>[_december(11), _december(14)]);
    for (final String label in <String>['Previous month', 'Next month']) {
      expect(
        find.semantics.byLabel(label),
        isSemantics(label: label, isEnabled: false, hasTapAction: false),
      );
    }
  });

  testWidgets('should go to another month and to another year', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, calendar());
    await tap(tester, find.byIcon(OhmyuiIcons.chevronLeft));
    expect(find.text('November 2026'), findsOne);
    await tap(tester, find.text('November 2026'));
    await tap(tester, find.text('2026'));
    expect(find.text('2016 – 2027'), findsOne);
    await tap(tester, find.text('2020'));
    await tap(tester, find.text('Feb'));
    expect(find.text('February 2020'), findsOne);
    expect(months, <DateTime>[DateTime(2026, 11), DateTime(2020, 2)]);
    expect(changes, isEmpty);
  });

  testWidgets('should move and choose with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          calendar(),
        ],
      ),
    );
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      // The buttons of the title, then the days.
      for (int stop = 0; stop < 4; stop++) LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.home,
      LogicalKeyboardKey.pageDown,
      LogicalKeyboardKey.enter,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
    expect(changes, <DateTime>[DateTime(2027, 1, 6)]);
  });

  testWidgets('should change the month with a swipe', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, calendar(max: DateTime(2027, 1, 31)));
    for (final double distance in <double>[-150, -150, 150]) {
      await tester.drag(find.text('16'), Offset(distance, 0));
      await tester.pumpAndSettle();
    }
    // January is the last one.
    expect(months, <DateTime>[DateTime(2027), _december(1)]);
    expect(changes, isEmpty);
  });

  testWidgets('should choose a range, in any order', (
    WidgetTester tester,
  ) async {
    final List<OhmyuiDateRange> ranges = <OhmyuiDateRange>[];
    OhmyuiDateRange? range;
    await pumpInApp(
      tester,
      StatefulBuilder(
        builder: (BuildContext context, StateSetter setState) =>
            OhmyuiCalendar.range(
              value: range,
              initialMonth: _december(1),
              onChanged: (OhmyuiDateRange next) {
                ranges.add(next);
                setState(() => range = next);
              },
              onStarted: changes.add,
            ),
      ),
    );
    await tap(tester, find.text('16'));
    expect(ranges, isEmpty);
    await tap(tester, find.text('12'));
    expect(ranges, <OhmyuiDateRange>[
      (start: _december(12), end: _december(16)),
    ]);
    await tap(tester, find.text('20'));
    expect(ranges, hasLength(1));
    expect(changes, <DateTime>[_december(16), _december(20)]);
  });

  testWidgets('should show the month of a new value', (
    WidgetTester tester,
  ) async {
    Widget calendarOf(DateTime value) =>
        OhmyuiCalendar(value: value, onChanged: changes.add);
    await pumpInApp(tester, calendarOf(_december(15)));
    expect(find.text('December 2026'), findsOne);
    await pumpInApp(tester, calendarOf(DateTime(2027, 3, 2, 9, 30)));
    expect(find.text('March 2027'), findsOne);
    expect(
      find.semantics.byLabel('Tuesday, March 2, 2027'),
      isSemantics(label: 'Tuesday, March 2, 2027', isSelected: true),
    );
  });

  testWidgets('should follow the language', (WidgetTester tester) async {
    await pumpInApp(tester, calendar(), locale: const Locale('it'));
    expect(find.text('Dicembre 2026'), findsOne);
    expect(find.semantics.byLabel('giovedì 3 dicembre 2026'), findsOne);
    // The weeks start on Monday.
    expect(
      tester.getCenter(find.text('Lun')).dx,
      lessThan(tester.getCenter(find.text('Dom')).dx),
    );
  });

  testWidgets('should number the weeks', (WidgetTester tester) async {
    await pumpInApp(tester, calendar(showWeekNumbers: true));
    expect(find.semantics.byLabel('Week 49'), findsOne);
    expect(tester.takeException(), isNull);
  });

  testWidgets('should not change when it is disabled', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiCalendar(value: _december(15), onChanged: null),
    );
    await tap(tester, find.text('16'));
    await tap(tester, find.text('December 2026'));
    expect(tester.takeException(), isNull);
    expect(find.text('16'), findsOne);
  });

  for (final MapEntry<TargetPlatform, AccessibilityGuideline>(
        key: TargetPlatform platform,
        value: AccessibilityGuideline guideline,
      )
      in touchGuidelines.entries) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        // The days are smaller only where they do not fit.
        OverflowBox(maxWidth: 400, child: calendar(value: _december(15))),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
