// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file spinner_test.dart
// @description Unit tests of OhmyuiSpinner: what screen readers read, the size,
// the color of the icons around it and the slower turns for who reduces the
// motion.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/utils/ring_painter.dart';

import '../harness.dart';

void main() {
  final Finder ring = find.byWidgetPredicate(
    (Widget widget) => widget is CustomPaint && widget.painter is RingPainter,
  );

  testWidgets('should be read with its label or with a loading message', (
    WidgetTester tester,
  ) async {
    for (final (OhmyuiSpinner spinner, String label)
        in const <(OhmyuiSpinner, String)>[
          (OhmyuiSpinner(), 'Loading'),
          (OhmyuiSpinner(semanticLabel: 'Loading exams'), 'Loading exams'),
          (OhmyuiSpinner(label: 'One moment'), 'One moment'),
        ]) {
      await pumpInApp(tester, spinner);
      expect(
        find.semantics.byLabel(label).evaluate().single.role,
        SemanticsRole.status,
      );
    }
    expect(find.text('One moment'), findsOne);
  });

  testWidgets('should have the size of the ring', (WidgetTester tester) async {
    for (final (OhmyuiSpinnerSize size, double box)
        in <(OhmyuiSpinnerSize, double)>[(.xs, 12), (.md, 24), (.xl, 48)]) {
      await pumpInApp(tester, OhmyuiSpinner(size: size));
      expect(tester.getSize(ring), Size.square(box));
    }
  });

  testWidgets('should take the color of the icons around it', (
    WidgetTester tester,
  ) async {
    const Color color = Color(0xFF123456);
    await pumpInApp(
      tester,
      const IconTheme(
        data: IconThemeData(color: color),
        child: OhmyuiSpinner(variant: .current),
      ),
    );
    final RingPainter painter =
        tester.widget<CustomPaint>(ring).painter! as RingPainter;
    expect(painter.accent, color);
  });

  testWidgets('should turn more slowly when the user reduces the motion', (
    WidgetTester tester,
  ) async {
    double turns() => tester
        .widget<RotationTransition>(
          find.ancestor(of: ring, matching: find.byType(RotationTransition)),
        )
        .turns
        .value;
    for (final (bool reducesMotion, double expected) in <(bool, double)>[
      (false, 0.4),
      (true, 300 / 1600),
    ]) {
      await pumpInApp(
        tester,
        OhmyuiSpinner(key: ValueKey<bool>(reducesMotion)),
        reducesMotion: reducesMotion,
      );
      await tester.pump(const Duration(milliseconds: 300));
      expect(turns(), closeTo(expected, 0.01));
    }
  });
}
