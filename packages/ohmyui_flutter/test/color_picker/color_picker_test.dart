// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file color_picker_test.dart
// @description Unit tests of OhmyuiColorPicker: the typed color, the area, the
// sliders, the suggested colors, the keyboard, Escape, a color of the screen,
// what screen readers read and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  const Color red = Color(0xFFFF0000);
  const Color blue = Color(0xFF3B82F6);
  const Color green = Color(0xFF22C55E);
  final Finder field = find.byType(EditableText);
  final Finder button = find.byIcon(OhmyuiIcons.palette);
  // This finder can only be made during a test, which reads the semantics.
  late final Finder area = find.bySemanticsLabel('Saturation and brightness');

  late List<Color?> changes;
  late FocusNode focusNode;
  setUp(() {
    changes = <Color?>[];
    focusNode = FocusNode();
  });
  tearDown(() => focusNode.dispose());

  /// Field that keeps its value, as an application does.
  Widget picker({
    Color? value,
    OhmyuiColorFormat format = OhmyuiColorFormat.hex,
    bool alpha = false,
    Future<Color?> Function()? pickFromScreen,
  }) => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) => OhmyuiColorPicker(
      semanticLabel: 'Theme',
      value: value,
      format: format,
      alpha: alpha,
      swatches: const <OhmyuiColorSwatch>[
        OhmyuiColorSwatch(blue, label: 'Blue'),
        OhmyuiColorSwatch(green, label: 'Green'),
      ],
      pickFromScreen: pickFromScreen,
      focusNode: focusNode,
      onChanged: (Color? next) {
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

  Future<void> tap(WidgetTester tester, Finder finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  Future<void> tapAt(WidgetTester tester, Offset position) async {
    await tester.tapAt(position);
    await tester.pumpAndSettle();
  }

  testWidgets('should take a typed color', (WidgetTester tester) async {
    await pumpInApp(tester, picker());
    expect(find.text('#rrggbb'), findsOne);
    await type(tester, '#3B82F6');
    expect(changes, <Color>[blue]);
    await type(tester, '#abc');
    expect(changes, hasLength(1));
    await tapAt(tester, const Offset(5, 5));
    expect(changes.last, const Color(0xFFAABBCC));
    expect(textOf(tester), '#aabbcc');
    await type(tester, 'soon');
    await tapAt(tester, const Offset(5, 5));
    expect(textOf(tester), '#aabbcc');
    expect(changes, hasLength(2));
  });

  testWidgets('should write the color in its form', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: blue, format: OhmyuiColorFormat.rgb));
    expect(textOf(tester), 'rgb(59, 130, 246)');
  });

  testWidgets('should move in the area and along the hues', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: red));
    await tap(tester, button);
    final Rect box = tester.getRect(area);
    await tapAt(
      tester,
      box.topLeft + Offset(0.6 * box.width, 0.2 * box.height),
    );
    expect(changes, <Color>[const Color(0xFFCC5252)]);
    // A pointer that leaves the area stays on its edge.
    await tester.dragFrom(box.center, Offset(box.width, -box.height));
    await tester.pumpAndSettle();
    expect(changes.last, red);
    final Rect hues = tester.getRect(find.bySemanticsLabel('Hue'));
    await tapAt(tester, hues.centerRight - const Offset(1, 0));
    expect(changes.last, const Color(0xFFFF0004));
    expect(area, findsOne);
  });

  testWidgets('should keep the hue of a color without saturation', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: const Color(0xFF808080)));
    await tap(tester, button);
    final Rect hues = tester.getRect(find.bySemanticsLabel('Hue'));
    await tapAt(tester, hues.centerRight - const Offset(1, 0));
    // The color is the same gray.
    expect(changes, isEmpty);
    await tapAt(tester, tester.getRect(area).topRight + const Offset(-1, 1));
    expect(HSVColor.fromColor(changes.last!).hue, closeTo(359, 1));
  });

  testWidgets('should change the color with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: red));
    focusNode.requestFocus();
    await tester.pumpAndSettle();
    await tester.sendKeyDownEvent(LogicalKeyboardKey.altLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.altLeft);
    await tester.pumpAndSettle();
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
    await tester.pumpAndSettle();
    await tester.sendKeyDownEvent(LogicalKeyboardKey.shiftLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.shiftLeft);
    await tester.pumpAndSettle();
    expect(changes, <Color>[const Color(0xFFFC0000), const Color(0xFFFC1919)]);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    expect(area, findsNothing);
    expect(focusNode.hasFocus, isTrue);
  });

  testWidgets('should choose a suggested color, and give back the first one', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: blue));
    await tap(tester, button);
    expect(find.byIcon(OhmyuiIcons.check), findsOne);
    await tap(tester, find.bySemanticsLabel('Green'));
    expect(changes, <Color>[green]);
    expect(
      find.semantics.byLabel('Green'),
      isSemantics(
        label: 'Green',
        isButton: true,
        hasSelectedState: true,
        isSelected: true,
      ),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(changes, <Color>[green, blue]);
    expect(area, findsNothing);
  });

  testWidgets('should have an opacity only when it is asked', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, picker(value: const Color(0x803B82F6)));
    expect(textOf(tester), '#3b82f6');
    await pumpInApp(
      tester,
      picker(value: const Color(0x803B82F6), alpha: true),
    );
    expect(textOf(tester), '#3b82f680');
    await tap(tester, button);
    expect(
      find.semantics.byLabel('Opacity'),
      isSemantics(label: 'Opacity', value: '50%', isSlider: true),
    );
  });

  testWidgets('should take a color of the screen', (WidgetTester tester) async {
    await pumpInApp(tester, picker(value: blue));
    await tap(tester, button);
    expect(find.byIcon(OhmyuiIcons.pipette), findsNothing);
    await tapAt(tester, const Offset(5, 5));
    await pumpInApp(
      tester,
      picker(value: blue, pickFromScreen: () async => green),
    );
    await tap(tester, button);
    await tap(tester, find.byIcon(OhmyuiIcons.pipette));
    expect(changes, <Color>[green]);
  });

  testWidgets('should be read with its value', (WidgetTester tester) async {
    await pumpInApp(tester, picker(value: red));
    expect(find.semantics.byLabel('Change color, #ff0000'), findsOne);
    await tap(tester, button);
    expect(
      find.semantics.byLabel('Saturation and brightness'),
      isSemantics(
        label: 'Saturation and brightness',
        value: 'Saturation 100%, brightness 100%',
        decreasedValue: 'Saturation 90%, brightness 100%',
        isSlider: true,
        hasDecreaseAction: true,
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
        picker(value: blue, alpha: true, pickFromScreen: () async => green),
      );
      await tap(tester, button);
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
