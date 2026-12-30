// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file accordion_test.dart
// @description Unit tests of OhmyuiAccordion: one or more open items, what
// screen readers read, the keyboard, the touch area on Android and iOS, and the
// contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiAccordionItem> _items = <OhmyuiAccordionItem>[
  OhmyuiAccordionItem(title: 'Exams', body: 'Exam dates'),
  OhmyuiAccordionItem(title: 'Fees', body: 'Due dates', disabled: true),
  OhmyuiAccordionItem(title: 'News', badge: '3', body: 'Last news'),
];

void main() {
  void expectOpen(String title, {required bool isOpen}) => expect(
    find.semantics.byLabel(title),
    isSemantics(label: title, isButton: true, isExpanded: isOpen),
  );

  testWidgets('should keep one item open', (WidgetTester tester) async {
    final List<(int, bool)> changes = <(int, bool)>[];
    await pumpInApp(
      tester,
      OhmyuiAccordion(
        items: _items,
        onToggled: (int index, bool isOpen) => changes.add((index, isOpen)),
      ),
    );
    expectOpen('Exams', isOpen: false);
    expect(find.semantics.byLabel('Exam dates'), findsNothing);

    await tester.tap(find.text('Exams'));
    await tester.pumpAndSettle();
    expectOpen('Exams', isOpen: true);
    expect(find.semantics.byLabel('Exam dates'), findsOne);

    await tester.tap(find.text('News'));
    await tester.pumpAndSettle();
    expectOpen('Exams', isOpen: false);
    expectOpen('News 3', isOpen: true);

    await tester.tap(find.text('News'));
    await tester.pumpAndSettle();
    expectOpen('News 3', isOpen: false);
    expect(changes, <(int, bool)>[(0, true), (2, true), (2, false)]);
  });

  testWidgets('should keep more items open with multiple', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiAccordion(
        items: _items,
        multiple: true,
        initialOpenIndexes: <int>[0],
      ),
    );
    await tester.tap(find.text('News'));
    await tester.pumpAndSettle();
    expectOpen('Exams', isOpen: true);
    expectOpen('News 3', isOpen: true);
  });

  testWidgets('should not open a disabled item', (WidgetTester tester) async {
    await pumpInApp(tester, const OhmyuiAccordion(items: _items));
    await tester.tap(find.text('Fees'));
    await tester.pumpAndSettle();
    expect(find.semantics.byLabel('Due dates'), findsNothing);
  });

  testWidgets('should move between the titles with the arrow keys', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Column(
        children: <Widget>[
          Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          OhmyuiAccordion(items: _items),
        ],
      ),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    for (final (LogicalKeyboardKey key, String title)
        in <(LogicalKeyboardKey, String)>[
          (LogicalKeyboardKey.arrowDown, 'News 3'),
          (LogicalKeyboardKey.arrowDown, 'Exams'),
          (LogicalKeyboardKey.end, 'News 3'),
          (LogicalKeyboardKey.home, 'Exams'),
        ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
      expect(find.semantics.byLabel(title), isSemantics(isFocused: true));
    }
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
      await pumpInApp(tester, const OhmyuiAccordion(items: _items, size: .sm));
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
      for (final OhmyuiAccordionVariant variant
          in OhmyuiAccordionVariant.values) {
        await pumpInApp(
          tester,
          OhmyuiAccordion(
            key: ValueKey<OhmyuiAccordionVariant>(variant),
            items: _items.sublist(0, 1),
            variant: variant,
            initialOpenIndexes: const <int>[0],
          ),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
