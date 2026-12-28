// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file rating_test.dart
// @description Unit tests of OhmyuiRating: the tap, the drag, half values, the
// keyboard, the texts and what screen readers read.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<String> _labels = <String>[
  'Poor',
  'Fair',
  'Good',
  'Great',
  'Excellent',
];

void main() {
  late List<double?> changes;
  setUp(() => changes = <double?>[]);

  /// Rating that keeps its value, as an application does.
  Widget rating({
    double? value,
    bool allowHalf = false,
    bool clearable = true,
    List<String> labels = const <String>[],
    bool showValue = false,
  }) => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) => OhmyuiRating(
      value: value,
      allowHalf: allowHalf,
      clearable: clearable,
      labels: labels,
      showValue: showValue,
      onChanged: (double? next) {
        changes.add(next);
        setState(() => value = next);
      },
    ),
  );

  /// Center of an icon, which is 24 pixels wide with a gap of 4.
  Offset iconAt(WidgetTester tester, int index) {
    final Rect rect = tester.getRect(find.byType(OhmyuiRating));
    return Offset(rect.left + index * 28 + 12, rect.center.dy);
  }

  testWidgets('should choose the pressed icon, and clear it', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, rating());
    expect(tester.getSize(find.byType(OhmyuiRating)).height, 48);
    await tester.tapAt(iconAt(tester, 2));
    await tester.pumpAndSettle();
    await tester.tapAt(iconAt(tester, 4));
    await tester.pumpAndSettle();
    await tester.tapAt(iconAt(tester, 4));
    await tester.pumpAndSettle();
    expect(changes, <double?>[3, 5, null]);
  });

  testWidgets('should keep a value that cannot be cleared', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, rating(value: 3, clearable: false));
    await tester.tapAt(iconAt(tester, 2));
    await tester.pumpAndSettle();
    expect(changes, isEmpty);
  });

  testWidgets('should choose half of an icon', (WidgetTester tester) async {
    await pumpInApp(tester, rating(allowHalf: true));
    await tester.tapAt(iconAt(tester, 2) - const Offset(6, 0));
    await tester.pumpAndSettle();
    await tester.tapAt(iconAt(tester, 2) + const Offset(6, 0));
    await tester.pumpAndSettle();
    expect(changes, <double>[2.5, 3]);
  });

  testWidgets('should follow the finger, and change when it leaves', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, rating(labels: _labels));
    final TestGesture finger = await tester.startGesture(iconAt(tester, 0));
    await finger.moveBy(const Offset(28, 0));
    await finger.moveBy(const Offset(56, 0));
    await tester.pumpAndSettle();
    expect(find.text('Great'), findsOne);
    expect(changes, isEmpty);
    await finger.up();
    await tester.pumpAndSettle();
    expect(changes, <double>[4]);
  });

  testWidgets('should change with the keyboard', (WidgetTester tester) async {
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          rating(),
        ],
      ),
    );
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowUp,
      LogicalKeyboardKey.arrowLeft,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.end,
      LogicalKeyboardKey.space,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
    expect(changes, <double?>[1, 2, 1, 5, null]);
  });

  testWidgets('should show the number and the text of the value', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      rating(value: 2.5, labels: _labels, showValue: true),
      locale: const Locale('it'),
    );
    expect(find.text('2,5'), findsOne);
    expect(find.text('Good'), findsOne);
  });

  testWidgets('should be read and changed by a screen reader', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, rating(value: 1, labels: _labels));
    expect(
      find.semantics.byLabel('Rating'),
      isSemantics(
        label: 'Rating',
        value: '1 star, Poor',
        increasedValue: '2 stars, Fair',
        decreasedValue: 'Not rated',
        isSlider: true,
        hasIncreaseAction: true,
        hasDecreaseAction: true,
      ),
    );
    tester.semantics.increase(find.semantics.byLabel('Rating'));
    await tester.pumpAndSettle();
    expect(changes, <double>[2]);
  });

  testWidgets('should be an image when it cannot change', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiRating.readOnly(value: 4.5));
    expect(
      find.semantics.byLabel('Rated 4.5 out of 5'),
      isSemantics(label: 'Rated 4.5 out of 5', isImage: true),
    );
    await pumpInApp(tester, const OhmyuiRating(value: 4, onChanged: null));
    await tester.tapAt(iconAt(tester, 0));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(
      find.semantics.byLabel('Rating'),
      isSemantics(label: 'Rating', isSlider: true, isEnabled: false),
    );
  });
}
