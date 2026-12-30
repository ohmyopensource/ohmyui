// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file switch_test.dart
// @description Unit tests of OhmyuiSwitch: the state, its name, the disabled
// state, the messages, the side of the label, the touch area on Android and iOS
// and the contrast in both themes.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  late List<bool> changes;
  setUp(() => changes = <bool>[]);
  void change(bool checked) => changes.add(checked);

  testWidgets('should pass the new state to onChanged', (
    WidgetTester tester,
  ) async {
    for (final bool checked in <bool>[false, true]) {
      await pumpInApp(
        tester,
        OhmyuiSwitch(label: 'Wi-Fi', checked: checked, onChanged: change),
      );
      await tester.pumpAndSettle();
      expect(
        find.semantics.byLabel('Wi-Fi'),
        isSemantics(
          label: 'Wi-Fi',
          hasToggledState: true,
          isToggled: checked,
          isButton: false,
          hasTapAction: true,
        ),
      );
      await tester.tap(find.text('Wi-Fi'));
    }
    expect(changes, <bool>[true, false]);
  });

  testWidgets('should show the text of the state, and read it without a name', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiSwitch(
        label: 'Wi-Fi',
        labelOn: 'Active',
        labelOff: 'Inactive',
        checked: true,
        onChanged: change,
      ),
    );
    expect(find.textContaining('Active'), findsOne);
    expect(find.semantics.byLabel('Wi-Fi'), findsOne);
    await pumpInApp(
      tester,
      OhmyuiSwitch(
        labelOn: 'Active',
        labelOff: 'Inactive',
        checked: false,
        onChanged: change,
      ),
    );
    expect(find.semantics.byLabel('Inactive'), findsOne);
  });

  testWidgets('should not respond when it is disabled', (
    WidgetTester tester,
  ) async {
    for (final Widget inert in <Widget>[
      OhmyuiSwitch(
        label: 'Wi-Fi',
        checked: false,
        disabled: true,
        onChanged: change,
      ),
      const OhmyuiSwitch(label: 'Wi-Fi', checked: false, onChanged: null),
    ]) {
      await pumpInApp(tester, inert);
      await tester.tap(find.text('Wi-Fi'));
      expect(
        find.semantics.byLabel('Wi-Fi'),
        isSemantics(
          label: 'Wi-Fi',
          hasEnabledState: true,
          isEnabled: false,
          hasTapAction: false,
        ),
      );
    }
    expect(changes, isEmpty);
  });

  testWidgets('should show one message, the error first', (
    WidgetTester tester,
  ) async {
    Widget build({String error = '', String success = ''}) => OhmyuiSwitch(
      label: 'Wi-Fi',
      hint: 'Help',
      errorMessage: error,
      successMessage: success,
      checked: false,
      onChanged: change,
    );

    await pumpInApp(tester, build());
    expect(find.text('Help'), findsOne);
    await pumpInApp(tester, build(success: 'Right'));
    expect(find.text('Help'), findsNothing);
    expect(find.text('Right'), findsOne);
    await pumpInApp(tester, build(error: 'Wrong', success: 'Right'));
    expect(find.text('Right'), findsNothing);
    expect(
      find.semantics.byLabel('Wrong'),
      isSemantics(label: 'Wrong', isLiveRegion: true),
    );
    expect(
      find.semantics.byLabel('Wi-Fi'),
      isSemantics(
        label: 'Wi-Fi',
        validationResult: SemanticsValidationResult.invalid,
      ),
    );
  });

  testWidgets('should put the label on the side that is set', (
    WidgetTester tester,
  ) async {
    for (final OhmyuiSwitchLabelPosition position
        in OhmyuiSwitchLabelPosition.values) {
      await pumpInApp(
        tester,
        OhmyuiSwitch(
          label: 'Wi-Fi',
          checked: true,
          labelPosition: position,
          onChanged: change,
        ),
      );
      final double track = tester.getCenter(find.byType(AnimatedAlign)).dx;
      final double label = tester.getCenter(find.text('Wi-Fi')).dx;
      expect(label < track, position == OhmyuiSwitchLabelPosition.start);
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
      await pumpInApp(
        tester,
        Column(
          children: <Widget>[
            for (final OhmyuiSwitchSize size in OhmyuiSwitchSize.values)
              OhmyuiSwitch(
                semanticLabel: size.name,
                size: size,
                checked: false,
                onChanged: change,
              ),
          ],
        ),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final (String error, String success) in <(String, String)>[
        ('', ''),
        ('', 'Right'),
        ('Wrong', ''),
      ]) {
        await pumpInApp(
          tester,
          OhmyuiSwitch(
            label: 'Wi-Fi',
            hint: 'Help',
            errorMessage: error,
            successMessage: success,
            checked: false,
            onChanged: change,
          ),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
