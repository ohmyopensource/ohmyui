// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file radio_group_test.dart
// @description Unit tests of OhmyuiRadioGroup: the choice, what screen readers
// read, the keyboard, the disabled options, the message, the cards, the touch
// area on Android and iOS and the contrast in both themes.

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiRadioOption<int>> _plans = <OhmyuiRadioOption<int>>[
  OhmyuiRadioOption<int>(value: 0, label: 'Free', description: 'One project'),
  OhmyuiRadioOption<int>(value: 5, label: 'Basic'),
  OhmyuiRadioOption<int>(value: 9, label: 'Old', disabled: true),
  OhmyuiRadioOption<int>(value: 20, label: 'Team'),
];

/// Group that keeps the chosen value, as an application does.
class _App extends StatefulWidget {
  const _App();

  @override
  State<_App> createState() => _AppState();
}

class _AppState extends State<_App> {
  int? value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiRadioGroup<int>(
      label: 'Plan',
      options: _plans,
      value: value,
      onChanged: (int newValue) => setState(() => value = newValue),
    );
  }
}

void main() {
  late List<int> changes;
  setUp(() => changes = <int>[]);

  Widget group({
    int? value = 0,
    bool disabled = false,
    String errorMessage = '',
    Axis orientation = Axis.vertical,
    OhmyuiRadioAppearance appearance = OhmyuiRadioAppearance.standard,
    OhmyuiRadioSize size = OhmyuiRadioSize.md,
  }) => OhmyuiRadioGroup<int>(
    label: 'Plan',
    hint: 'You can change it later',
    options: _plans,
    value: value,
    disabled: disabled,
    required: true,
    errorMessage: errorMessage,
    orientation: orientation,
    appearance: appearance,
    size: size,
    onChanged: changes.add,
  );

  testWidgets('should pass the value of another option to onChanged', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, group());
    await tester.tap(find.text('Free'));
    await tester.tap(find.text('Old'));
    await tester.tap(find.text('Team'));
    expect(changes, <int>[20]);
  });

  testWidgets('should be a group of radio buttons for screen readers', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, group());
    expect(
      find.semantics.byLabel('Plan').evaluate().single.role,
      SemanticsRole.radioGroup,
    );
    expect(
      find.semantics.byLabel('Free'),
      isSemantics(
        label: 'Free',
        hint: 'One project',
        hasCheckedState: true,
        isChecked: true,
        isInMutuallyExclusiveGroup: true,
        hasTapAction: true,
      ),
    );
    expect(
      find.semantics.byLabel('Basic'),
      isSemantics(label: 'Basic', isChecked: false, hasTapAction: true),
    );
    expect(
      find.semantics.byLabel('Old'),
      isSemantics(label: 'Old', isEnabled: false, hasTapAction: false),
    );
  });

  testWidgets('should choose with the arrows, past the disabled options', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Column(
        children: <Widget>[
          Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          _App(),
        ],
      ),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    final List<int?> visited = <int?>[];
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.space,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.arrowUp,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
      visited.add(tester.state<_AppState>(find.byType(_App)).value);
    }
    expect(visited, <int>[0, 5, 20, 0, 20]);
  });

  testWidgets('should not respond when it is disabled', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, group(disabled: true));
    await tester.tap(find.text('Team'));
    expect(changes, isEmpty);
    expect(
      find.semantics.byLabel('Team'),
      isSemantics(label: 'Team', isEnabled: false, hasTapAction: false),
    );
  });

  testWidgets('should show the error in place of the help', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, group());
    expect(find.text('You can change it later'), findsOne);
    await pumpInApp(tester, group(errorMessage: 'Choose a plan'));
    expect(find.text('You can change it later'), findsNothing);
    expect(
      find.semantics.byLabel('Choose a plan'),
      isSemantics(label: 'Choose a plan', isLiveRegion: true),
    );
  });

  testWidgets('should put the options in the direction that is set', (
    WidgetTester tester,
  ) async {
    for (final Axis orientation in Axis.values) {
      await pumpInApp(tester, group(orientation: orientation));
      final Offset first = tester.getTopLeft(find.text('Free'));
      final Offset second = tester.getTopLeft(find.text('Basic'));
      expect(first.dx == second.dx, orientation == Axis.vertical);
    }
  });

  testWidgets('should fill the width with the cards', (
    WidgetTester tester,
  ) async {
    for (final Axis orientation in Axis.values) {
      await pumpInApp(
        tester,
        group(orientation: orientation, appearance: OhmyuiRadioAppearance.card),
      );
      for (final OhmyuiRadioOption<int> plan in _plans) {
        final Finder card = find.byKey(ValueKey<int>(plan.value));
        expect(tester.getSize(card).width, containerWidth);
      }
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
      for (final OhmyuiRadioAppearance appearance
          in OhmyuiRadioAppearance.values) {
        await pumpInApp(
          tester,
          group(size: OhmyuiRadioSize.xs, appearance: appearance),
        );
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiRadioAppearance appearance
          in OhmyuiRadioAppearance.values) {
        await pumpInApp(
          tester,
          group(appearance: appearance, errorMessage: 'Choose a plan'),
          brightness: brightness,
        );
        await tester.pumpAndSettle();
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
