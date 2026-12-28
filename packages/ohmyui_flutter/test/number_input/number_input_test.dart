// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file number_input_test.dart
// @description Unit tests of OhmyuiNumberInput: the buttons, the typed text,
// the keyboard, the limits, the language, the states, what screen readers read
// and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  final Finder text = find.byType(EditableText);
  final Finder plus = find.byIcon(OhmyuiIcons.plus);
  final Finder minus = find.byIcon(OhmyuiIcons.minus);

  late List<num?> changes;
  late FocusNode focusNode;
  setUp(() {
    changes = <num?>[];
    focusNode = FocusNode();
  });
  tearDown(() => focusNode.dispose());

  String textOf(WidgetTester tester) =>
      tester.widget<EditableText>(text).controller.text;

  /// Shows a field that keeps its value, as an application does.
  Future<void> pumpField(
    WidgetTester tester,
    num? value, {
    num? min,
    num? max,
    num step = 1,
    bool readOnly = false,
    Locale? locale,
  }) {
    return pumpInApp(
      tester,
      StatefulBuilder(
        builder: (BuildContext context, StateSetter setState) =>
            OhmyuiNumberInput(
              label: 'Seats',
              min: min,
              max: max,
              step: step,
              readOnly: readOnly,
              focusNode: focusNode,
              value: value,
              onChanged: (num? next) {
                changes.add(next);
                setState(() => value = next);
              },
            ),
      ),
      locale: locale,
    );
  }

  testWidgets('should change by one step with the buttons', (
    WidgetTester tester,
  ) async {
    await pumpField(tester, 5, max: 6);
    await tester.tap(plus);
    await tester.pumpAndSettle();
    expect(textOf(tester), '6');
    expect(
      find.semantics.byLabel('Increase'),
      isSemantics(label: 'Increase', isButton: true, isEnabled: false),
    );
    await tester.tap(plus);
    await tester.tap(minus);
    await tester.pumpAndSettle();
    expect(changes, <num>[6, 5]);
    expect(focusNode.hasFocus, isFalse);
  });

  testWidgets('should go on while a button stays pressed', (
    WidgetTester tester,
  ) async {
    await pumpField(tester, 5, max: 8);
    final TestGesture finger = await tester.startGesture(
      tester.getCenter(plus),
    );
    await tester.pump(const Duration(milliseconds: 200));
    expect(changes, <num>[6]);
    await tester.pump(const Duration(seconds: 1));
    expect(changes, <num>[6, 7, 8]);
    await finger.up();
    await tester.pumpAndSettle();
    expect(textOf(tester), '8');

    final TestGesture other = await tester.startGesture(
      tester.getCenter(minus),
    );
    await tester.pump(const Duration(milliseconds: 200));
    await other.up();
    await tester.pump(const Duration(seconds: 1));
    expect(changes, <num>[6, 7, 8, 7]);
  });

  testWidgets('should pass the value that it will show', (
    WidgetTester tester,
  ) async {
    await pumpField(tester, 20, min: 10, max: 40);
    await tester.enterText(text, '1');
    await tester.pump();
    expect(changes, <num>[10]);
    expect(textOf(tester), '1');
    await tester.enterText(text, '12');
    await tester.pump();
    expect(changes, <num>[10, 12]);
    await tester.enterText(text, '99');
    focusNode.unfocus();
    await tester.pump();
    expect(changes, <num>[10, 12, 40]);
    expect(textOf(tester), '40');
  });

  testWidgets('should keep the value with a text that is not a number', (
    WidgetTester tester,
  ) async {
    await pumpField(tester, 20);
    await tester.enterText(text, '-');
    await tester.pump();
    expect(changes, isEmpty);
    focusNode.unfocus();
    await tester.pump();
    expect(textOf(tester), '20');
    await tester.enterText(text, '');
    await tester.pump();
    expect(changes, <num?>[null]);
  });

  testWidgets('should use the decimal separator of the language', (
    WidgetTester tester,
  ) async {
    await pumpField(tester, 2.5, step: 0.5, locale: const Locale('it'));
    expect(textOf(tester), '2,5');
    await tester.enterText(text, '3,5');
    await tester.pump();
    expect(changes, <num>[3.5]);
    await tester.tap(plus);
    await tester.pump(const Duration(seconds: 1));
    expect(textOf(tester), '4,0');
  });

  testWidgets('should change with the keyboard', (WidgetTester tester) async {
    await pumpField(tester, 5, min: 0, max: 40);
    focusNode.requestFocus();
    await tester.pump();
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.arrowUp,
      LogicalKeyboardKey.pageDown,
      LogicalKeyboardKey.end,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.home,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pump();
    }
    expect(changes, <num>[6, 0, 40, 39, 0]);
  });

  testWidgets('should show a new value and refuse changes when read only', (
    WidgetTester tester,
  ) async {
    await pumpField(tester, 5, readOnly: true);
    await tester.tap(plus);
    await tester.pumpAndSettle();
    expect(changes, isEmpty);
    await pumpInApp(tester, const OhmyuiNumberInput(value: 7, onChanged: null));
    expect(textOf(tester), '7');
    await pumpInApp(tester, const OhmyuiNumberInput(value: 9, onChanged: null));
    expect(textOf(tester), '9');
  });

  testWidgets('should keep the prefix next to the number, in the center', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiNumberInput(prefix: '€', value: 120, onChanged: changes.add),
    );
    final Rect prefix = tester.getRect(find.text('€'));
    final Rect number = tester.getRect(text);
    expect(
      number.left - prefix.right,
      closeTo(0.35 * OhmyuiTokens.fontSizeMd, 0.01),
    );
    expect(
      (prefix.left + number.right) / 2,
      closeTo(tester.getCenter(find.byType(OhmyuiNumberInput)).dx, 0.01),
    );
  });

  testWidgets('should be read with its unit and its message', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiNumberInput(
        label: 'Weight',
        suffix: 'kg',
        hint: 'Without the case',
        value: 70,
        onChanged: changes.add,
      ),
    );
    expect(
      find.semantics.byLabel('Weight'),
      isSemantics(
        label: 'Weight',
        value: '70',
        hint: 'kg\nWithout the case',
        isTextField: true,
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
      for (final OhmyuiNumberInputControls controls
          in OhmyuiNumberInputControls.values) {
        await pumpInApp(
          tester,
          OhmyuiNumberInput(
            label: 'Seats',
            size: .xs,
            controls: controls,
            value: 5,
            onChanged: changes.add,
          ),
        );
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
