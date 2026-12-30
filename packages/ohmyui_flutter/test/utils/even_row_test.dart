// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file even_row_test.dart
// @description Unit tests of the row that its children share: equal parts, a
// content wider than its part, a content wider than the row, and the direction
// of the text.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/even_row.dart';

void main() {
  /// Left edge and width of the children of a row, by the width of their
  /// content.
  Future<List<(double, double)>> layOut(
    WidgetTester tester,
    List<double> contents, {
    TextDirection direction = TextDirection.ltr,
  }) async {
    await tester.pumpWidget(
      Directionality(
        textDirection: direction,
        child: UnconstrainedBox(
          alignment: Alignment.topLeft,
          child: ConstrainedBox(
            constraints: const BoxConstraints(minWidth: 310),
            child: EvenRow(
              spacing: 5,
              children: <Widget>[
                for (final double width in contents)
                  SizedBox(width: width, height: 10),
              ],
            ),
          ),
        ),
      ),
    );
    return <(double, double)>[
      for (final Element child in find.byType(SizedBox).evaluate())
        (
          tester.getTopLeft(find.byWidget(child.widget)).dx,
          tester.getSize(find.byWidget(child.widget)).width,
        ),
    ];
  }

  testWidgets('should give the children the same width', (
    WidgetTester tester,
  ) async {
    expect(await layOut(tester, <double>[10, 20, 30]), <(double, double)>[
      (0, 100),
      (105, 100),
      (210, 100),
    ]);
  });

  testWidgets('should not make a child narrower than its content', (
    WidgetTester tester,
  ) async {
    expect(await layOut(tester, <double>[10, 200, 30]), <(double, double)>[
      (0, 50),
      (55, 200),
      (260, 50),
    ]);
  });

  testWidgets('should become wider than the container with its content', (
    WidgetTester tester,
  ) async {
    expect(await layOut(tester, <double>[200, 200]), <(double, double)>[
      (0, 200),
      (205, 200),
    ]);
  });

  testWidgets('should follow the direction of the text', (
    WidgetTester tester,
  ) async {
    expect(
      await layOut(tester, <double>[10, 20], direction: TextDirection.rtl),
      <(double, double)>[(157.5, 152.5), (0, 152.5)],
    );
  });
}
