// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file fab_test.dart
// @description Unit tests of OhmyuiFab: the name, the label, the sizes, the
// corners of the page, the touch area on Android and iOS, and the contrast in
// both themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/utils/pressable.dart';

import '../harness.dart';

void main() {
  late int presses;
  setUp(() => presses = 0);

  OhmyuiFab fab({
    Widget? icon = const Icon(OhmyuiIcons.plus),
    bool extended = false,
    OhmyuiFabVariant variant = OhmyuiFabVariant.primary,
    OhmyuiFabSize size = OhmyuiFabSize.md,
    OhmyuiFabPlacement placement = OhmyuiFabPlacement.inline,
    bool disabled = false,
  }) => OhmyuiFab(
    label: 'New note',
    icon: icon,
    extended: extended,
    variant: variant,
    size: size,
    placement: placement,
    disabled: disabled,
    onPressed: () => presses++,
  );

  Rect buttonRect(WidgetTester tester) =>
      tester.getRect(find.byType(Pressable));

  testWidgets('should be a round button with a name', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, fab());
    expect(find.text('New note'), findsNothing);
    expect(
      find.semantics.byLabel('New note'),
      isSemantics(label: 'New note', isButton: true, hasTapAction: true),
    );
    expect(buttonRect(tester).size, const Size(56, 56));
    await tester.tap(find.byIcon(OhmyuiIcons.plus));
    expect(presses, 1);

    await pumpInApp(tester, fab(size: OhmyuiFabSize.lg));
    expect(buttonRect(tester).size, const Size(64, 64));
  });

  testWidgets('should show its label when it is extended', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, fab(extended: true));
    final Size size = buttonRect(tester).size;
    expect(size.height, 56);
    expect(size.width, greaterThan(56));
    expect(find.byIcon(OhmyuiIcons.plus), findsOne);
    await tester.tap(find.text('New note'));
    expect(presses, 1);

    await pumpInApp(tester, fab(extended: true, icon: null));
    expect(find.byType(Icon), findsNothing);
    expect(buttonRect(tester).width, lessThan(size.width));
  });

  testWidgets('should do nothing when it is disabled', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, fab(disabled: true));
    expect(
      find.semantics.byLabel('New note'),
      isSemantics(label: 'New note', hasEnabledState: true, isEnabled: false),
    );
    await tester.tap(find.byIcon(OhmyuiIcons.plus));
    expect(presses, 0);
  });

  testWidgets('should go in a corner, away from what covers the page', (
    WidgetTester tester,
  ) async {
    Future<Rect> placed(
      OhmyuiFabPlacement placement, {
      TextDirection direction = TextDirection.ltr,
    }) async {
      await pumpInApp(
        tester,
        Builder(
          builder: (BuildContext context) => MediaQuery(
            // A status bar and the keyboard of a phone.
            data: MediaQuery.of(context).copyWith(
              padding: const EdgeInsets.only(top: 20),
              viewInsets: const EdgeInsets.only(bottom: 200),
            ),
            child: Directionality(
              textDirection: direction,
              child: Stack(children: <Widget>[fab(placement: placement)]),
            ),
          ),
        ),
      );
      return buttonRect(tester);
    }

    // The page is 600 pixels high, and the container is at its center.
    const double left = (800 - containerWidth) / 2;
    const double right = left + containerWidth;
    expect(
      (await placed(OhmyuiFabPlacement.bottomEnd)).bottomRight,
      const Offset(right - 24, 600 - 200 - 24),
    );
    expect(
      (await placed(OhmyuiFabPlacement.bottomStart)).bottomLeft,
      const Offset(left + 24, 600 - 200 - 24),
    );
    expect(
      (await placed(OhmyuiFabPlacement.topEnd)).topRight,
      const Offset(right - 24, 20 + 24),
    );
    expect(
      (await placed(
        OhmyuiFabPlacement.topStart,
        direction: TextDirection.rtl,
      )).topRight,
      const Offset(right - 24, 20 + 24),
    );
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
      await pumpInApp(tester, fab(size: OhmyuiFabSize.sm));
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
      await pumpInApp(
        tester,
        fab(extended: true, variant: OhmyuiFabVariant.neutral),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
