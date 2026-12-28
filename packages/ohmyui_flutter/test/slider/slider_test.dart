// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file slider_test.dart
// @description Unit tests of OhmyuiSlider: the tap, the drag, the keyboard, the
// range, the scroll of the page, the direction of the text, the texts and what
// screen readers read.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  late List<double> changes;
  late List<double> ends;
  setUp(() {
    changes = <double>[];
    ends = <double>[];
  });

  Widget slider({double value = 0, String label = ''}) => OhmyuiSlider(
    label: label,
    value: value,
    onChanged: changes.add,
    onChangeEnd: ends.add,
  );

  /// Point of the track, from 0 to 1. The thumb is 20 pixels wide.
  Offset at(WidgetTester tester, double share) {
    final Rect rect = tester.getRect(find.byType(OhmyuiSlider));
    return Offset(
      rect.left + 10 + share * (containerWidth - 20),
      rect.center.dy,
    );
  }

  testWidgets('should move the thumb to a tap', (WidgetTester tester) async {
    await pumpInApp(tester, slider());
    expect(tester.getSize(find.byType(OhmyuiSlider)).height, 48);
    await tester.tapAt(at(tester, 0.5));
    await tester.pumpAndSettle();
    expect(changes, <double>[50]);
    expect(ends, <double>[50]);
  });

  testWidgets('should follow the finger, and tell when it leaves', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, slider());
    await tester.dragFrom(at(tester, 0), const Offset(150, 0));
    await tester.pumpAndSettle();
    expect(changes.last, 50);
    expect(ends, <double>[50]);
  });

  testWidgets('should let the page scroll', (WidgetTester tester) async {
    await pumpInApp(
      tester,
      SizedBox(
        height: 100,
        child: SingleChildScrollView(
          child: Column(
            children: <Widget>[slider(), const SizedBox(height: 500)],
          ),
        ),
      ),
    );
    final double top = tester.getRect(find.byType(OhmyuiSlider)).top;
    await tester.dragFrom(at(tester, 0.5), const Offset(0, -40));
    await tester.pumpAndSettle();
    expect(changes, isEmpty);
    expect(tester.getRect(find.byType(OhmyuiSlider)).top, lessThan(top));
  });

  testWidgets('should move with the keyboard', (WidgetTester tester) async {
    double value = 50;
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          StatefulBuilder(
            builder: (BuildContext context, StateSetter setState) =>
                OhmyuiSlider(
                  value: value,
                  step: 5,
                  onChanged: (double next) => setState(() => value = next),
                  onChangeEnd: ends.add,
                ),
          ),
        ],
      ),
    );
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.pageUp,
      LogicalKeyboardKey.home,
      LogicalKeyboardKey.arrowLeft,
      LogicalKeyboardKey.end,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
    expect(ends, <double>[55, 50, 60, 0, 100]);
  });

  testWidgets('should move the nearest thumb of a range', (
    WidgetTester tester,
  ) async {
    final List<OhmyuiSliderRange> ranges = <OhmyuiSliderRange>[];
    await pumpInApp(
      tester,
      OhmyuiSlider.range(
        semanticLabel: 'Price',
        value: (start: 20, end: 60),
        onChanged: (OhmyuiSliderRange range) {},
        onChangeEnd: ranges.add,
      ),
    );
    await tester.tapAt(at(tester, 0.3));
    await tester.tapAt(at(tester, 0.9));
    // The start stops at the end.
    await tester.dragFrom(at(tester, 0.2), const Offset(180, 0));
    await tester.pumpAndSettle();
    expect(ranges, <OhmyuiSliderRange>[
      (start: 30, end: 60),
      (start: 20, end: 90),
      (start: 60, end: 60),
    ]);
    expect(
      find.semantics.byLabel('Price, Minimum'),
      isSemantics(label: 'Price, Minimum', value: '20', isSlider: true),
    );
    expect(
      find.semantics.byLabel('Price, Maximum'),
      isSemantics(label: 'Price, Maximum', value: '60', isSlider: true),
    );
  });

  testWidgets('should follow the direction of the text', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Directionality(textDirection: TextDirection.rtl, child: slider()),
    );
    await tester.tapAt(at(tester, 0.25));
    await tester.pumpAndSettle();
    expect(changes, <double>[75]);
  });

  testWidgets('should be read and moved by a screen reader', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, slider(value: 40, label: 'Volume'));
    expect(
      find.semantics.byLabel('Volume'),
      isSemantics(
        label: 'Volume',
        value: '40',
        increasedValue: '45',
        decreasedValue: '35',
        isSlider: true,
        isEnabled: true,
        hasIncreaseAction: true,
        hasDecreaseAction: true,
      ),
    );
    tester.semantics.increase(find.semantics.byLabel('Volume'));
    await tester.pumpAndSettle();
    expect(ends, <double>[45]);
  });

  testWidgets('should show the value and the marks', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiSlider(
        value: 2.5,
        max: 5,
        step: 0.5,
        showValue: true,
        marks: const <OhmyuiSliderMark>[
          OhmyuiSliderMark(0, label: 'None'),
          OhmyuiSliderMark(2.5, label: 'Half'),
          OhmyuiSliderMark(9, label: 'Outside'),
        ],
        onChanged: changes.add,
      ),
      locale: const Locale('it'),
    );
    expect(find.text('2,5'), findsOne);
    expect(find.text('Outside'), findsNothing);
    expect(
      tester.getCenter(find.text('Half')).dx,
      closeTo(at(tester, 0.5).dx, 0.01),
    );
    await pumpInApp(
      tester,
      OhmyuiSlider(
        value: 40,
        showValue: true,
        formatValue: (double value) => '${value.round()} €',
        onChanged: changes.add,
      ),
    );
    expect(find.text('40 €'), findsOne);
  });

  testWidgets('should not move when it is disabled', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiSlider(label: 'Volume', value: 40, onChanged: null),
    );
    await tester.tapAt(at(tester, 0.9));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(
      find.semantics.byLabel('Volume'),
      isSemantics(
        label: 'Volume',
        value: '40',
        isEnabled: false,
        hasIncreaseAction: false,
      ),
    );
  });
}
