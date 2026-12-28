// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file input_test.dart
// @description Unit tests of OhmyuiInput: the text and its value, the focus, the
// password, the clear button, the messages, the states, a form, the size, the
// touch area on Android and iOS and the contrast in both themes.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  final Finder text = find.byType(EditableText);

  late List<String> changes;
  late FocusNode focusNode;
  setUp(() {
    changes = <String>[];
    focusNode = FocusNode();
  });
  tearDown(() => focusNode.dispose());

  EditableText editable(WidgetTester tester) => tester.widget(text);

  testWidgets('should pass the text to onChanged and to onSubmitted', (
    WidgetTester tester,
  ) async {
    String? submitted;
    await pumpInApp(
      tester,
      OhmyuiInput(
        label: 'Name',
        onChanged: changes.add,
        onSubmitted: (String value) => submitted = value,
      ),
    );
    await tester.enterText(text, 'Ada');
    expect(changes, <String>['Ada']);
    await tester.testTextInput.receiveAction(TextInputAction.done);
    expect(submitted, 'Ada');
    await tester.pump();
    expect(
      find.semantics.byLabel('Name'),
      isSemantics(label: 'Name', value: 'Ada', isTextField: true),
    );
  });

  testWidgets('should show a new value, and keep what the user writes', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiInput(value: 'Ada'));
    expect(find.text('Ada'), findsOne);
    await tester.enterText(text, 'Grace');
    await pumpInApp(tester, const OhmyuiInput(value: 'Ada'));
    expect(find.text('Grace'), findsOne);
    await pumpInApp(tester, const OhmyuiInput(value: 'Edith'));
    expect(find.text('Edith'), findsOne);
  });

  testWidgets('should hide the placeholder when there is a text', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiInput(placeholder: 'Your name'));
    expect(find.text('Your name'), findsOne);
    expect(
      find.semantics.byLabel('Your name'),
      isSemantics(label: 'Your name', isTextField: true),
    );
    await tester.enterText(text, 'Ada');
    await tester.pump();
    expect(find.text('Your name'), findsNothing);
  });

  testWidgets('should take the focus when the label is pressed', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiInput(label: 'Name', focusNode: focusNode));
    await tester.tap(find.text('Name'));
    await tester.pump();
    expect(focusNode.hasFocus, isTrue);
  });

  testWidgets('should show the password when the user asks', (
    WidgetTester tester,
  ) async {
    const Widget password = OhmyuiInput(
      label: 'Password',
      type: OhmyuiInputType.password,
    );
    await pumpInApp(tester, password);
    expect(editable(tester).obscureText, isTrue);
    expect(find.semantics.byLabel('Show password'), findsOne);
    await tester.tap(find.byIcon(OhmyuiIcons.eye));
    await tester.pump();
    expect(editable(tester).obscureText, isFalse);
    expect(find.semantics.byLabel('Hide password'), findsOne);
    await pumpInApp(tester, password, locale: const Locale('it'));
    expect(find.semantics.byLabel('Nascondi password'), findsOne);
  });

  testWidgets('should clear the text and keep the focus', (
    WidgetTester tester,
  ) async {
    int cleared = 0;
    await pumpInApp(
      tester,
      OhmyuiInput(
        label: 'Name',
        value: 'Ada',
        clearable: true,
        focusNode: focusNode,
        onChanged: changes.add,
        onCleared: () => cleared++,
      ),
    );
    expect(find.semantics.byLabel('Clear field'), findsOne);
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pump();
    expect(find.text('Ada'), findsNothing);
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
    expect(focusNode.hasFocus, isTrue);
    expect(changes, <String>['']);
    expect(cleared, 1);
  });

  testWidgets('should show the message of its state', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiInput(label: 'Email', hint: 'Yours'));
    expect(
      find.semantics.byLabel('Email'),
      isSemantics(label: 'Email', hint: 'Yours'),
    );
    await pumpInApp(
      tester,
      const OhmyuiInput(label: 'Email', hint: 'Yours', successMessage: 'Free'),
    );
    expect(find.text('Yours'), findsNothing);
    expect(find.text('Free'), findsOne);
    expect(find.byIcon(OhmyuiIcons.circleCheck), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiInput(
        label: 'Email',
        successMessage: 'Free',
        errorMessage: 'Not valid',
      ),
    );
    expect(find.text('Free'), findsNothing);
    expect(find.byIcon(OhmyuiIcons.circleExclamationPoint), findsOne);
    expect(
      find.semantics.byLabel('Email'),
      isSemantics(
        label: 'Email',
        hint: 'Not valid',
        validationResult: SemanticsValidationResult.invalid,
      ),
    );
    expect(
      find.semantics.byLabel('Not valid'),
      isSemantics(label: 'Not valid', isLiveRegion: true),
    );
  });

  testWidgets('should not take the focus when it or its group is disabled', (
    WidgetTester tester,
  ) async {
    for (final Widget inert in <Widget>[
      OhmyuiInput(label: 'Name', disabled: true, focusNode: focusNode),
      OhmyuiCheckboxGroup(
        disabled: true,
        children: <Widget>[OhmyuiInput(label: 'Name', focusNode: focusNode)],
      ),
    ]) {
      await pumpInApp(tester, inert);
      focusNode.requestFocus();
      await tester.pump();
      expect(focusNode.hasFocus, isFalse);
      expect(
        find.semantics.byLabel('Name'),
        isSemantics(
          label: 'Name',
          isTextField: true,
          hasEnabledState: true,
          isEnabled: false,
          hasTapAction: false,
        ),
      );
    }
  });

  testWidgets('should not change when it is read-only', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiInput(
        label: 'Name',
        value: 'Ada',
        readOnly: true,
        clearable: true,
      ),
    );
    expect(editable(tester).readOnly, isTrue);
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
    expect(
      find.semantics.byLabel('Name'),
      isSemantics(label: 'Name', isTextField: true, isReadOnly: true),
    );
  });

  testWidgets('should accept only numbers, up to the highest length', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiInput(type: OhmyuiInputType.number));
    await tester.enterText(text, '-12a,5');
    expect(find.text('-12,5'), findsOne);
    await pumpInApp(tester, const OhmyuiInput(maxLength: 3));
    await tester.enterText(text, 'abcdef');
    expect(find.text('abc'), findsOne);
  });

  testWidgets('should follow a form of Flutter', (WidgetTester tester) async {
    final GlobalKey<FormState> form = GlobalKey<FormState>();
    await pumpInApp(
      tester,
      Form(
        key: form,
        child: FormField<String>(
          initialValue: 'Ada',
          validator: (String? value) => value == '' ? 'Write a name' : null,
          builder: (FormFieldState<String> field) => OhmyuiInput(
            label: 'Name',
            value: field.value,
            errorMessage: field.errorText ?? '',
            onChanged: field.didChange,
          ),
        ),
      ),
    );
    await tester.enterText(text, '');
    expect(form.currentState!.validate(), isFalse);
    await tester.pump();
    expect(find.text('Write a name'), findsOne);
    form.currentState!.reset();
    await tester.pump();
    expect(find.text('Ada'), findsOne);
    expect(find.text('Write a name'), findsNothing);
  });

  testWidgets('should have the height of its size with a mouse', (
    WidgetTester tester,
  ) async {
    const Map<OhmyuiInputSize, double> heights = <OhmyuiInputSize, double>{
      OhmyuiInputSize.sm: OhmyuiTokens.controlHeightSm,
      OhmyuiInputSize.md: OhmyuiTokens.controlHeightMd,
      OhmyuiInputSize.lg: OhmyuiTokens.controlHeightLg,
    };
    for (final OhmyuiInputSize size in OhmyuiInputSize.values) {
      await pumpInApp(
        tester,
        Center(
          child: OhmyuiInput(size: size, prefix: 'https://', suffix: '.it'),
        ),
      );
      expect(
        tester.getSize(find.byType(OhmyuiInput)).height,
        moreOrLessEquals(heights[size]!, epsilon: 1),
      );
    }
  }, variant: TargetPlatformVariant.desktop());

  testWidgets('should have the lines of a textarea', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Center(child: OhmyuiInput(type: OhmyuiInputType.textarea, rows: 6)),
    );
    expect(editable(tester).maxLines, 6);
    expect(
      tester.getSize(find.byType(OhmyuiInput)).height,
      greaterThan(6 * OhmyuiTokens.fontSizeMd),
    );
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiInputSize size in OhmyuiInputSize.values) {
        await pumpInApp(
          tester,
          OhmyuiInput(
            label: 'Password',
            type: OhmyuiInputType.password,
            size: size,
          ),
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
      for (final OhmyuiInput input in <OhmyuiInput>[
        const OhmyuiInput(label: 'Site', prefix: 'https://', hint: 'Yours'),
        const OhmyuiInput(placeholder: 'Your name'),
        const OhmyuiInput(label: 'Site', errorMessage: 'Not valid'),
        const OhmyuiInput(label: 'Site', successMessage: 'Free'),
      ]) {
        await pumpInApp(tester, input, brightness: brightness);
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
