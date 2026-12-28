// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file otp_test.dart
// @description Unit tests of OhmyuiOtp: the typed and the pasted code, the
// boxes, the keyboard, a new value, the width, what screen readers read and the
// touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  final Finder field = find.byType(EditableText);

  late List<String> changes;
  late List<String> codes;
  setUp(() {
    changes = <String>[];
    codes = <String>[];
  });

  /// Field that keeps its code, as an application does.
  Widget otp({
    String value = '',
    bool masked = false,
    OhmyuiOtpSize size = OhmyuiOtpSize.md,
  }) => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) => OhmyuiOtp(
      value: value,
      masked: masked,
      size: size,
      groupSize: 3,
      onChanged: (String next) {
        changes.add(next);
        setState(() => value = next);
      },
      onCompleted: codes.add,
    ),
  );

  TextEditingValue valueOf(WidgetTester tester) =>
      tester.widget<EditableText>(field).controller.value;

  /// Point of a box, which is 42 pixels wide with a gap of 8.
  Offset boxAt(WidgetTester tester, int index) {
    final Rect rect = tester.getRect(find.byType(OhmyuiOtp));
    return Offset(rect.left + index * 50 + 21, rect.center.dy);
  }

  testWidgets('should show each character in its box', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, otp());
    await tester.enterText(field, '12a');
    await tester.pumpAndSettle();
    expect(changes, <String>['12']);
    expect(find.text('1'), findsOne);
    expect(find.text('2'), findsOne);
    expect(codes, isEmpty);
    await tester.enterText(field, '123 456');
    await tester.pumpAndSettle();
    expect(changes, <String>['12', '123456']);
    expect(codes, <String>['123456']);
  });

  testWidgets('should replace the character of the pressed box', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, otp(value: '1234'));
    await tester.tapAt(boxAt(tester, 1));
    await tester.pumpAndSettle();
    expect(
      valueOf(tester).selection,
      const TextSelection(baseOffset: 1, extentOffset: 2),
    );
    tester.testTextInput.updateEditingValue(
      const TextEditingValue(
        text: '1934',
        selection: TextSelection.collapsed(offset: 2),
      ),
    );
    await tester.pumpAndSettle();
    expect(changes, <String>['1934']);
    expect(valueOf(tester).selection.start, 2);
  });

  testWidgets('should move between the boxes with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, otp(value: '1234'));
    await tester.tapAt(boxAt(tester, 5));
    await tester.pumpAndSettle();
    // The first empty box: a code has no gaps.
    expect(valueOf(tester).selection.start, 4);
    for (final (LogicalKeyboardKey key, int caret)
        in <(LogicalKeyboardKey, int)>[
          (LogicalKeyboardKey.arrowLeft, 3),
          (LogicalKeyboardKey.home, 0),
          (LogicalKeyboardKey.arrowRight, 1),
        ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
      expect(valueOf(tester).selection.start, caret);
    }
    await tester.sendKeyEvent(LogicalKeyboardKey.delete);
    await tester.pumpAndSettle();
    expect(changes, <String>['134']);
  });

  testWidgets('should show a new value', (WidgetTester tester) async {
    await pumpInApp(tester, OhmyuiOtp(value: '12', onChanged: changes.add));
    await pumpInApp(tester, OhmyuiOtp(value: '', onChanged: changes.add));
    expect(valueOf(tester).text, '');
    expect(find.text('1'), findsNothing);
    expect(changes, isEmpty);
  });

  testWidgets('should hide the characters', (WidgetTester tester) async {
    await pumpInApp(tester, otp(value: '12', masked: true));
    expect(find.text('1'), findsNothing);
    expect(tester.widget<EditableText>(field).obscureText, isTrue);
  });

  testWidgets('should get smaller in a narrow container', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, otp(size: OhmyuiOtpSize.xl));
    expect(tester.takeException(), isNull);
    expect(tester.getRect(field).width, closeTo(containerWidth, 0.01));
  });

  testWidgets('should be read as one field', (WidgetTester tester) async {
    await pumpInApp(tester, otp(value: '12'));
    expect(
      find.semantics.byLabel('Verification code'),
      isSemantics(
        label: 'Verification code',
        value: '12',
        hint: '6-digit code',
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
      await pumpInApp(tester, otp(size: OhmyuiOtpSize.xs));
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
