// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file empty_state_test.dart
// @description Unit tests of OhmyuiEmptyState: the content, the actions, the
// sizes, what screen readers read and the contrast in both themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/utils/gradient_tile.dart';

import '../harness.dart';

void main() {
  testWidgets('should show the content, from the icon to the actions', (
    WidgetTester tester,
  ) async {
    int count = 0;
    await pumpInApp(
      tester,
      OhmyuiEmptyState(
        title: 'No exam',
        description: 'Book one.',
        actions: <Widget>[
          OhmyuiButton(label: 'Book', onPressed: () => count++),
        ],
        child: const OhmyuiBadge(label: 'Winter'),
      ),
    );
    double topOf(FinderBase<Element> finder) => tester.getTopLeft(finder).dy;
    final List<double> tops = <double>[
      topOf(find.byIcon(OhmyuiIcons.inbox)),
      topOf(find.text('No exam')),
      topOf(find.text('Book one.')),
      topOf(find.text('Winter')),
      topOf(find.text('Book')),
    ];
    expect(tops, List<double>.of(tops)..sort());
    expect(tester.getSize(find.byType(OhmyuiEmptyState)).width, containerWidth);
    // An action is as wide as its content.
    expect(
      tester.getSize(find.byType(OhmyuiButton)).width,
      lessThan(containerWidth / 2),
    );

    await tester.tap(find.text('Book'));
    expect(count, 1);
  });

  testWidgets('should have an icon as large as its size, or none', (
    WidgetTester tester,
  ) async {
    for (final (OhmyuiEmptyStateSize size, double side)
        in <(OhmyuiEmptyStateSize, double)>[
          (OhmyuiEmptyStateSize.sm, 40),
          (OhmyuiEmptyStateSize.md, 56),
          (OhmyuiEmptyStateSize.lg, 80),
        ]) {
      await pumpInApp(tester, OhmyuiEmptyState(title: 'No exam', size: size));
      expect(tester.getSize(find.byType(GradientTile)), Size.square(side));
    }
    await pumpInApp(
      tester,
      const OhmyuiEmptyState(icon: null, title: 'No exam', appearance: .dashed),
    );
    expect(find.byType(GradientTile), findsNothing);
  });

  testWidgets('should have a heading for screen readers', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiEmptyState(
        title: 'No exam',
        description: 'Book one.',
        headingLevel: 2,
      ),
    );
    expect(find.semantics.byLabel('No exam'), isSemantics(isHeader: true));
    expect(
      find.semantics
          .byLabel('No exam')
          .evaluate()
          .single
          .getSemanticsData()
          .headingLevel,
      2,
    );
    expect(find.semantics.byLabel('Book one.'), findsOne);
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiEmptyStateAppearance appearance
          in OhmyuiEmptyStateAppearance.values) {
        await pumpInApp(
          tester,
          OhmyuiEmptyState(
            title: 'No exam',
            description: 'Book one.',
            appearance: appearance,
          ),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
