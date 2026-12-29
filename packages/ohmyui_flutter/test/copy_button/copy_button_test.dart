// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file copy_button_test.dart
// @description Unit tests of OhmyuiCopyButton: the copy, the result shown for a
// moment, the copy that fails, the texts, the disabled button, the sizes, the
// touch area and the contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../clipboard.dart';
import '../harness.dart';

void main() {
  Future<void> tapIcon(WidgetTester tester, IconData icon) async {
    await tester.tap(find.byIcon(icon));
    await tester.pump();
    await tester.pump();
  }

  testWidgets('should copy the text and show it for a moment', (
    WidgetTester tester,
  ) async {
    final List<String> clipboard = mockClipboard(tester);
    final List<String> copied = <String>[];
    await pumpInApp(
      tester,
      OhmyuiCopyButton(
        value: 'S-104729',
        showLabel: true,
        onCopied: copied.add,
      ),
    );
    expect(find.text('Copy'), findsOne);
    expect(
      find.semantics.byLabel('Copy'),
      isSemantics(value: '', isButton: true, isLiveRegion: false),
    );

    await tapIcon(tester, OhmyuiIcons.copy);
    expect(clipboard, <String>['S-104729']);
    expect(copied, <String>['S-104729']);
    expect(find.text('Copied'), findsOne);
    expect(find.byIcon(OhmyuiIcons.check), findsOne);
    expect(
      find.semantics.byLabel('Copy'),
      isSemantics(value: 'Copied to the clipboard', isLiveRegion: true),
    );

    // Another copy starts the time again.
    await tester.pump(const Duration(milliseconds: 1500));
    await tapIcon(tester, OhmyuiIcons.check);
    await tester.pump(const Duration(milliseconds: 1500));
    expect(find.text('Copied'), findsOne);
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.text('Copy'), findsOne);
    expect(find.byIcon(OhmyuiIcons.copy), findsOne);
  });

  testWidgets('should say when the copy fails', (WidgetTester tester) async {
    mockClipboard(tester, fails: true);
    final List<Object> errors = <Object>[];
    await pumpInApp(
      tester,
      OhmyuiCopyButton(
        value: 'S-104729',
        showLabel: true,
        timeout: const Duration(seconds: 1),
        onCopied: (String value) => fail('The copy was refused.'),
        onFailed: errors.add,
      ),
    );
    await tapIcon(tester, OhmyuiIcons.copy);
    expect(errors.single, isA<PlatformException>());
    expect(find.text('Failed'), findsOne);
    expect(find.byIcon(OhmyuiIcons.x), findsOne);
    expect(
      find.semantics.byLabel('Copy'),
      isSemantics(value: 'Copy failed', isLiveRegion: true),
    );
    await tester.pump(const Duration(seconds: 1));
    expect(find.text('Copy'), findsOne);
  });

  testWidgets('should use its own texts or the ones of the language', (
    WidgetTester tester,
  ) async {
    mockClipboard(tester);
    await pumpInApp(
      tester,
      const OhmyuiCopyButton(
        value: 'S-104729',
        label: 'Copy the ID',
        copiedLabel: 'Done',
        showLabel: true,
      ),
    );
    expect(find.text('Copy the ID'), findsOne);
    await tapIcon(tester, OhmyuiIcons.copy);
    expect(find.text('Done'), findsOne);

    await pumpInApp(
      tester,
      const OhmyuiCopyButton(key: ValueKey<int>(1), value: 'S-104729'),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(find.text('Copia'), findsNothing);
    expect(find.semantics.byLabel('Copia'), findsOne);
  });

  testWidgets('should not copy when it is disabled', (
    WidgetTester tester,
  ) async {
    final List<String> clipboard = mockClipboard(tester);
    await pumpInApp(
      tester,
      const OhmyuiCopyButton(value: 'S-104729', disabled: true),
    );
    await tapIcon(tester, OhmyuiIcons.copy);
    expect(clipboard, isEmpty);
    expect(
      find.semantics.byLabel('Copy'),
      isSemantics(hasEnabledState: true, isEnabled: false),
    );
  });

  testWidgets('should be as high as the size', (WidgetTester tester) async {
    for (final (OhmyuiCopyButtonSize size, double height)
        in <(OhmyuiCopyButtonSize, double)>[
          (.xs, OhmyuiTokens.controlHeightXs),
          (.sm, OhmyuiTokens.controlHeightSm),
          (.md, OhmyuiTokens.controlHeightMd),
          (.lg, OhmyuiTokens.controlHeightLg),
        ]) {
      await pumpInApp(
        tester,
        Center(
          heightFactor: 1,
          widthFactor: 1,
          child: OhmyuiCopyButton(value: 'S-104729', size: size),
        ),
      );
      expect(
        tester.getSize(find.byType(OhmyuiCopyButton)),
        Size.square(height),
      );
    }
  }, variant: TargetPlatformVariant.only(TargetPlatform.windows));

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
        const OhmyuiCopyButton(value: 'S-104729', size: .xs),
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
        Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            for (final OhmyuiCopyButtonVariant variant
                in OhmyuiCopyButtonVariant.values)
              OhmyuiCopyButton(
                value: 'S-104729',
                label: variant.name,
                showLabel: true,
                appearance: .outline,
                variant: variant,
              ),
          ],
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
