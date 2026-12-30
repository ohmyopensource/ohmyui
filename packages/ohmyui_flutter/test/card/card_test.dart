// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_test.dart
// @description Unit tests of OhmyuiCard: a card that is only a box, a button or a
// link, its size, and the contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  const Widget content = Column(
    children: <Widget>[Text('Mathematics'), Text('9 credits')],
  );

  testWidgets('should be only a box without an action', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Column(
        children: <Widget>[
          OhmyuiCard(child: content),
          OhmyuiCard(hoverable: true, child: Text('Physics')),
        ],
      ),
    );
    for (final String label in <String>['Mathematics\n9 credits', 'Physics']) {
      expect(
        find.semantics.byLabel(label),
        isSemantics(label: label, isButton: false, hasTapAction: false),
      );
    }
  });

  testWidgets('should be a button that reads its texts as one', (
    WidgetTester tester,
  ) async {
    int presses = 0;
    final FocusNode before = FocusNode();
    addTearDown(before.dispose);
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          Focus(focusNode: before, child: const SizedBox(width: 9, height: 9)),
          OhmyuiCard(onPressed: () => presses++, child: content),
        ],
      ),
    );
    expect(
      find.semantics.byLabel('Mathematics\n9 credits'),
      isSemantics(
        label: 'Mathematics\n9 credits',
        isButton: true,
        hasTapAction: true,
      ),
    );
    await tester.tap(find.text('Mathematics'));
    before.requestFocus();
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    expect(presses, 2);
  });

  testWidgets('should read the semanticLabel in place of its texts', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiCard(
        semanticLabel: 'Open Mathematics',
        onPressed: () {},
        child: content,
      ),
    );
    expect(find.semantics.byLabel('Open Mathematics'), findsOne);
    expect(find.semantics.byLabel('Mathematics'), findsNothing);
  });

  testWidgets('should be a link that the router opens', (
    WidgetTester tester,
  ) async {
    final List<String> opened = <String>[];
    Future<void> open(OhmyuiLinkMode mode, String href) async {
      await pumpInApp(
        tester,
        OhmyuiRouter(
          navigate: (BuildContext context, String path) => opened.add(path),
          launch: (Uri url) => opened.add(url.host),
          child: OhmyuiCard(href: href, linkMode: mode, child: content),
        ),
      );
      expect(
        find.semantics.byLabel('Mathematics\n9 credits'),
        isSemantics(
          label: 'Mathematics\n9 credits',
          isLink: true,
          isButton: false,
        ),
      );
      await tester.tap(find.text('Mathematics'));
      await tester.pumpAndSettle();
    }

    await open(OhmyuiLinkMode.internal, '/exams');
    await open(OhmyuiLinkMode.external, 'https://example.com');
    expect(opened, <String>['/exams', 'example.com']);
  });

  testWidgets('should fill the width, and the height that is set', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[OhmyuiCard(child: SizedBox(width: 10, height: 10))],
      ),
    );
    // 20 pixels of padding and 1.5 of border on every side.
    expect(
      tester.getSize(find.byType(OhmyuiCard)),
      const Size(containerWidth, 53),
    );

    await pumpInApp(
      tester,
      const IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            OhmyuiCard(child: SizedBox(width: 10, height: 10)),
            SizedBox(width: 10, height: 90),
          ],
        ),
      ),
    );
    expect(tester.getSize(find.byType(OhmyuiCard)), const Size(53, 90));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        SingleChildScrollView(
          child: Column(
            children: <Widget>[
              for (final OhmyuiCardVariant variant in OhmyuiCardVariant.values)
                OhmyuiCard(
                  variant: variant,
                  padding: OhmyuiCardPadding.sm,
                  child: Text(variant.name),
                ),
            ],
          ),
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
