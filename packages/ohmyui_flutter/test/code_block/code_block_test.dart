// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file code_block_test.dart
// @description Unit tests of OhmyuiCodeBlock: the text and the colors of the
// lines, the header, the copy, the numbers, the highlighted lines, the scroll
// with the keyboard, the wrapping, the selection, what screen readers read and
// the contrast in both themes.

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../clipboard.dart';
import '../harness.dart';

const String _code = 'const a = 1;\r\nlet b = "x";\n';

/// The code as it is shown and copied.
const String _text = 'const a = 1;\nlet b = "x";';

void main() {
  /// Colors of the pieces of a line, by their text.
  Map<String, Color?> colorsOf(WidgetTester tester, String line) {
    final Text text = tester.widget<Text>(find.text(line));
    return <String, Color?>{
      for (final InlineSpan piece in (text.textSpan! as TextSpan).children!)
        piece.toPlainText(): piece.style?.color,
    };
  }

  /// Bars of the highlighted lines around a text.
  Finder highlightOf(String line) => find.ancestor(
    of: find.text(line),
    matching: find.byWidgetPredicate(
      (Widget widget) => switch (widget) {
        DecoratedBox(
          decoration: BoxDecoration(border: Border(left: BorderSide(width: 3))),
        ) =>
          true,
        _ => false,
      },
    ),
  );

  testWidgets('should show the lines with their colors', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiCodeBlock(_code, language: 'ts'));
    const OhmyuiColors colors = OhmyuiColors.light;
    expect(colorsOf(tester, 'const a = 1;'), <String, Color?>{
      'const': colors.secondary.strong,
      ' a = ': null,
      '1': colors.warning.strong,
      ';': null,
    });
    expect(colorsOf(tester, 'let b = "x";')['"x"'], colors.success.strong);

    // New code gets its colors too.
    await pumpInApp(tester, const OhmyuiCodeBlock('SELECT 1', language: 'sql'));
    expect(colorsOf(tester, 'SELECT 1')['SELECT'], colors.secondary.strong);
    await pumpInApp(tester, const OhmyuiCodeBlock('SELECT 1'));
    expect(colorsOf(tester, 'SELECT 1'), <String, Color?>{'SELECT 1': null});
  });

  testWidgets('should show the language, or the file and the language', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiCodeBlock(_code, language: 'ts'));
    expect(find.text('TypeScript'), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiCodeBlock(_code, language: 'ts', filename: 'main.ts'),
    );
    expect(find.text('main.ts'), findsOne);
    expect(find.text('TypeScript'), findsOne);
  });

  testWidgets('should have no header without a title and without copying', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiCodeBlock(_code, copyable: false));
    expect(find.byType(OhmyuiCopyButton), findsNothing);
    final double line = tester.getSize(find.text('const a = 1;')).height;
    expect(
      tester.getSize(find.byType(OhmyuiCodeBlock)).height,
      moreOrLessEquals(2 * line + 2 * OhmyuiTokens.spacing3 + 3),
    );
  });

  testWidgets('should copy the code shown', (WidgetTester tester) async {
    final List<String> clipboard = mockClipboard(tester);
    final List<String> copied = <String>[];
    await pumpInApp(
      tester,
      OhmyuiCodeBlock(_code, lineNumbers: true, onCopied: copied.add),
    );
    expect(find.semantics.byLabel('Copy code'), findsOne);
    await tester.tap(find.byIcon(OhmyuiIcons.copy));
    await tester.pump();
    await tester.pump();
    expect(clipboard, <String>[_text]);
    expect(copied, <String>[_text]);
  });

  testWidgets('should number the lines and highlight some', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiCodeBlock(
        _code,
        language: 'ts',
        lineNumbers: true,
        startLine: 9,
        highlight: <int>{10},
      ),
    );
    expect(find.text('9'), findsOne);
    expect(find.text('10'), findsOne);
    expect(
      tester.getTopRight(find.text('9')).dx,
      tester.getTopRight(find.text('10')).dx,
    );
    expect(highlightOf('const a = 1;'), findsNothing);
    expect(highlightOf('let b = "x";'), findsOne);
    // Screen readers do not read the numbers.
    expect(find.semantics.byLabel(_text), findsOne);
  });

  testWidgets('should scroll sideways, or wrap the long lines', (
    WidgetTester tester,
  ) async {
    final String line = 'a' * 60;
    await pumpInApp(tester, OhmyuiCodeBlock(line));
    final Size long = tester.getSize(find.text(line));
    expect(long.width, greaterThan(containerWidth));
    expect(tester.getSize(find.byType(OhmyuiCodeBlock)).width, containerWidth);

    await pumpInApp(tester, OhmyuiCodeBlock(line, wrap: true));
    final Size wrapped = tester.getSize(find.text(line));
    expect(wrapped.width, lessThan(containerWidth));
    expect(wrapped.height, greaterThan(long.height));
  });

  testWidgets('should scroll with the keyboard when it does not fit', (
    WidgetTester tester,
  ) async {
    Rect rectOf(Finder finder) => tester.getRect(finder);
    final Finder block = find.byType(OhmyuiCodeBlock);
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox.square(dimension: 9)),
          OhmyuiCodeBlock(
            <String>[for (int i = 1; i <= 40; i++) 'line $i'].join('\n'),
            maxHeight: 120,
            copyable: false,
          ),
        ],
      ),
      reducesMotion: true,
    );
    await tester.pump();
    expect(rectOf(block).height, 123);
    expect(rectOf(find.text('line 40')).top, greaterThan(rectOf(block).bottom));

    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.end);
    await tester.pump();
    expect(rectOf(find.text('line 40')).bottom, lessThan(rectOf(block).bottom));
  });

  testWidgets('should copy a selection with the line breaks', (
    WidgetTester tester,
  ) async {
    final GlobalKey<SelectableRegionState> region =
        GlobalKey<SelectableRegionState>();
    String? selected;
    await pumpInApp(
      tester,
      SelectableRegion(
        key: region,
        selectionControls: emptyTextSelectionControls,
        onSelectionChanged: (SelectedContent? content) =>
            selected = content?.plainText,
        child: const OhmyuiCodeBlock(
          'let a;\n\nlet b;',
          language: 'ts',
          lineNumbers: true,
        ),
      ),
    );
    await tester.pump();
    region.currentState!.selectAll();
    await tester.pump();
    // Without the header and the numbers.
    expect(selected, 'let a;\n\nlet b;');
  });

  testWidgets('should tell screen readers its name', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiCodeBlock(_code, language: 'ts'));
    expect(find.semantics.byLabel('Code: TypeScript'), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiCodeBlock(_code, language: 'ts', filename: 'main.ts'),
    );
    expect(find.semantics.byLabel('Code: main.ts'), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiCodeBlock(_code, semanticLabel: 'Example'),
    );
    expect(find.semantics.byLabel('Example'), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiCodeBlock(_code),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(find.semantics.byLabel('Codice'), findsOne);
    expect(find.semantics.byLabel('Copia il codice'), findsOne);
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(tester, const OhmyuiCodeBlock(_code, language: 'ts'));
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
          children: const <Widget>[
            OhmyuiCodeBlock('plain', filename: 'main.ts', language: 'ts'),
            // A line of one color is a text that the guideline can check.
            OhmyuiCodeBlock('// comment', language: 'ts', copyable: false),
            OhmyuiCodeBlock(
              '// highlighted',
              language: 'ts',
              copyable: false,
              highlight: <int>{1},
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
