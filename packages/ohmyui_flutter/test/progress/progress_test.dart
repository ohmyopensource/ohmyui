// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file progress_test.dart
// @description Unit tests of OhmyuiProgress: the part that is done, the texts,
// what screen readers read, a task without a value and the size.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/utils/ring_painter.dart';

import '../harness.dart';

void main() {
  double? fillOf(WidgetTester tester) => tester
      .widget<FractionallySizedBox>(find.byType(FractionallySizedBox))
      .widthFactor;

  testWidgets('should show the part that is done', (WidgetTester tester) async {
    for (final (double value, double max, double share)
        in <(double, double, double)>[
          (3, 12, 0.25),
          (20, 10, 1),
          (-5, 10, 0),
          (5, 0, 0),
        ]) {
      await pumpInApp(tester, OhmyuiProgress(value: value, max: max));
      await tester.pumpAndSettle();
      expect(fillOf(tester), share);
    }
  });

  testWidgets('should show the label and the percentage', (
    WidgetTester tester,
  ) async {
    for (final OhmyuiProgressShape shape in OhmyuiProgressShape.values) {
      await pumpInApp(
        tester,
        OhmyuiProgress(
          label: 'Upload',
          value: 1,
          max: 3,
          shape: shape,
          showValue: true,
        ),
      );
      expect(find.text('Upload'), findsOne);
      expect(find.text('33%'), findsOne);
    }
  });

  testWidgets('should be read with its value', (WidgetTester tester) async {
    await pumpInApp(tester, const OhmyuiProgress(value: 42));
    expect(
      find.semantics.byLabel('Progress'),
      isSemantics(label: 'Progress', value: '42%'),
    );
    expect(
      find.semantics.byLabel('Progress').evaluate().single.role,
      SemanticsRole.progressBar,
    );
    await pumpInApp(
      tester,
      const OhmyuiProgress(
        label: 'Upload',
        value: 3,
        max: 10,
        valueText: '3 of 10 files',
      ),
    );
    expect(
      find.semantics.byLabel('Upload'),
      isSemantics(label: 'Upload', value: '3 of 10 files'),
    );
  });

  testWidgets('should move without a value', (WidgetTester tester) async {
    await pumpInApp(tester, const OhmyuiProgress(value: null, showValue: true));
    expect(find.textContaining('%'), findsNothing);
    expect(
      find.semantics.byLabel('Progress').evaluate().single.role,
      SemanticsRole.loadingSpinner,
    );
    double left() => tester
        .getTopLeft(
          find.descendant(
            of: find.byType(SlideTransition),
            matching: find.byType(DecoratedBox),
          ),
        )
        .dx;
    await tester.pump(const Duration(milliseconds: 300));
    final double before = left();
    await tester.pump(const Duration(milliseconds: 300));
    expect(left(), greaterThan(before));
  });

  testWidgets('should have the size of its shape', (WidgetTester tester) async {
    await pumpInApp(tester, const OhmyuiProgress(value: 5, size: .lg));
    expect(
      tester.getSize(find.byType(ClipRRect)),
      const Size(containerWidth, 12),
    );
    await pumpInApp(
      tester,
      const OhmyuiProgress(value: 5, shape: .circle, size: .sm),
    );
    final Finder ring = find.byWidgetPredicate(
      (Widget widget) => widget is CustomPaint && widget.painter is RingPainter,
    );
    // The ring has a small space around it.
    expect(tester.getSize(ring).width, closeTo(40 - 2 * 40 / 48, 0.01));
  });
}
