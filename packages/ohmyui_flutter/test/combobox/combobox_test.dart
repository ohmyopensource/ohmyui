// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file combobox_test.dart
// @description Unit tests of OhmyuiCombobox: the filter, the choice, free text,
// the keyboard, the button of the list, the search on a server, a combobox in a
// popover, what screen readers read and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiComboboxOption<String>> _cities =
    <OhmyuiComboboxOption<String>>[
      OhmyuiComboboxOption<String>(
        value: 'an',
        label: 'Ancona',
        disabled: true,
      ),
      OhmyuiComboboxOption<String>(value: 'co', label: 'Cantù'),
      OhmyuiComboboxOption<String>(value: 'rm', label: 'Roma'),
      OhmyuiComboboxOption<String>(value: 'tm', label: 'Termoli'),
    ];

void main() {
  final Finder field = find.byType(EditableText);

  late List<String?> changes;
  late FocusNode focusNode;
  setUp(() {
    changes = <String?>[];
    focusNode = FocusNode();
  });
  tearDown(() => focusNode.dispose());

  /// Combobox that keeps its value, as an application does.
  Widget combobox({
    String? value,
    String Function(String text)? createValue,
    bool clearable = false,
    bool loading = false,
    String errorMessage = '',
    ValueChanged<String>? onSearchChanged,
  }) => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) =>
        OhmyuiCombobox<String>(
          semanticLabel: 'City',
          hint: 'Where you live',
          options: _cities,
          value: value,
          createValue: createValue,
          clearable: clearable,
          loading: loading,
          errorMessage: errorMessage,
          focusNode: focusNode,
          onChanged: (String? next) {
            changes.add(next);
            setState(() => value = next);
          },
          onSearchChanged: onSearchChanged,
        ),
  );

  String textOf(WidgetTester tester) =>
      tester.widget<EditableText>(field).controller.text;

  Future<void> type(WidgetTester tester, String text) async {
    await tester.enterText(field, text);
    await tester.pumpAndSettle();
  }

  Future<void> confirm(WidgetTester tester) async {
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.pumpAndSettle();
  }

  Future<void> press(WidgetTester tester, LogicalKeyboardKey key) async {
    await tester.sendKeyEvent(key);
    await tester.pumpAndSettle();
  }

  testWidgets('should filter the options and pass the chosen value', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, combobox());
    await tester.tap(find.byType(OhmyuiCombobox<String>));
    await tester.pumpAndSettle();
    expect(find.text('Roma'), findsOne);
    expect(find.text('Termoli'), findsOne);
    await type(tester, 'cant');
    expect(find.text('Roma'), findsNothing);
    await tester.tap(find.text('Cantù'));
    await tester.pumpAndSettle();
    expect(changes, <String>['co']);
    expect(textOf(tester), 'Cantù');
    expect(find.text('Cantù'), findsOne);
  });

  testWidgets('should choose the first option that it finds', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, combobox());
    await type(tester, 'an');
    expect(find.text('Ancona'), findsOne);
    await confirm(tester);
    expect(changes, <String>['co']);
    expect(find.text('Ancona'), findsNothing);
  });

  testWidgets('should take a label and leave out any other text', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, combobox());
    await type(tester, 'ROMA');
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(changes, <String>['rm']);
    expect(textOf(tester), 'Roma');

    await type(tester, 'zzz');
    expect(find.text('No options found'), findsOne);
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(find.text('No options found'), findsNothing);
    expect(changes, <String>['rm']);
    expect(textOf(tester), 'Roma');

    await type(tester, '');
    focusNode.unfocus();
    await tester.pumpAndSettle();
    expect(changes, <String?>['rm', null]);
  });

  testWidgets('should make a value of any text', (WidgetTester tester) async {
    await pumpInApp(tester, combobox(createValue: (String text) => text));
    await type(tester, 'Pisa');
    expect(find.text('No options found'), findsNothing);
    await confirm(tester);
    expect(changes, <String>['Pisa']);
    expect(textOf(tester), 'Pisa');
    await type(tester, 'roma');
    await confirm(tester);
    expect(changes, <String>['Pisa', 'rm']);
  });

  testWidgets('should choose, close and clear with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, combobox());
    focusNode.requestFocus();
    await tester.pumpAndSettle();
    await press(tester, LogicalKeyboardKey.arrowDown);
    expect(find.text('Roma'), findsOne);
    // Past the disabled option.
    await press(tester, LogicalKeyboardKey.arrowDown);
    expect(
      find.semantics.byLabel('City, Roma'),
      isSemantics(label: 'City, Roma', isLiveRegion: true),
    );
    await confirm(tester);
    expect(changes, <String>['rm']);

    focusNode.requestFocus();
    await tester.pumpAndSettle();
    await press(tester, LogicalKeyboardKey.arrowDown);
    expect(find.text('Cantù'), findsOne);
    await press(tester, LogicalKeyboardKey.escape);
    expect(find.text('Cantù'), findsNothing);
    expect(changes, <String>['rm']);
    await press(tester, LogicalKeyboardKey.escape);
    expect(changes, <String?>['rm', null]);
  });

  testWidgets('should open the list with its button, without the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, combobox(value: 'rm'));
    await tester.tap(find.byIcon(OhmyuiIcons.chevronDown));
    await tester.pumpAndSettle();
    expect(find.text('Termoli'), findsOne);
    expect(focusNode.hasFocus, isFalse);
    await tester.tap(find.byIcon(OhmyuiIcons.chevronDown));
    await tester.pumpAndSettle();
    expect(find.text('Termoli'), findsNothing);
  });

  testWidgets('should clear the value', (WidgetTester tester) async {
    await pumpInApp(tester, combobox(clearable: true));
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
    await pumpInApp(tester, combobox(value: 'rm', clearable: true));
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pumpAndSettle();
    expect(changes, <String?>[null]);
    expect(textOf(tester), '');
  });

  testWidgets('should search on a server after a pause', (
    WidgetTester tester,
  ) async {
    final List<String> searches = <String>[];
    await pumpInApp(
      tester,
      combobox(loading: true, onSearchChanged: searches.add),
    );
    for (final String text in <String>['r', 'ro']) {
      await tester.enterText(field, text);
      await tester.pump(const Duration(milliseconds: 200));
    }
    expect(searches, isEmpty);
    expect(find.text('Loading options…'), findsOne);
    await tester.pump(const Duration(milliseconds: 200));
    expect(searches, <String>['ro']);
  });

  testWidgets('should stay in the popover that has it', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiPopover(
        title: 'Filters',
        trigger: (BuildContext context, VoidCallback toggle) =>
            OhmyuiButton(label: 'Open', onPressed: toggle),
        child: combobox(),
      ),
    );
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    await tester.tap(find.byType(OhmyuiCombobox<String>));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Termoli'));
    await tester.pumpAndSettle();
    expect(changes, <String>['tm']);
    expect(find.text('Filters'), findsOne);
  });

  testWidgets('should be read with its value and its list', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, combobox(value: 'rm'));
    expect(
      find.semantics.byLabel('City'),
      isSemantics(
        label: 'City',
        value: 'Roma',
        hint: 'Where you live',
        isTextField: true,
        hasExpandedState: true,
        isExpanded: false,
      ),
    );
    await type(tester, 'o');
    expect(
      find.semantics.byLabel('City'),
      isSemantics(label: 'City', isExpanded: true),
    );
    expect(find.semantics.byLabel('City, Options found: 3'), findsOne);
    expect(
      find.semantics.byLabel('Roma'),
      isSemantics(label: 'Roma', hasSelectedState: true, isSelected: true),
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
      await pumpInApp(tester, combobox(value: 'rm', clearable: true));
      await type(tester, 'o');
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
      await pumpInApp(
        tester,
        combobox(value: 'rm', errorMessage: 'Not available'),
        brightness: brightness,
      );
      await type(tester, 'o');
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
