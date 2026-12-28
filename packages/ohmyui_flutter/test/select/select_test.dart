// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file select_test.dart
// @description Unit tests of OhmyuiSelect: one choice and more choices, the
// keyboard, the typed letters, the search, the clear button, the loading and
// the disabled state, what screen readers read, the touch area on Android and
// iOS and the contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiSelectOption<String>> _languages =
    <OhmyuiSelectOption<String>>[
      OhmyuiSelectOption<String>(
        value: 'dart',
        label: 'Dart',
        description: 'Mobile and web',
        group: 'Client',
      ),
      OhmyuiSelectOption<String>(value: 'java', label: 'Java', group: 'Server'),
      OhmyuiSelectOption<String>(
        value: 'cobol',
        label: 'COBOL',
        group: 'Server',
        disabled: true,
      ),
      OhmyuiSelectOption<String>(
        value: 'js',
        label: 'JavaScript',
        group: 'Server',
      ),
    ];

const String _placeholder = 'Select an option';

void main() {
  late List<String?> changes;
  setUp(() => changes = <String?>[]);

  Widget select({
    String? value,
    bool searchable = false,
    bool clearable = false,
    bool disabled = false,
    bool loading = false,
    String errorMessage = '',
  }) => OhmyuiSelect<String>(
    label: 'Language',
    hint: 'The main one',
    options: _languages,
    value: value,
    searchable: searchable,
    clearable: clearable,
    disabled: disabled,
    loading: loading,
    required: true,
    errorMessage: errorMessage,
    onChanged: changes.add,
  );

  /// Shows [select] and gives it the focus with the keyboard.
  Future<void> pumpFocused(WidgetTester tester, Widget select) async {
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          select,
        ],
      ),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
  }

  Future<void> press(
    WidgetTester tester,
    LogicalKeyboardKey key, {
    String? character,
  }) async {
    await tester.sendKeyEvent(key, character: character);
    await tester.pumpAndSettle();
  }

  testWidgets('should pass the value of the chosen option', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, select());
    await tester.tap(find.text(_placeholder));
    await tester.pumpAndSettle();
    await tester.tap(find.text('COBOL'));
    await tester.pumpAndSettle();
    expect(changes, isEmpty);
    await tester.tap(find.text('Java'));
    await tester.pumpAndSettle();
    expect(changes, <String>['java']);
    expect(find.text('JavaScript'), findsNothing);
  });

  testWidgets('should close without a change', (WidgetTester tester) async {
    await pumpInApp(tester, select(value: 'dart'));
    await tester.tap(find.text('Dart'));
    await tester.pumpAndSettle();
    expect(find.text('JavaScript'), findsOne);
    await tester.tap(find.text('Dart').last);
    await tester.pumpAndSettle();
    expect(find.text('JavaScript'), findsNothing);

    await tester.tap(find.text('Dart'));
    await tester.pumpAndSettle();
    await tester.tapAt(Offset.zero);
    await tester.pumpAndSettle();
    expect(find.text('JavaScript'), findsNothing);
    expect(changes, isEmpty);
  });

  testWidgets('should choose with the arrows, past the disabled options', (
    WidgetTester tester,
  ) async {
    await pumpFocused(tester, select());
    await press(tester, LogicalKeyboardKey.arrowDown);
    expect(find.text('JavaScript'), findsOne);
    await press(tester, LogicalKeyboardKey.arrowDown);
    await press(tester, LogicalKeyboardKey.arrowDown);
    await press(tester, LogicalKeyboardKey.enter);
    await press(tester, LogicalKeyboardKey.end);
    await press(tester, LogicalKeyboardKey.home);
    await press(tester, LogicalKeyboardKey.space);
    await press(tester, LogicalKeyboardKey.arrowDown);
    await press(tester, LogicalKeyboardKey.escape);
    expect(find.text('JavaScript'), findsNothing);
    expect(changes, <String>['js', 'dart']);
  });

  testWidgets('should go to the option with the typed letters', (
    WidgetTester tester,
  ) async {
    await pumpFocused(tester, select());
    await press(tester, LogicalKeyboardKey.keyJ, character: 'j');
    expect(find.text('JavaScript'), findsOne);
    await press(tester, LogicalKeyboardKey.keyJ, character: 'j');
    await press(tester, LogicalKeyboardKey.enter);
    expect(changes, <String>['js']);
  });

  testWidgets('should search the options', (WidgetTester tester) async {
    await pumpInApp(tester, select(searchable: true));
    await tester.tap(find.text(_placeholder));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(EditableText), 'zzz');
    await tester.pumpAndSettle();
    expect(find.text('No options found'), findsOne);
    await tester.enterText(find.byType(EditableText), 'SCRIPT');
    await tester.pumpAndSettle();
    expect(find.text('JavaScript'), findsOne);
    expect(find.text('Dart'), findsNothing);
    expect(
      find.semantics.byLabel('Language, Options found: 1'),
      isSemantics(label: 'Language, Options found: 1', isLiveRegion: true),
    );
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    expect(changes, <String>['js']);
    expect(find.byType(EditableText), findsNothing);
  });

  testWidgets('should start the search with the letters typed on the field', (
    WidgetTester tester,
  ) async {
    await pumpFocused(tester, select(searchable: true));
    await press(tester, LogicalKeyboardKey.keyD, character: 'd');
    expect(
      tester.widget<EditableText>(find.byType(EditableText)).controller.value,
      const TextEditingValue(
        text: 'd',
        selection: TextSelection.collapsed(offset: 1),
      ),
    );
    expect(find.text('Dart'), findsOne);
    expect(find.text('Java'), findsNothing);
  });

  testWidgets('should keep the list open with more choices', (
    WidgetTester tester,
  ) async {
    List<String> values = <String>['js'];
    await pumpInApp(
      tester,
      StatefulBuilder(
        builder: (BuildContext context, StateSetter setState) =>
            OhmyuiSelect<String>.multiple(
              label: 'Languages',
              options: _languages,
              values: values,
              onChanged: (List<String> value) => setState(() => values = value),
            ),
      ),
    );
    await tester.tap(find.text('JavaScript'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Dart'));
    await tester.pumpAndSettle();
    expect(values, <String>['js', 'dart']);
    expect(find.text('2 selected'), findsOne);
    expect(find.byIcon(OhmyuiIcons.check), findsExactly(2));
    await tester.tap(find.text('JavaScript'));
    await tester.pumpAndSettle();
    expect(values, <String>['dart']);
  });

  testWidgets('should clear the choice', (WidgetTester tester) async {
    await pumpInApp(tester, select(clearable: true));
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
    await pumpInApp(tester, select(clearable: true, value: 'java'));
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pumpAndSettle();
    expect(changes, <String?>[null]);
    expect(find.text('JavaScript'), findsNothing);
  });

  testWidgets('should not open while it loads or when it is disabled', (
    WidgetTester tester,
  ) async {
    for (final Widget closed in <Widget>[
      select(value: 'java', loading: true),
      select(value: 'java', disabled: true),
      const OhmyuiSelect<String>(
        options: _languages,
        value: 'java',
        onChanged: null,
      ),
    ]) {
      await pumpInApp(tester, closed);
      await tester.tap(find.text('Java'), warnIfMissed: false);
      await tester.pump(const Duration(seconds: 1));
      expect(find.text('JavaScript'), findsNothing);
    }
  });

  testWidgets('should be read with its choice, its help and its options', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, select());
    expect(
      find.semantics.byLabel('Language'),
      isSemantics(
        label: 'Language',
        hint: '$_placeholder\nThe main one',
        isButton: true,
        hasExpandedState: true,
        isExpanded: false,
        hasTapAction: true,
      ),
    );
    await pumpInApp(tester, select(value: 'dart'));
    expect(
      find.semantics.byLabel('Language'),
      isSemantics(label: 'Language', value: 'Dart', hint: 'The main one'),
    );
    await tester.tap(find.text('Dart'));
    await tester.pumpAndSettle();
    expect(find.semantics.byLabel('Server'), findsOne);
    expect(
      find.semantics.byLabel('Dart'),
      isSemantics(
        label: 'Dart',
        hint: 'Mobile and web',
        hasSelectedState: true,
        isSelected: true,
      ),
    );
    expect(
      find.semantics.byLabel('COBOL'),
      isSemantics(label: 'COBOL', isEnabled: false, hasTapAction: false),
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
        select(value: 'java', clearable: true, searchable: true),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await tester.tap(find.text('Java'));
      await tester.pumpAndSettle();
      await tester.enterText(find.byType(EditableText), 'dart');
      await tester.pump(const Duration(seconds: 1));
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
        select(value: 'java', errorMessage: 'Not available'),
        brightness: brightness,
      );
      await tester.tap(find.text('Java'));
      await tester.pumpAndSettle();
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
