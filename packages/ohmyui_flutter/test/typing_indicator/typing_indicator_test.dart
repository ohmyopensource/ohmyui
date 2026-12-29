// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file typing_indicator_test.dart
// @description Unit tests of OhmyuiTypingIndicator: who is writing, what screen
// readers read, the bubble and the contrast.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/typing_indicator/typing_text.dart';
import 'package:ohmyui_flutter/src/utils/bubble.dart';

import '../harness.dart';

void main() {
  final Finder bubble = find.byWidgetPredicate(
    (Widget widget) => widget is CustomPaint && widget.painter is BubblePainter,
  );

  test('should say who is writing', () {
    String textOf(List<String> names) =>
        typingText(names, OhmyuiMessages.en.typingIndicator);
    expect(textOf(<String>[]), 'Someone is typing');
    expect(textOf(<String>[' ', '']), 'Someone is typing');
    expect(textOf(<String>['Luca ']), 'Luca is typing');
    expect(textOf(<String>['Luca', 'Anna']), 'Luca and Anna are typing');
    expect(textOf(<String>['Luca', 'Anna', 'Leo']), '3 people are typing');
  });

  testWidgets('should tell screen readers when someone starts writing', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiTypingIndicator(names: <String>['Luca'], active: false),
    );
    expect(find.semantics.byLabel('Luca is typing'), findsNothing);
    expect(tester.getSize(find.byType(OhmyuiTypingIndicator)).height, 0);
    await pumpInApp(
      tester,
      const OhmyuiTypingIndicator(names: <String>['Luca'], showText: false),
    );
    expect(find.text('Luca is typing'), findsNothing);
    expect(
      find.semantics.byLabel('Luca is typing'),
      isSemantics(isLiveRegion: true),
    );
  });

  testWidgets('should have a bubble as high as a message', (
    WidgetTester tester,
  ) async {
    for (final (
          OhmyuiTypingIndicatorSize size,
          OhmyuiChatMessageSize messageSize,
        )
        in <(OhmyuiTypingIndicatorSize, OhmyuiChatMessageSize)>[
          (.sm, .sm),
          (.md, .md),
          (.lg, .lg),
        ]) {
      await pumpInApp(tester, OhmyuiTypingIndicator(size: size));
      final double height = tester.getSize(bubble).height;
      await pumpInApp(tester, OhmyuiChatMessage(text: 'Hi', size: messageSize));
      expect(
        tester.getSize(bubble).height,
        moreOrLessEquals(height, epsilon: 1),
      );
    }
    await pumpInApp(tester, const OhmyuiTypingIndicator(appearance: .plain));
    expect(bubble, findsNothing);
  });

  testWidgets('should use the texts of the language', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiTypingIndicator(names: <String>['Luca', 'Anna']),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(find.text('Luca e Anna stanno scrivendo'), findsOne);
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable, ${brightness.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        const OhmyuiTypingIndicator(),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
