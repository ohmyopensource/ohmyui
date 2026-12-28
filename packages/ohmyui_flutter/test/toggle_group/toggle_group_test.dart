// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toggle_group_test.dart
// @description Unit tests of OhmyuiToggleGroup: one and more choices, the
// keyboard, the width, what screen readers read, the touch area on Android and
// iOS and the contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiToggleOption<String>> _views = <OhmyuiToggleOption<String>>[
  OhmyuiToggleOption<String>(
    value: 'list',
    label: 'List',
    icon: Icon(OhmyuiIcons.list),
  ),
  OhmyuiToggleOption<String>(value: 'grid', label: 'Grid'),
  OhmyuiToggleOption<String>(value: 'map', label: 'Map', disabled: true),
  OhmyuiToggleOption<String>(value: 'table', label: 'Table'),
];

void main() {
  /// Group that keeps its choice, as an application does.
  Widget group(
    List<String> changes, {
    String? value,
    bool iconOnly = false,
    bool fullWidth = false,
    OhmyuiToggleGroupVariant variant = OhmyuiToggleGroupVariant.primary,
    OhmyuiToggleGroupAppearance appearance = OhmyuiToggleGroupAppearance.filled,
  }) => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) =>
        OhmyuiToggleGroup<String>(
          semanticLabel: 'View',
          options: _views,
          value: value,
          iconOnly: iconOnly,
          fullWidth: fullWidth,
          variant: variant,
          appearance: appearance,
          size: OhmyuiToggleGroupSize.xs,
          onChanged: (String next) {
            changes.add(next);
            setState(() => value = next);
          },
        ),
  );

  testWidgets('should choose one option', (WidgetTester tester) async {
    final List<String> changes = <String>[];
    await pumpInApp(tester, group(changes, value: 'list'));
    for (final String label in <String>['Grid', 'Map', 'Grid', 'List']) {
      await tester.tap(find.text(label));
      await tester.pumpAndSettle();
    }
    expect(changes, <String>['grid', 'list']);
  });

  testWidgets('should turn options on and off, in their order', (
    WidgetTester tester,
  ) async {
    List<String> values = <String>['table'];
    await pumpInApp(
      tester,
      StatefulBuilder(
        builder: (BuildContext context, StateSetter setState) =>
            OhmyuiToggleGroup<String>.multiple(
              label: 'Views',
              size: OhmyuiToggleGroupSize.xs,
              options: _views,
              values: values,
              onChanged: (List<String> next) => setState(() => values = next),
            ),
      ),
    );
    await tester.tap(find.text('List'));
    await tester.pumpAndSettle();
    expect(values, <String>['list', 'table']);
    expect(
      find.semantics.byLabel('List'),
      isSemantics(
        label: 'List',
        hasCheckedState: true,
        isChecked: true,
        isInMutuallyExclusiveGroup: false,
      ),
    );
    await tester.tap(find.text('Table'));
    await tester.pumpAndSettle();
    expect(values, <String>['list']);
  });

  testWidgets('should move and choose with the arrows', (
    WidgetTester tester,
  ) async {
    final List<String> changes = <String>[];
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          group(changes, value: 'list'),
        ],
      ),
    );
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowRight,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
    // Past the disabled option, and again from the first one.
    expect(changes, <String>['grid', 'table', 'list']);
  });

  testWidgets('should be read as a group of options', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, group(<String>[], value: 'list', iconOnly: true));
    expect(find.text('List'), findsNothing);
    expect(
      find.semantics.byLabel('List'),
      isSemantics(
        label: 'List',
        hasCheckedState: true,
        isChecked: true,
        isInMutuallyExclusiveGroup: true,
      ),
    );
    expect(
      find.semantics.byLabel('Map'),
      isSemantics(label: 'Map', isEnabled: false, hasTapAction: false),
    );
  });

  testWidgets('should fill its container only when asked to', (
    WidgetTester tester,
  ) async {
    double endOfLast() => tester.getRect(find.text('Table')).right;
    await pumpInApp(tester, group(<String>[]));
    final double natural = endOfLast();
    await pumpInApp(tester, group(<String>[], fullWidth: true));
    expect(endOfLast(), greaterThan(natural));
    expect(tester.takeException(), isNull);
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
      for (final OhmyuiToggleGroupAppearance appearance
          in OhmyuiToggleGroupAppearance.values) {
        await pumpInApp(
          tester,
          group(<String>[], iconOnly: true, appearance: appearance),
        );
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        OhmyuiToggleGroup<String>(
          semanticLabel: 'Period',
          variant: OhmyuiToggleGroupVariant.neutral,
          options: const <OhmyuiToggleOption<String>>[
            OhmyuiToggleOption<String>(value: 'week', label: 'Week'),
            OhmyuiToggleOption<String>(value: 'month', label: 'Month'),
          ],
          value: 'week',
          onChanged: (String value) {},
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
