// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file reactions_test.dart
// @description Unit tests of OhmyuiReactions: the buttons, the choice of emoji,
// the keyboard, the focus when a reaction goes away, the reactions that nobody
// can change, the language and the touch area.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiReaction> _reactions = <OhmyuiReaction>[
  OhmyuiReaction(emoji: '👍', count: 3, reacted: true, label: 'Anna and you'),
  OhmyuiReaction(emoji: '🎉', count: 1),
  OhmyuiReaction(emoji: '😂', count: 0),
];

void main() {
  late List<(String, bool)> toggles;

  setUp(() => toggles = <(String, bool)>[]);

  /// Reactions after another place for the focus.
  Widget reactions({
    List<OhmyuiReaction> list = _reactions,
    List<String> options = OhmyuiReactions.defaultOptions,
    bool canChange = true,
  }) => Column(
    mainAxisSize: MainAxisSize.min,
    children: <Widget>[
      const Focus(
        autofocus: true,
        child: SizedBox(width: containerWidth, height: 9),
      ),
      OhmyuiReactions(
        reactions: list,
        options: options,
        onToggled: canChange
            ? (String emoji, bool isReacted) => toggles.add((emoji, isReacted))
            : null,
      ),
    ],
  );

  void expectFocus(String label) =>
      expect(find.semantics.byLabel(label), isSemantics(isFocused: true));

  Future<void> pressKeys(
    WidgetTester tester,
    List<LogicalKeyboardKey> keys,
  ) async {
    for (final LogicalKeyboardKey key in keys) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
  }

  testWidgets('should tell the application the reactions of the user', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, reactions());
    expect(find.semantics.byLabel('Reactions'), findsOne);
    expect(
      find.semantics.byLabel('👍 3'),
      isSemantics(isButton: true, isSelected: true),
    );
    expect(
      find.semantics.byLabel('🎉 1'),
      isSemantics(isButton: true, isSelected: false),
    );
    expect(find.text('😂'), findsNothing);
    await tester.tap(find.text('👍'));
    await tester.tap(find.text('🎉'));
    expect(toggles, <(String, bool)>[('👍', false), ('🎉', true)]);
  });

  testWidgets('should offer the emoji to choose', (WidgetTester tester) async {
    await pumpInApp(tester, reactions());
    await tester.tap(find.byIcon(OhmyuiIcons.faceSlightlySmilingPlus));
    await tester.pumpAndSettle();
    expect(find.semantics.byLabel('Choose a reaction'), findsOne);
    expect(
      find.semantics.byLabel('👍'),
      isSemantics(isButton: true, isSelected: true),
    );
    await tester.tap(find.text('❤️'));
    await tester.pumpAndSettle();
    expect(find.text('❤️'), findsNothing);
    expect(toggles, <(String, bool)>[('❤️', true)]);
  });

  testWidgets('should be one stop of Tab, moved by the arrows', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, reactions());
    await pressKeys(tester, <LogicalKeyboardKey>[.tab]);
    expectFocus('👍 3');
    await pressKeys(tester, <LogicalKeyboardKey>[.arrowRight]);
    expectFocus('🎉 1');
    await pressKeys(tester, <LogicalKeyboardKey>[.end]);
    expectFocus('Add a reaction');
    await pressKeys(tester, <LogicalKeyboardKey>[.arrowRight]);
    expectFocus('👍 3');
    await pressKeys(tester, <LogicalKeyboardKey>[.arrowLeft, .home]);
    expectFocus('👍 3');
  });

  testWidgets('should choose an emoji with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, reactions());
    await pressKeys(tester, <LogicalKeyboardKey>[.tab, .end, .enter]);
    expectFocus('👍');
    await pressKeys(tester, <LogicalKeyboardKey>[.arrowDown, .enter]);
    expect(toggles, <(String, bool)>[('❤️', true)]);
    expectFocus('Add a reaction');
  });

  testWidgets('should keep the focus when a reaction goes away', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, reactions());
    await pressKeys(tester, <LogicalKeyboardKey>[.tab, .arrowRight]);
    await pumpInApp(tester, reactions(list: _reactions.sublist(1)));
    await tester.pumpAndSettle();
    expectFocus('🎉 1');
    await pumpInApp(tester, reactions(list: _reactions.sublist(0, 1)));
    await tester.pumpAndSettle();
    expectFocus('👍 3');
  });

  testWidgets('should only show the reactions without a function to call', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, reactions(canChange: false));
    expect(
      find.semantics.byLabel('👍 3'),
      isSemantics(isButton: false, isSelected: true),
    );
    expect(find.byIcon(OhmyuiIcons.faceSlightlySmilingPlus), findsNothing);
    await pumpInApp(tester, reactions(options: <String>[]));
    expect(find.byIcon(OhmyuiIcons.faceSlightlySmilingPlus), findsNothing);
    expect(find.text('👍'), findsOne);
  });

  testWidgets('should use the texts of the language', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      reactions(
        list: const <OhmyuiReaction>[OhmyuiReaction(emoji: '🎉', count: 1240)],
      ),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(find.semantics.byLabel('Reazioni'), findsOne);
    expect(find.semantics.byLabel('🎉 1,2K'), findsOne);
    expect(find.semantics.byLabel('Aggiungi una reazione'), findsOne);
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(tester, reactions());
      await expectLater(tester, meetsGuideline(guideline));
      await tester.tap(find.byIcon(OhmyuiIcons.faceSlightlySmilingPlus));
      await tester.pumpAndSettle();
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });
}
