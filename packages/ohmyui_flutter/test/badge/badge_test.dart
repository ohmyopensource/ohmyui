// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file badge_test.dart
// @description Unit tests of OhmyuiBadge: its size, the label, the counter, the
// dot, what screen readers read, the remove button with its touch area on
// Android and iOS, and the contrast of the text in both themes.

import 'dart:ui' show SemanticsRole;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  /// Size of the badge that is drawn.
  Size drawnSize(WidgetTester tester) {
    return tester.getSize(
      find
          .descendant(
            of: find.byType(OhmyuiBadge),
            matching: find.byType(CustomPaint),
          )
          .first,
    );
  }

  testWidgets('should take the size of its content', (
    WidgetTester tester,
  ) async {
    const Map<OhmyuiBadgeSize, double> heights = <OhmyuiBadgeSize, double>{
      OhmyuiBadgeSize.xs: 18,
      OhmyuiBadgeSize.sm: 22,
      OhmyuiBadgeSize.md: 26,
      OhmyuiBadgeSize.lg: 32,
    };
    for (final OhmyuiBadgeSize size in OhmyuiBadgeSize.values) {
      await pumpInApp(tester, OhmyuiBadge(label: 'New', size: size));
      expect(find.text('New'), findsOne);
      expect(drawnSize(tester).height, heights[size]);
      expect(drawnSize(tester).width, lessThan(containerWidth));
    }
  });

  testWidgets('should show the counter, up to its maximum', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiBadge(label: 'New', count: 5));
    expect(find.text('5'), findsOne);
    expect(find.text('New'), findsNothing);
    await pumpInApp(tester, const OhmyuiBadge(count: 150));
    expect(find.text('99+'), findsOne);
    await pumpInApp(tester, const OhmyuiBadge(count: 150, maxCount: 999));
    expect(find.text('150'), findsOne);
  });

  testWidgets('should be only the dot without a label and a count', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiBadge(dot: true));
    expect(drawnSize(tester), const Size.square(OhmyuiTokens.spacing3));
    await pumpInApp(tester, const OhmyuiBadge(dot: true, label: 'Online'));
    expect(find.text('Online'), findsOne);
    expect(drawnSize(tester).height, 26);
  });

  testWidgets('should show the icon next to the label, not to the counter', (
    WidgetTester tester,
  ) async {
    const Widget icon = Icon(OhmyuiIcons.star);
    await pumpInApp(tester, const OhmyuiBadge(label: 'New', icon: icon));
    expect(find.byIcon(OhmyuiIcons.star), findsOne);
    await pumpInApp(tester, const OhmyuiBadge(count: 5, icon: icon));
    expect(find.byIcon(OhmyuiIcons.star), findsNothing);
  });

  testWidgets('should be an image when it has a semanticLabel', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiBadge(label: 'New'));
    expect(
      find.semantics.byLabel('New'),
      isSemantics(label: 'New', isImage: false),
    );
    await pumpInApp(
      tester,
      const OhmyuiBadge(dot: true, semanticLabel: 'Status: online'),
    );
    expect(
      find.semantics.byLabel('Status: online'),
      isSemantics(label: 'Status: online', isImage: true),
    );
  });

  testWidgets('should call onRemoved, in the language of the application', (
    WidgetTester tester,
  ) async {
    int removed = 0;
    final Widget badge = OhmyuiBadge(
      label: 'Angular',
      onRemoved: () => removed++,
    );
    await pumpInApp(tester, badge);
    expect(
      find.semantics.byLabel('Angular'),
      isSemantics(label: 'Angular', role: SemanticsRole.status),
    );
    expect(
      find.semantics.byLabel('Remove Angular'),
      isSemantics(label: 'Remove Angular', isButton: true, hasTapAction: true),
    );
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    expect(removed, 1);
    await pumpInApp(tester, badge, locale: const Locale('it'));
    tester.semantics.tap(find.semantics.byLabel('Rimuovi Angular'));
    expect(removed, 2);
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to remove on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiBadgeSize size in OhmyuiBadgeSize.values) {
        await pumpInApp(
          tester,
          OhmyuiBadge(label: 'A', size: size, onRemoved: () {}),
        );
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets(
      'should have a readable label in the ${brightness.name} theme',
      (WidgetTester tester) async {
        final SemanticsHandle handle = tester.ensureSemantics();
        for (final OhmyuiBadgeVariant variant in <OhmyuiBadgeVariant>[
          OhmyuiBadgeVariant.ghost,
          OhmyuiBadgeVariant.outline,
          OhmyuiBadgeVariant.flat,
        ]) {
          await pumpInApp(
            tester,
            OhmyuiBadge(label: 'New', variant: variant),
            brightness: brightness,
          );
          await expectLater(tester, meetsGuideline(textContrastGuideline));
        }
        handle.dispose();
      },
    );
  }
}
