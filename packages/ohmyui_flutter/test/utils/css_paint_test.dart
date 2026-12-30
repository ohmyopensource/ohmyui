// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file css_paint_test.dart
// @description Unit tests of what is painted as in CSS: shadows, brightness,
// gradients and boxes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/css_paint.dart';

void main() {
  const Color gray = Color(0xFF808080);

  test('should blur a shadow with half the radius of CSS', () {
    final BoxShadow shadow = cssShadow(gray, y: 4, blur: 14);
    expect(shadow.offset, const Offset(0, 4));
    expect(shadow.blurSigma, moreOrLessEquals(7));
  });

  test('should change the brightness of a color', () {
    expect(brighten(gray, 1), gray);
    expect(brighten(gray, 1.5), isSameColorAs(const Color(0xFFC0C0C0)));
    expect(brighten(gray, 4), isSameColorAs(const Color(0xFFFFFFFF)));
  });

  test('should compare the gradients', () {
    const Color white = Color(0xFFFFFFFF);
    expect(DiagonalGradient(gray, white), DiagonalGradient(gray, white));
    expect(DiagonalGradient(gray, white), isNot(DiagonalGradient(white, gray)));
  });

  testWidgets('should paint the focus ring outside the box', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const Center(
        child: CustomPaint(
          size: Size(100, 40),
          painter: SurfacePainter(radius: 10, color: gray, ringColor: gray),
        ),
      ),
    );
    final Rect box = Offset.zero & const Size(100, 40);
    expect(
      find.byType(CustomPaint),
      paints
        ..rrect(rrect: RRect.fromRectAndRadius(box, const Radius.circular(10)))
        ..drrect(
          outer: RRect.fromRectAndRadius(
            box.inflate(6),
            const Radius.circular(16),
          ),
          inner: RRect.fromRectAndRadius(
            box.inflate(3),
            const Radius.circular(13),
          ),
        ),
    );
  });
}
