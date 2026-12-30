// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tag_input_test.dart
// @description Unit tests of OhmyuiTagInput: how tags are added and removed,
// the keyboard, the suggestions, the limit, what screen readers read and the
// touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  final Finder field = find.byType(EditableText);

  late List<String> tags;
  late FocusNode focusNode;
  setUp(() {
    tags = <String>[];
    focusNode = FocusNode();
  });
  tearDown(() => focusNode.dispose());

  /// Shows a field that keeps its tags, as an application does.
  Future<void> pumpField(
    WidgetTester tester, {
    List<String>? suggestions,
    bool allowCustom = true,
    int? maxTags,
    bool clearable = false,
  }) => pumpInApp(
    tester,
    StatefulBuilder(
      builder: (BuildContext context, StateSetter setState) => OhmyuiTagInput(
        semanticLabel: 'Topics',
        placeholder: 'Add a topic',
        tags: tags,
        suggestions: suggestions,
        allowCustom: allowCustom,
        maxTags: maxTags,
        clearable: clearable,
        focusNode: focusNode,
        onChanged: (List<String> value) => setState(() => tags = value),
      ),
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

  testWidgets('should add the text with Enter and with a separator', (
    WidgetTester tester,
  ) async {
    await pumpField(tester);
    expect(find.text('Add a topic'), findsOne);
    await type(tester, ' Dart ');
    await confirm(tester);
    expect(tags, <String>['Dart']);
    expect(textOf(tester), '');
    expect(focusNode.hasFocus, isTrue);
    expect(find.text('Add a topic'), findsNothing);
    await type(tester, 'Java,');
    expect(tags, <String>['Dart', 'Java']);
    expect(textOf(tester), '');
  });

  testWidgets('should add the parts of a pasted list', (
    WidgetTester tester,
  ) async {
    await pumpField(tester);
    await type(tester, 'Dart, Java, dart, Go');
    expect(tags, <String>['Dart', 'Java', 'Go']);
    expect(textOf(tester), '');
  });

  testWidgets('should keep a text that cannot be a tag, and tell why', (
    WidgetTester tester,
  ) async {
    tags = <String>['Dart'];
    await pumpField(tester);
    await type(tester, 'dart');
    await confirm(tester);
    expect(tags, <String>['Dart']);
    expect(textOf(tester), 'dart');
    expect(
      find.semantics.byLabel('Tag already added: dart'),
      isSemantics(label: 'Tag already added: dart', isLiveRegion: true),
    );
  });

  testWidgets('should add the text when the user leaves the field', (
    WidgetTester tester,
  ) async {
    await pumpField(tester);
    await type(tester, 'Dart');
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(tags, <String>['Dart']);
  });

  testWidgets('should remove a tag with its button, or all of them', (
    WidgetTester tester,
  ) async {
    tags = <String>['Dart', 'Java', 'Go'];
    await pumpField(tester);
    await tester.tap(find.byIcon(OhmyuiIcons.x).at(1));
    await tester.pumpAndSettle();
    expect(tags, <String>['Dart', 'Go']);
    // The keyboard of the phone stays closed.
    expect(focusNode.hasFocus, isFalse);

    await pumpField(tester, clearable: true);
    await tester.tap(find.byIcon(OhmyuiIcons.x).last);
    await tester.pumpAndSettle();
    expect(tags, isEmpty);
  });

  testWidgets('should move between the tags and remove them with the keys', (
    WidgetTester tester,
  ) async {
    tags = <String>['Dart', 'Java', 'Go', 'Rust'];
    await pumpField(tester);
    focusNode.requestFocus();
    await tester.pumpAndSettle();
    await press(tester, LogicalKeyboardKey.backspace);
    expect(tags, <String>['Dart', 'Java', 'Go']);
    await press(tester, LogicalKeyboardKey.arrowLeft);
    expect(focusNode.hasFocus, isFalse);
    await press(tester, LogicalKeyboardKey.arrowLeft);
    await press(tester, LogicalKeyboardKey.delete);
    expect(tags, <String>['Dart', 'Go']);
    await press(tester, LogicalKeyboardKey.backspace);
    expect(tags, <String>['Dart']);
    await press(tester, LogicalKeyboardKey.arrowRight);
    expect(focusNode.hasFocus, isTrue);
  });

  testWidgets('should suggest the tags that are not there yet', (
    WidgetTester tester,
  ) async {
    tags = <String>['Java'];
    await pumpField(
      tester,
      suggestions: <String>['Dart', 'Java', 'JavaScript'],
      allowCustom: false,
    );
    await tester.tapAt(tester.getCenter(field));
    await tester.pumpAndSettle();
    expect(find.text('Dart'), findsOne);
    expect(find.text('Java'), findsOne);
    await tester.tap(find.text('Dart'));
    await tester.pumpAndSettle();
    expect(tags, <String>['Java', 'Dart']);
    await type(tester, 'SCRIPT');
    await confirm(tester);
    expect(tags, <String>['Java', 'Dart', 'JavaScript']);
    await type(tester, 'zzz');
    expect(find.text('No options found'), findsOne);
    await confirm(tester);
    expect(tags, hasLength(3));
  });

  testWidgets('should count the tags up to the limit', (
    WidgetTester tester,
  ) async {
    tags = <String>['Dart'];
    await pumpField(tester, maxTags: 2);
    expect(find.text('1/2'), findsOne);
    await type(tester, 'Java, Go');
    expect(tags, <String>['Dart', 'Java']);
    expect(find.text('2/2'), findsOne);
    expect(find.semantics.byLabel('2 of 2 tags'), findsOne);
    expect(
      find.semantics.byLabel('Tag added: Java. You can add up to 2 tags'),
      findsOne,
    );
  });

  testWidgets('should be read as a field with its tags', (
    WidgetTester tester,
  ) async {
    tags = <String>['Dart'];
    await pumpField(tester);
    expect(
      find.semantics.byLabel('Topics'),
      isSemantics(label: 'Topics', isTextField: true),
    );
    expect(find.semantics.byLabel('Dart'), findsOne);
    expect(
      find.semantics.byLabel('Remove Dart'),
      isSemantics(label: 'Remove Dart', isButton: true, hasTapAction: true),
    );
  });

  testWidgets('should not change when it is disabled', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiTagInput(tags: <String>['Dart'], onChanged: null),
    );
    expect(find.text('Dart'), findsOne);
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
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
      tags = <String>['C', 'Dart', 'JavaScript', 'Kotlin', 'Python'];
      await pumpField(tester, clearable: true);
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
