// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file text_test.dart
// @description Unit tests of OhmyuiText: the scale and the width of the screen,
// the modifiers, the headings for screen readers and the contrast of every
// variant and color in both themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  const String text = 'Exams';

  TextStyle styleOf(WidgetTester tester) =>
      tester.widget<Text>(find.byType(Text)).style!;

  testWidgets('should follow the width of the screen between two sizes', (
    WidgetTester tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    for (final (double width, double size) in <(double, double)>[
      (390, OhmyuiTokens.typescaleDisplaySizeMin),
      (800, 56),
      (1920, OhmyuiTokens.typescaleDisplaySizeMax),
    ]) {
      tester.view.physicalSize = Size(width, 900);
      await pumpInApp(
        tester,
        const OhmyuiText(text, variant: OhmyuiTextVariant.display),
      );
      expect(styleOf(tester).fontSize, moreOrLessEquals(size));
    }
  });

  testWidgets('should have the font, the weight and the color of a variant', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiText(text, variant: OhmyuiTextVariant.h2),
    );
    expect(styleOf(tester).fontFamily, OhmyuiTokens.fontFamilyHeading);
    expect(styleOf(tester).fontWeight, OhmyuiTokens.typescaleH2Weight);
    expect(styleOf(tester).color, OhmyuiColors.light.textDefault);
    await pumpInApp(tester, const OhmyuiText(text));
    expect(styleOf(tester).fontFamily, OhmyuiTokens.fontFamilyBody);
    expect(styleOf(tester).color, OhmyuiColors.light.neutral.shade600);
  });

  testWidgets('should apply the color, the weight and the decorations', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiText(
        text,
        color: OhmyuiTextColor.error,
        weight: FontWeight.w800,
        italic: true,
        underline: true,
      ),
    );
    final TextStyle style = styleOf(tester);
    expect(style.color, OhmyuiColors.light.error.strong);
    expect(style.fontWeight, FontWeight.w800);
    expect(style.fontStyle, FontStyle.italic);
    expect(style.decoration, TextDecoration.underline);
  });

  testWidgets('should size the code from the text around it', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const DefaultTextStyle(
        style: TextStyle(fontSize: 20),
        child: OhmyuiText(text, variant: OhmyuiTextVariant.code),
      ),
    );
    expect(styleOf(tester).fontSize, 17.5);
  });

  testWidgets('should show an overline in uppercase, read as it is written', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiText(text, variant: OhmyuiTextVariant.overline),
    );
    expect(find.text('EXAMS'), findsOne);
    expect(find.semantics.byLabel(text), findsOne);
  });

  testWidgets('should cut the text on one or more lines', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiText(text, truncate: true));
    Text widget = tester.widget(find.byType(Text));
    expect(widget.maxLines, 1);
    expect(widget.overflow, TextOverflow.ellipsis);
    await pumpInApp(tester, const OhmyuiText(text, maxLines: 3));
    widget = tester.widget(find.byType(Text));
    expect(widget.maxLines, 3);
    expect(widget.softWrap, isTrue);
  });

  testWidgets('should fill the width of the container when it is aligned', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const Center(child: OhmyuiText(text)));
    expect(
      tester.getSize(find.byType(OhmyuiText)).width,
      lessThan(containerWidth),
    );
    await pumpInApp(
      tester,
      const Center(child: OhmyuiText(text, align: TextAlign.right)),
    );
    final Rect container = tester.getRect(find.byType(OhmyuiText));
    expect(container.width, containerWidth);
    expect(tester.getRect(find.text(text)).right, container.right);
  });

  testWidgets('should be a heading of the level of the variant', (
    WidgetTester tester,
  ) async {
    int levelOf(String label) => find.semantics
        .byLabel(label)
        .evaluate()
        .single
        .getSemanticsData()
        .headingLevel;

    await pumpInApp(
      tester,
      const OhmyuiText(text, variant: OhmyuiTextVariant.h3),
    );
    expect(
      find.semantics.byLabel(text),
      isSemantics(label: text, isHeader: true),
    );
    expect(levelOf(text), 3);
    await pumpInApp(
      tester,
      const OhmyuiText(text, variant: OhmyuiTextVariant.h3, headingLevel: 1),
    );
    expect(levelOf(text), 1);
    await pumpInApp(
      tester,
      const OhmyuiText(text, variant: OhmyuiTextVariant.h3, headingLevel: 0),
    );
    expect(
      find.semantics.byLabel(text),
      isSemantics(label: text, isHeader: false),
    );
  });

  testWidgets('should show the parts of a rich text', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiText.rich(
        TextSpan(
          text: 'Exams of ',
          children: <InlineSpan>[
            TextSpan(
              text: 'June',
              style: TextStyle(fontWeight: OhmyuiTokens.fontWeightBold),
            ),
          ],
        ),
      ),
    );
    expect(find.text('Exams of June', findRichText: true), findsOne);
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        Column(
          children: <Widget>[
            for (final OhmyuiTextVariant variant in OhmyuiTextVariant.values)
              OhmyuiText(variant.name, variant: variant),
          ],
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      await pumpInApp(
        tester,
        Column(
          children: <Widget>[
            for (final OhmyuiTextColor color in OhmyuiTextColor.values)
              if (color != OhmyuiTextColor.white)
                OhmyuiText(color.name, color: color),
          ],
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
