// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_time_picker_test.dart
// @description Unit tests of OhmyuiDateTimePicker: the typed text, the calendar
// and the columns, the limits, Escape, a phone, the language, what screen
// readers read and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

DateTime _december(int day, [int hour = 0, int minute = 0]) =>
    DateTime(2026, 12, day, hour, minute);

void main() {
  final Finder field = find.byType(EditableText);
  final Finder button = find.byIcon(OhmyuiIcons.calendarClock);

  late List<DateTime?> changes;
  setUp(() => changes = <DateTime?>[]);

  /// Field that keeps its value, as an application does.
  Widget picker({DateTime? value, DateTime? min, OhmyuiTime? initialTime}) =>
      StatefulBuilder(
        builder: (BuildContext context, StateSetter setState) =>
            OhmyuiDateTimePicker(
              semanticLabel: 'Meeting',
              value: value,
              min: min,
              initialMonth: _december(1),
              initialTime: initialTime,
              minuteStep: 30,
              onChanged: (DateTime? next) {
                changes.add(next);
                setState(() => value = next);
              },
            ),
      );

  String textOf(WidgetTester tester) =>
      tester.widget<EditableText>(field).controller.text;

  Future<void> tap(WidgetTester tester, Finder finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  /// Shows the field on a phone.
  void usePhone(WidgetTester tester) {
    tester.view.physicalSize = const Size(360, 760);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
  }

  testWidgets('should take a typed date with its time', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker());
    expect(find.text('mm/dd/yyyy, hh:mm AM/PM'), findsOne);
    await tester.enterText(field, '12/7/2026, 2:30 pm');
    await tester.pumpAndSettle();
    expect(changes, <DateTime>[_december(7, 14, 30)]);
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(changes, hasLength(1));
    expect(textOf(tester), '12/07/2026, 2:30 PM');
  });

  testWidgets('should choose a day and a time', (WidgetTester tester) async {
    await pumpInApp(tester, picker(value: _december(15, 14, 30)));
    await tap(tester, button);
    for (final String option in <String>['20', '00', 'AM']) {
      await tap(tester, find.text(option));
    }
    expect(changes, <DateTime>[
      _december(20, 14, 30),
      _december(20, 14),
      _december(20, 2),
    ]);
    expect(textOf(tester), '12/20/2026, 2:00 AM');
    await tap(tester, find.text('Done'));
    expect(find.text('December 2026'), findsNothing);
  });

  testWidgets('should give a day the first time within the limits', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      picker(min: _december(15, 9, 30), initialTime: const OhmyuiTime(8, 0)),
    );
    await tap(tester, button);
    await tap(tester, find.text('14'));
    expect(changes, isEmpty);
    await tap(tester, find.text('15'));
    expect(changes, <DateTime>[_december(15, 9, 30)]);
  });

  testWidgets('should give back the value with Escape', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: _december(15, 14, 30)));
    await tap(tester, button);
    await tap(tester, find.text('20'));
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(changes, <DateTime>[_december(20, 14, 30), _december(15, 14, 30)]);
    expect(find.text('December 2026'), findsNothing);
  });

  testWidgets('should have the time below the calendar on a phone', (
    WidgetTester tester,
  ) async {
    usePhone(tester);
    await pumpInApp(tester, picker(value: _december(15, 14, 30)));
    await tap(tester, button);
    expect(tester.takeException(), isNull);
    expect(
      tester.getTopLeft(find.text('PM')).dy,
      greaterThan(tester.getBottomLeft(find.text('31')).dy),
    );
    await tap(tester, find.text('AM'));
    expect(changes, <DateTime>[_december(15, 2, 30)]);
  });

  testWidgets('should follow the language', (WidgetTester tester) async {
    await pumpInApp(tester, picker(), locale: const Locale('it'));
    await tester.enterText(field, '7/12/2026 14:30');
    await tester.pumpAndSettle();
    expect(changes, <DateTime>[_december(7, 14, 30)]);
  });

  testWidgets('should be read with its value', (WidgetTester tester) async {
    await pumpInApp(tester, picker(value: _december(15, 14, 30)));
    expect(
      find.semantics.byLabel(
        'Change date and time, Tuesday, December 15, 2026, 2:30 PM',
      ),
      findsOne,
    );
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
      await pumpInApp(tester, picker(value: _december(15, 14, 30)));
      await tap(tester, button);
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
