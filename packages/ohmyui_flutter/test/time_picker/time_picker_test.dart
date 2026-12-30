// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file time_picker_test.dart
// @description Unit tests of OhmyuiTimePicker: the typed time, the columns, the
// steps and the limits, the keyboard, Now and Done, Escape, the hours of the
// clock, what screen readers read and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  final Finder field = find.byType(EditableText);

  late List<OhmyuiTime?> changes;
  late FocusNode focusNode;
  setUp(() {
    changes = <OhmyuiTime?>[];
    focusNode = FocusNode();
  });
  tearDown(() => focusNode.dispose());

  /// Field that keeps its value, as an application does.
  Widget picker({
    OhmyuiTime? value,
    OhmyuiTime? min,
    OhmyuiTime? max,
    int minuteStep = 1,
    OhmyuiHourCycle? hourCycle,
    bool clearable = false,
  }) => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) => OhmyuiTimePicker(
      semanticLabel: 'Start',
      value: value,
      min: min,
      max: max,
      minuteStep: minuteStep,
      hourCycle: hourCycle,
      clearable: clearable,
      focusNode: focusNode,
      onChanged: (OhmyuiTime? next) {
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

  Future<void> press(
    WidgetTester tester,
    LogicalKeyboardKey key, {
    String? character,
  }) async {
    await tester.sendKeyEvent(key, character: character);
    await tester.pumpAndSettle();
  }

  testWidgets('should take a typed time', (WidgetTester tester) async {
    await pumpInApp(tester, picker());
    expect(find.text('hh:mm AM/PM'), findsOne);
    await type(tester, '2:30');
    expect(changes, isEmpty);
    await type(tester, '2:30 pm');
    expect(changes, <OhmyuiTime>[const OhmyuiTime(14, 30)]);
    await type(tester, '930');
    await leave(tester);
    expect(changes.last, const OhmyuiTime(9, 30));
    expect(textOf(tester), '9:30 AM');
  });

  testWidgets('should leave out a text that is not a time', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      picker(value: const OhmyuiTime(10, 0), min: const OhmyuiTime(9, 0)),
    );
    for (final String text in <String>['soon', '7:00 am']) {
      await type(tester, text);
      await leave(tester);
      expect(textOf(tester), '10:00 AM');
    }
    expect(changes, isEmpty);
    await type(tester, '');
    expect(changes, <OhmyuiTime?>[null]);
  });

  testWidgets('should choose each part of the time', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      picker(value: const OhmyuiTime(14, 5), minuteStep: 5),
    );
    await tap(tester, find.byIcon(OhmyuiIcons.clock));
    for (final String option in <String>['4', '15', 'AM']) {
      await tap(tester, find.text(option));
    }
    expect(changes, <OhmyuiTime>[
      const OhmyuiTime(16, 5),
      const OhmyuiTime(16, 15),
      const OhmyuiTime(4, 15),
    ]);
    expect(textOf(tester), '4:15 AM');
    await tap(tester, find.text('Done'));
    expect(find.text('Done'), findsNothing);
    // The keyboard of the phone stays closed.
    expect(focusNode.hasFocus, isFalse);
  });

  testWidgets('should follow the steps and the limits', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      picker(
        value: const OhmyuiTime(17, 0),
        max: const OhmyuiTime(17, 30),
        minuteStep: 30,
        hourCycle: OhmyuiHourCycle.h24,
      ),
    );
    await tap(tester, find.byIcon(OhmyuiIcons.clock));
    expect(find.text('15'), findsNothing);
    await tap(tester, find.text('18'));
    expect(changes, isEmpty);
    await tap(tester, find.text('30'));
    expect(changes, <OhmyuiTime>[const OhmyuiTime(17, 30)]);
  });

  testWidgets('should give back the time with Escape', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: const OhmyuiTime(10, 0)));
    await tap(tester, find.byIcon(OhmyuiIcons.clock));
    await tap(tester, find.text('11'));
    await press(tester, LogicalKeyboardKey.escape);
    expect(changes, <OhmyuiTime>[
      const OhmyuiTime(11, 0),
      const OhmyuiTime(10, 0),
    ]);
    expect(textOf(tester), '10:00 AM');
    expect(find.text('Done'), findsNothing);
  });

  testWidgets('should choose with the keyboard', (WidgetTester tester) async {
    await pumpInApp(tester, picker(value: const OhmyuiTime(10, 0)));
    focusNode.requestFocus();
    await tester.pumpAndSettle();
    await tester.sendKeyDownEvent(LogicalKeyboardKey.altLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.altLeft);
    await tester.pumpAndSettle();
    expect(find.text('Done'), findsOne);
    await press(tester, LogicalKeyboardKey.arrowDown);
    await press(tester, LogicalKeyboardKey.arrowRight);
    await press(tester, LogicalKeyboardKey.digit3, character: '3');
    await press(tester, LogicalKeyboardKey.digit0, character: '0');
    expect(changes, <OhmyuiTime>[
      const OhmyuiTime(11, 0),
      const OhmyuiTime(11, 3),
      const OhmyuiTime(11, 30),
    ]);
    await press(tester, LogicalKeyboardKey.enter);
    expect(find.text('Done'), findsNothing);
    expect(focusNode.hasFocus, isTrue);
  });

  testWidgets('should choose the current time', (WidgetTester tester) async {
    await pumpInApp(tester, picker(minuteStep: 60));
    await tap(tester, find.byIcon(OhmyuiIcons.clock));
    final int before = DateTime.now().hour;
    await tap(tester, find.text('Now'));
    expect(changes, hasLength(1));
    expect(changes.single!.minute, 0);
    expect(<int>[before, DateTime.now().hour], contains(changes.single!.hour));
    expect(find.text('Now'), findsNothing);
  });

  testWidgets('should follow the clock of the phone', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Builder(
        builder: (BuildContext context) => MediaQuery(
          data: MediaQuery.of(context).copyWith(alwaysUse24HourFormat: true),
          child: picker(value: const OhmyuiTime(14, 30)),
        ),
      ),
    );
    expect(textOf(tester), '14:30');
  });

  testWidgets('should follow the language', (WidgetTester tester) async {
    await pumpInApp(tester, picker(), locale: const Locale('it'));
    expect(find.text('hh:mm'), findsOne);
    await type(tester, '14:30');
    expect(changes, <OhmyuiTime>[const OhmyuiTime(14, 30)]);
  });

  testWidgets('should be read with its value and its columns', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: const OhmyuiTime(14, 30)));
    expect(
      find.semantics.byLabel('Start'),
      isSemantics(
        label: 'Start',
        value: '2:30 PM',
        hint: 'hh:mm AM/PM',
        isTextField: true,
      ),
    );
    expect(find.semantics.byLabel('Change time, 2:30 PM'), findsOne);
    await tap(tester, find.byIcon(OhmyuiIcons.clock));
    expect(
      find.semantics.byLabel('Hours'),
      isSemantics(label: 'Hours', value: '2', isFocused: true),
    );
    expect(
      find.semantics.byLabel('2'),
      isSemantics(
        label: '2',
        isButton: true,
        hasSelectedState: true,
        isSelected: true,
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
      await pumpInApp(
        tester,
        picker(value: const OhmyuiTime(14, 30), clearable: true),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await tap(tester, find.byIcon(OhmyuiIcons.clock));
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
