// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file filter_test.dart
// @description Unit tests of OhmyuiFilter: the search with the button and live,
// the selects, the chips, the reset, what screen readers read, the width on a
// phone, the touch area on Android and iOS and the contrast in both themes.

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiFilterSelect> _selects = <OhmyuiFilterSelect>[
  OhmyuiFilterSelect(
    key: 'status',
    label: 'Status',
    options: <OhmyuiFilterOption>[
      OhmyuiFilterOption(value: 1, label: 'Open'),
      OhmyuiFilterOption(value: 2, label: 'Closed'),
      OhmyuiFilterOption(value: 3, label: 'Lost', disabled: true),
    ],
  ),
];

const List<OhmyuiFilterOption> _libraries = <OhmyuiFilterOption>[
  OhmyuiFilterOption(value: 'ng', label: 'Angular'),
  OhmyuiFilterOption(value: 'react', label: 'React'),
  OhmyuiFilterOption(value: 'vue', label: 'Vue', disabled: true),
];

void main() {
  late List<OhmyuiFilterState> states;
  setUp(() => states = <OhmyuiFilterState>[]);

  Widget filter({
    bool live = true,
    bool multiple = false,
    OhmyuiFilterSize size = OhmyuiFilterSize.md,
    OhmyuiFilterState initialState = const OhmyuiFilterState(),
    ValueChanged<OhmyuiFilterState>? onReset,
  }) => OhmyuiFilter(
    selects: _selects,
    chips: <OhmyuiFilterChips>[
      OhmyuiFilterChips(
        key: 'library',
        label: 'Library',
        options: _libraries,
        multiple: multiple,
      ),
    ],
    live: live,
    size: size,
    initialState: initialState,
    onChanged: states.add,
    onReset: onReset,
  );

  testWidgets('should pass the state when the user searches', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, filter(live: false));
    await tester.enterText(find.byType(EditableText), '  ada ');
    expect(states, isEmpty);
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pump();
    expect(states.single.search, 'ada');
    expect(states.single.selects, <String, Object?>{'status': null});
    await tester.tap(find.text('Angular'));
    await tester.pump();
    expect(states, hasLength(1));
    await tester.tap(find.text('Search'));
    await tester.pump();
    expect(states, hasLength(2));
    expect(states.last.chips, <String, List<Object>>{
      'library': <Object>['ng'],
    });
  });

  testWidgets('should wait for a pause before a live search', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, filter());
    expect(find.text('Search'), findsNothing);
    await tester.enterText(find.byType(EditableText), 'a');
    await tester.pump(const Duration(milliseconds: 200));
    await tester.enterText(find.byType(EditableText), 'ad');
    await tester.pump(const Duration(milliseconds: 200));
    expect(states, isEmpty);
    await tester.pump(const Duration(milliseconds: 200));
    expect(states.single.search, 'ad');
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pump();
    expect(states.last.search, '');
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
  });

  testWidgets('should choose an option of a select, or all of them', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, filter());
    expect(
      find.semantics.byLabel('Status'),
      isSemantics(label: 'Status', value: 'All', isButton: true),
    );
    await tester.tap(find.text('All'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Lost'));
    await tester.pumpAndSettle();
    expect(states, isEmpty);
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    expect(states.last.selects, <String, Object?>{'status': 1});
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('All'));
    await tester.pumpAndSettle();
    expect(states.last.selects, <String, Object?>{'status': null});
  });

  testWidgets('should turn the chips on and off', (WidgetTester tester) async {
    for (final bool multiple in <bool>[false, true]) {
      states.clear();
      await pumpInApp(
        tester,
        KeyedSubtree(
          key: ValueKey<bool>(multiple),
          child: filter(multiple: multiple),
        ),
      );
      for (final String label in <String>['Angular', 'Vue', 'React', 'React']) {
        await tester.tap(find.text(label));
        await tester.pump();
      }
      expect(
        <List<Object>?>[
          for (final OhmyuiFilterState state in states) state.chips['library'],
        ],
        <List<Object>>[
          <Object>['ng'],
          if (multiple) <Object>['ng', 'react'] else <Object>['react'],
          if (multiple) <Object>['ng'] else <Object>[],
        ],
      );
    }
  });

  testWidgets('should clear every filter', (WidgetTester tester) async {
    final List<OhmyuiFilterState> resets = <OhmyuiFilterState>[];
    await pumpInApp(
      tester,
      filter(
        initialState: const OhmyuiFilterState(
          search: 'ada',
          selects: <String, Object?>{'status': 2},
          chips: <String, List<Object>>{
            'library': <Object>['ng'],
          },
        ),
        onReset: resets.add,
      ),
    );
    expect(find.text('Closed'), findsOne);
    expect(
      find.semantics.byLabel('Active filters: 2'),
      isSemantics(label: 'Active filters: 2', isLiveRegion: true),
    );
    await tester.tap(find.text('Reset'));
    await tester.pump();
    expect(resets, hasLength(1));
    expect(states.single.search, '');
    expect(states.single.selects, <String, Object?>{'status': null});
    expect(states.single.chips, <String, List<Object>>{'library': <Object>[]});
    expect(find.text('Reset'), findsNothing);
    expect(find.semantics.byLabel('Active filters: 2'), findsNothing);
  });

  testWidgets('should move the focus from the reset button to the search', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          filter(
            initialState: const OhmyuiFilterState(
              chips: <String, List<Object>>{
                'library': <Object>['ng'],
              },
            ),
          ),
        ],
      ),
    );
    // The search field, then the button.
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pump();
    expect(find.text('Reset'), findsNothing);
    final EditableText search = tester.widget(find.byType(EditableText));
    expect(search.focusNode.hasFocus, isTrue);
  });

  testWidgets('should be a form with named fields for screen readers', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      filter(
        initialState: const OhmyuiFilterState(
          chips: <String, List<Object>>{
            'library': <Object>['ng'],
          },
        ),
      ),
    );
    expect(
      find.semantics.byLabel('Filters').evaluate().single.role,
      SemanticsRole.form,
    );
    expect(find.semantics.byLabel('Library'), findsOne);
    expect(
      find.semantics.byLabel('Angular'),
      isSemantics(label: 'Angular', isButton: true, isSelected: true),
    );
    expect(
      find.semantics.byLabel('React'),
      isSemantics(label: 'React', isButton: true, isSelected: false),
    );
  });

  testWidgets('should have a search button as wide as a phone', (
    WidgetTester tester,
  ) async {
    tester.view
      ..physicalSize = const Size(400, 800)
      ..devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await pumpInApp(tester, filter(live: false));
    expect(tester.getSize(find.byType(OhmyuiButton)).width, containerWidth);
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
        filter(
          live: false,
          size: OhmyuiFilterSize.sm,
          initialState: const OhmyuiFilterState(search: 'ada'),
        ),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(tester, filter(), brightness: brightness);
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      await tester.tap(find.text('All'));
      await tester.pumpAndSettle();
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
