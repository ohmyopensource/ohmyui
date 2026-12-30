// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file checkbox_test.dart
// @description Unit tests of OhmyuiCheckbox and OhmyuiCheckboxGroup: the state,
// what screen readers read, the disabled and the error states, the side of the
// label, the touch area on Android and iOS and the contrast in both themes.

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
        OhmyuiCheckbox(label: 'News', checked: checked, onChanged: change),
      );
      expect(
        find.semantics.byLabel('News'),
        isSemantics(
          label: 'News',
          hasCheckedState: true,
          isChecked: checked,
          isButton: false,
          hasTapAction: true,
        ),
      );
      expect(find.byIcon(OhmyuiIcons.check), checked ? findsOne : findsNothing);
      await tester.tap(find.text('News'));
    }
    expect(changes, <bool>[true, false]);
  });

  testWidgets('should be neither checked nor unchecked when indeterminate', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiCheckbox(
        label: 'All',
        checked: false,
        indeterminate: true,
        onChanged: change,
      ),
    );
    expect(find.byIcon(OhmyuiIcons.minus), findsOne);
    expect(
      find.semantics.byLabel('All'),
      isSemantics(label: 'All', isCheckStateMixed: true),
    );
    await tester.tap(find.text('All'));
    expect(changes, <bool>[true]);
  });

  testWidgets('should not respond when it or its group is disabled', (
    WidgetTester tester,
  ) async {
    for (final Widget inert in <Widget>[
      OhmyuiCheckbox(
        label: 'News',
        checked: false,
        disabled: true,
        onChanged: change,
      ),
      const OhmyuiCheckbox(label: 'News', checked: false, onChanged: null),
      OhmyuiCheckboxGroup(
        disabled: true,
        children: <Widget>[
          OhmyuiCheckbox(label: 'News', checked: false, onChanged: change),
        ],
      ),
    ]) {
      await pumpInApp(tester, inert);
      await tester.tap(find.text('News'));
      expect(
        find.semantics.byLabel('News'),
        isSemantics(
          label: 'News',
          hasEnabledState: true,
          isEnabled: false,
          hasTapAction: false,
        ),
      );
    }
    expect(changes, isEmpty);
  });

  testWidgets('should tell the description, and the error when it appears', (
    WidgetTester tester,
  ) async {
    Widget build({required bool error}) {
      return OhmyuiCheckbox(
        label: 'Terms',
        description: 'Read them first',
        checked: false,
        required: true,
        error: error,
        errorMessage: 'Accept the terms',
        onChanged: change,
      );
    }

    await pumpInApp(tester, build(error: false));
    expect(find.text('Read them first'), findsOne);
    expect(find.text('Accept the terms'), findsNothing);
    expect(
      find.semantics.byLabel('Terms'),
      isSemantics(label: 'Terms', hint: 'Read them first', isRequired: true),
    );
    await pumpInApp(tester, build(error: true));
    expect(
      find.semantics.byLabel('Terms'),
      isSemantics(
        label: 'Terms',
        validationResult: SemanticsValidationResult.invalid,
      ),
    );
    expect(
      find.semantics.byLabel('Accept the terms'),
      isSemantics(label: 'Accept the terms', isLiveRegion: true),
    );
  });

  testWidgets('should put the label on the side that is set', (
    WidgetTester tester,
  ) async {
    for (final OhmyuiCheckboxLabelPosition position
        in OhmyuiCheckboxLabelPosition.values) {
      await pumpInApp(
        tester,
        OhmyuiCheckbox(
          label: 'News',
          checked: true,
          labelPosition: position,
          onChanged: change,
        ),
      );
      final double box = tester.getCenter(find.byIcon(OhmyuiIcons.check)).dx;
      final double label = tester.getCenter(find.text('News')).dx;
      expect(label < box, position == OhmyuiCheckboxLabelPosition.start);
    }
  });

  testWidgets('should have the size of the box without a label', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Center(
        child: OhmyuiCheckbox(
          semanticLabel: 'Select the row',
          checked: true,
          onChanged: change,
        ),
      ),
    );
    expect(tester.getSize(find.byType(OhmyuiCheckbox)), const Size(18, 18));
  }, variant: TargetPlatformVariant.desktop());

  testWidgets('should name the group and show its texts', (
    WidgetTester tester,
  ) async {
    for (final Axis orientation in Axis.values) {
      await pumpInApp(
        tester,
        OhmyuiCheckboxGroup(
          label: 'Notifications',
          description: 'How we write to you',
          orientation: orientation,
          error: true,
          errorMessage: 'Choose one',
          children: <Widget>[
            OhmyuiCheckbox(label: 'Email', checked: false, onChanged: change),
            OhmyuiCheckbox(label: 'SMS', checked: false, onChanged: change),
          ],
        ),
      );
      expect(find.semantics.byLabel('Notifications'), findsOne);
      expect(find.semantics.byLabel('How we write to you'), findsOne);
      expect(
        find.semantics.byLabel('Choose one'),
        isSemantics(label: 'Choose one', isLiveRegion: true),
      );
      final Offset first = tester.getTopLeft(find.text('Email'));
      final Offset second = tester.getTopLeft(find.text('SMS'));
      expect(first.dy == second.dy, orientation == Axis.horizontal);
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
            for (final OhmyuiCheckboxSize size in OhmyuiCheckboxSize.values)
              OhmyuiCheckbox(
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
      await pumpInApp(
        tester,
        OhmyuiCheckboxGroup(
          label: 'Notifications',
          description: 'How we write to you',
          error: true,
          errorMessage: 'Choose one',
          children: <Widget>[
            OhmyuiCheckbox(label: 'Email', checked: false, onChanged: change),
          ],
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
