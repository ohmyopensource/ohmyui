// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file keyboard_scroll_test.dart
// @description Unit tests of the area that scrolls with the keyboard: the keys,
// the direction of the text, and an area whose content fits.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/keyboard_scroll.dart';

import '../harness.dart';

void main() {
  /// Shows an area after a control that has the focus, and presses Tab.
  Future<void> pumpAndFocus(
    WidgetTester tester, {
    required double width,
    TextDirection direction = TextDirection.ltr,
  }) async {
    await pumpInApp(
      tester,
      Directionality(
        textDirection: direction,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
            KeyboardScroll(
              radius: 0,
              ringColor: const Color(0xFF000000),
              builder:
                  (
                    BuildContext context,
                    ScrollController horizontal,
                    ScrollController vertical,
                  ) => SingleChildScrollView(
                    controller: horizontal,
                    scrollDirection: Axis.horizontal,
                    child: SizedBox(width: width, height: 40),
                  ),
            ),
          ],
        ),
      ),
    );
    await tester.pumpAndSettle();
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pumpAndSettle();
  }

  /// Distance of the scroll after a [key].
  Future<double> press(WidgetTester tester, LogicalKeyboardKey key) async {
    await tester.sendKeyEvent(key);
    await tester.pumpAndSettle();
    return tester
        .state<ScrollableState>(find.byType(Scrollable))
        .position
        .pixels;
  }

  testWidgets('should scroll with the keys', (WidgetTester tester) async {
    await pumpAndFocus(tester, width: 1000);
    expect(await press(tester, LogicalKeyboardKey.arrowRight), 40);
    expect(await press(tester, LogicalKeyboardKey.arrowLeft), 0);
    expect(
      await press(tester, LogicalKeyboardKey.pageDown),
      0.8 * containerWidth,
    );
    expect(await press(tester, LogicalKeyboardKey.end), 1000 - containerWidth);
    expect(await press(tester, LogicalKeyboardKey.home), 0);
  });

  testWidgets('should follow the direction of the text', (
    WidgetTester tester,
  ) async {
    await pumpAndFocus(tester, width: 1000, direction: TextDirection.rtl);
    expect(await press(tester, LogicalKeyboardKey.arrowLeft), 40);
    expect(await press(tester, LogicalKeyboardKey.arrowRight), 0);
  });

  testWidgets('should not take the focus when its content fits', (
    WidgetTester tester,
  ) async {
    await pumpAndFocus(tester, width: containerWidth);
    expect(await press(tester, LogicalKeyboardKey.arrowRight), 0);
    expect(Focus.of(tester.element(find.byType(Scrollable))).hasFocus, isFalse);
  });
}
