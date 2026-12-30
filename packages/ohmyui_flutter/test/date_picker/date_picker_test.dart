// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_picker_test.dart
// @description Unit tests of OhmyuiDatePicker: the typed date, the calendar,
// the keyboard, the clear button, the limits, a range, the language, what
// screen readers read and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

DateTime _december(int day) => DateTime(2026, 12, day);

void main() {
  final Finder field = find.byType(EditableText);

  late List<DateTime?> changes;
  late FocusNode focusNode;
  setUp(() {
    changes = <DateTime?>[];
    focusNode = FocusNode();
  });
  tearDown(() => focusNode.dispose());

  /// Field that keeps its value, as an application does.
  Widget picker({DateTime? value, DateTime? min, bool clearable = false}) =>
      StatefulBuilder(
        builder: (BuildContext context, StateSetter setState) =>
            OhmyuiDatePicker(
              semanticLabel: 'Exam date',
              hint: 'In the winter session',
              value: value,
              min: min,
              clearable: clearable,
              focusNode: focusNode,
              onChanged: (DateTime? next) {
                changes.add(next);
                setState(() => value = next);
              },
            ),
      );

  String textOf(WidgetTester tester) =>
      tester.widget<EditableText>(field).controller.text;

  Future<void> type(WidgetTester tester, String text) async {
    await tester.enterText(field, text);
    await tester.pumpAndSettle();
  }

  Future<void> leave(WidgetTester tester) async {
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
  }

  Future<void> tap(WidgetTester tester, Finder finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  testWidgets('should take a typed date', (WidgetTester tester) async {
    await pumpInApp(tester, picker());
    expect(find.text('mm/dd/yyyy'), findsOne);
    await type(tester, '12/5/2026');
    expect(changes, <DateTime>[_december(5)]);
    // The text does not change while the user types.
    expect(textOf(tester), '12/5/2026');
    await type(tester, '12/15/26');
    expect(changes, hasLength(1));
    await leave(tester);
    expect(changes, <DateTime>[_december(5), _december(15)]);
    expect(textOf(tester), '12/15/2026');
  });

  testWidgets('should leave out a text that is not a date', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: _december(15), min: _december(10)));
    for (final String text in <String>['soon', '12/09/2026']) {
      await type(tester, text);
      await leave(tester);
      expect(textOf(tester), '12/15/2026');
    }
    expect(changes, isEmpty);
    await type(tester, '');
    expect(changes, <DateTime?>[null]);
  });

  testWidgets('should choose a date in the calendar', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: _december(15)));
    await tap(tester, find.byIcon(OhmyuiIcons.calendar));
    expect(find.text('December 2026'), findsOne);
    await tap(tester, find.text('20'));
    expect(find.text('December 2026'), findsNothing);
    expect(changes, <DateTime>[_december(20)]);
    expect(textOf(tester), '12/20/2026');
    // The keyboard of the phone stays closed.
    expect(focusNode.hasFocus, isFalse);
  });

  testWidgets('should close the calendar without a choice', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: _december(15)));
    await tap(tester, find.byIcon(OhmyuiIcons.calendar));
    await leave(tester);
    expect(find.text('December 2026'), findsNothing);
    await tap(tester, find.byIcon(OhmyuiIcons.calendar));
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(find.text('December 2026'), findsNothing);
    expect(changes, isEmpty);
  });

  testWidgets('should open and choose with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: _december(15)));
    focusNode.requestFocus();
    await tester.pumpAndSettle();
    await tester.sendKeyDownEvent(LogicalKeyboardKey.altLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.altLeft);
    await tester.pumpAndSettle();
    expect(find.text('December 2026'), findsOne);
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.enter,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
    expect(changes, <DateTime>[_december(16)]);
    expect(focusNode.hasFocus, isTrue);
  });

  testWidgets('should clear the value', (WidgetTester tester) async {
    await pumpInApp(tester, picker(value: _december(15), clearable: true));
    await tap(tester, find.byIcon(OhmyuiIcons.x));
    expect(changes, <DateTime?>[null]);
    expect(textOf(tester), '');
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
  });

  testWidgets('should take a range', (WidgetTester tester) async {
    final List<OhmyuiDateRange?> ranges = <OhmyuiDateRange?>[];
    OhmyuiDateRange? range;
    await pumpInApp(
      tester,
      StatefulBuilder(
        builder: (BuildContext context, StateSetter setState) =>
            OhmyuiDatePicker.range(
              value: range,
              onChanged: (OhmyuiDateRange? next) {
                ranges.add(next);
                setState(() => range = next);
              },
            ),
      ),
    );
    await type(tester, '12/12/2026 - 12/03/2026');
    await leave(tester);
    expect(textOf(tester), '12/03/2026 – 12/12/2026');
    await tap(tester, find.byIcon(OhmyuiIcons.calendar));
    await tap(tester, find.text('14'));
    // The calendar waits for the last day.
    expect(find.text('December 2026'), findsOne);
    await tap(tester, find.text('18'));
    expect(find.text('December 2026'), findsNothing);
    expect(ranges, <OhmyuiDateRange>[
      (start: _december(3), end: _december(12)),
      (start: _december(14), end: _december(18)),
    ]);
  });

  testWidgets('should follow the language', (WidgetTester tester) async {
    await pumpInApp(tester, picker(), locale: const Locale('it'));
    expect(find.text('gg/mm/aaaa'), findsOne);
    await type(tester, '15/12/2026');
    expect(changes, <DateTime>[_december(15)]);
  });

  testWidgets('should be read with its format and its value', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: _december(15)));
    expect(
      find.semantics.byLabel('Exam date'),
      isSemantics(
        label: 'Exam date',
        value: '12/15/2026',
        hint: 'mm/dd/yyyy\nIn the winter session',
        isTextField: true,
      ),
    );
    const String button = 'Change date, Tuesday, December 15, 2026';
    expect(
      find.semantics.byLabel(button),
      isSemantics(
        label: button,
        isButton: true,
        hasExpandedState: true,
        isExpanded: false,
      ),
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
      await pumpInApp(tester, picker(value: _december(15), clearable: true));
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
