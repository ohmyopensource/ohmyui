// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file button_test.dart
// @description Unit tests of OhmyuiButton: its size, the tap, the keyboard, the
// states, what screen readers read, the ripple, the touch area on Android and
// iOS and the contrast of the text in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  late int presses;
  setUp(() => presses = 0);
  void press() => presses++;

  final Finder button = find.byType(OhmyuiButton);

  testWidgets('should fill the width of its container', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiButton(label: 'Save', onPressed: press));
    expect(find.text('Save'), findsOne);
    expect(tester.getSize(button).width, containerWidth);
  });

  testWidgets('should take the width of its content in a row', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Row(
        children: <Widget>[OhmyuiButton(label: 'Save', onPressed: press)],
      ),
    );
    expect(tester.getSize(button).width, lessThan(containerWidth));
  });

  testWidgets('should have the height of its size with a mouse', (
    WidgetTester tester,
  ) async {
    const Map<OhmyuiButtonSize, double> heights = <OhmyuiButtonSize, double>{
      OhmyuiButtonSize.xs: OhmyuiTokens.controlHeightXs,
      OhmyuiButtonSize.sm: OhmyuiTokens.controlHeightSm,
      OhmyuiButtonSize.md: OhmyuiTokens.controlHeightMd,
      OhmyuiButtonSize.lg: OhmyuiTokens.controlHeightLg,
    };
    for (final OhmyuiButtonSize size in OhmyuiButtonSize.values) {
      await pumpInApp(
        tester,
        OhmyuiButton(label: 'Save', size: size, onPressed: press),
      );
      expect(tester.getSize(button).height, heights[size]);
    }
  }, variant: TargetPlatformVariant.desktop());

  testWidgets('should be a square with only the icon', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Center(
        child: OhmyuiButton(
          icon: const Icon(OhmyuiIcons.trash),
          iconOnly: true,
          semanticLabel: 'Delete',
          onPressed: press,
        ),
      ),
    );
    expect(tester.getSize(button), const Size(42, 42));
    expect(
      find.semantics.byLabel('Delete'),
      isSemantics(label: 'Delete', isButton: true, hasTapAction: true),
    );
  }, variant: TargetPlatformVariant.desktop());

  testWidgets('should call onPressed when it is tapped', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiButton(label: 'Save', onPressed: press));
    await tester.tap(button);
    expect(presses, 1);
  });

  testWidgets('should ignore the taps when disabled, loading or succeeded', (
    WidgetTester tester,
  ) async {
    for (final OhmyuiButton inert in <OhmyuiButton>[
      OhmyuiButton(label: 'Save', disabled: true, onPressed: press),
      OhmyuiButton(label: 'Save', loading: true, onPressed: press),
      OhmyuiButton(label: 'Save', succeeded: true, onPressed: press),
      const OhmyuiButton(label: 'Save', onPressed: null),
    ]) {
      await pumpInApp(tester, inert);
      await tester.tap(button);
      expect(
        find.semantics.byLabel('Save'),
        isSemantics(
          label: 'Save',
          isButton: true,
          hasEnabledState: true,
          isEnabled: false,
          hasTapAction: false,
        ),
      );
    }
    expect(presses, 0);
  });

  testWidgets('should respond to Enter, Space and screen readers', (
    WidgetTester tester,
  ) async {
    final FocusNode focusNode = FocusNode();
    addTearDown(focusNode.dispose);
    await pumpInApp(
      tester,
      OhmyuiButton(label: 'Save', focusNode: focusNode, onPressed: press),
    );
    focusNode.requestFocus();
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    expect(presses, 1);
    await tester.sendKeyEvent(LogicalKeyboardKey.space);
    expect(presses, 2);
    tester.semantics.tap(find.semantics.byLabel('Save'));
    expect(presses, 3);
  });

  testWidgets('should keep the focus while it loads, not when disabled', (
    WidgetTester tester,
  ) async {
    final FocusNode focusNode = FocusNode();
    addTearDown(focusNode.dispose);
    Widget build({bool loading = false, bool disabled = false}) {
      return OhmyuiButton(
        label: 'Save',
        loading: loading,
        disabled: disabled,
        focusNode: focusNode,
        onPressed: press,
      );
    }

    await pumpInApp(tester, build());
    focusNode.requestFocus();
    await tester.pump();
    await pumpInApp(tester, build(loading: true));
    await tester.pump();
    expect(focusNode.hasFocus, isTrue);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    expect(presses, 0);
    await pumpInApp(tester, build(disabled: true));
    await tester.pump();
    expect(focusNode.hasFocus, isFalse);
  });

  testWidgets('should tell its state in the language of the application', (
    WidgetTester tester,
  ) async {
    final Widget loading = OhmyuiButton(
      label: 'Save',
      icon: const Icon(OhmyuiIcons.save),
      loading: true,
      onPressed: press,
    );
    await pumpInApp(tester, loading);
    expect(find.byIcon(OhmyuiIcons.loaderCircle), findsOne);
    expect(find.byIcon(OhmyuiIcons.save), findsNothing);
    expect(
      find.semantics.byLabel('Save'),
      isSemantics(label: 'Save', value: 'Loading'),
    );
    await pumpInApp(tester, loading, locale: const Locale('it'));
    expect(
      find.semantics.byLabel('Save'),
      isSemantics(label: 'Save', value: 'Caricamento in corso'),
    );
  });

  testWidgets('should show the succeeded label, or keep the label', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiButton(
        label: 'Save',
        succeeded: true,
        succeededLabel: 'Saved!',
        onPressed: press,
      ),
    );
    expect(find.text('Saved!'), findsOne);
    expect(find.text('Save'), findsNothing);
    expect(find.byIcon(OhmyuiIcons.circleCheck), findsOne);
    await pumpInApp(
      tester,
      OhmyuiButton(label: 'Save', succeeded: true, onPressed: press),
    );
    expect(find.text('Save'), findsOne);
    expect(
      find.semantics.byLabel('Save'),
      isSemantics(label: 'Save', value: 'Success'),
    );
  });

  testWidgets('should put the icon on the side that is set', (
    WidgetTester tester,
  ) async {
    for (final OhmyuiButtonIconPosition position
        in OhmyuiButtonIconPosition.values) {
      await pumpInApp(
        tester,
        OhmyuiButton(
          label: 'Save',
          icon: const Icon(OhmyuiIcons.save),
          iconPosition: position,
          onPressed: press,
        ),
      );
      final double icon = tester.getCenter(find.byIcon(OhmyuiIcons.save)).dx;
      final double label = tester.getCenter(find.text('Save')).dx;
      expect(icon < label, position == OhmyuiButtonIconPosition.start);
    }
  });

  testWidgets('should show a ripple, unless the user reduces the motion', (
    WidgetTester tester,
  ) async {
    for (final (bool android, bool ios) in <(bool, bool)>[
      (false, false),
      (true, false),
      (false, true),
    ]) {
      await pumpInApp(
        tester,
        OhmyuiButton(label: 'Save', onPressed: press),
        disablesAnimations: android,
        reducesMotion: ios,
      );
      await tester.tap(button);
      await tester.pump();
      await tester.pump(OhmyuiTokens.transitionDurationFast);
      final PaintPattern ripple = paints..circle();
      expect(button, android || ios ? isNot(ripple) : ripple);
      await tester.pumpAndSettle();
    }
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiButtonSize size in OhmyuiButtonSize.values) {
        await pumpInApp(
          tester,
          Center(
            child: OhmyuiButton(
              icon: const Icon(OhmyuiIcons.trash),
              iconOnly: true,
              size: size,
              semanticLabel: 'Delete',
              onPressed: press,
            ),
          ),
        );
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets(
      'should have a readable label in the ${brightness.name} theme',
      (WidgetTester tester) async {
        final SemanticsHandle handle = tester.ensureSemantics();
        for (final OhmyuiButtonVariant variant in <OhmyuiButtonVariant>[
          OhmyuiButtonVariant.ghost,
          OhmyuiButtonVariant.outline,
          OhmyuiButtonVariant.outlineError,
          OhmyuiButtonVariant.flat,
        ]) {
          await pumpInApp(
            tester,
            OhmyuiButton(label: 'Save', variant: variant, onPressed: press),
            brightness: brightness,
          );
          await expectLater(tester, meetsGuideline(textContrastGuideline));
        }
        handle.dispose();
      },
    );
  }
}
