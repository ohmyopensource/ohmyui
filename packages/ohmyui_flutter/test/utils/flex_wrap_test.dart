// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file flex_wrap_test.dart
// @description Unit tests of the rows of children that grow: the space that
// they share, the rows, the height and the direction of the text.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/flex_wrap.dart';

import '../harness.dart';

void main() {
  Widget build({bool stretch = false}) => FlexWrap(
    spacing: 8,
    runSpacing: 4,
    stretch: stretch,
    children: const <Widget>[
      SizedBox(key: Key('fixed'), width: 100, height: 20),
      FlexWrapItem(basis: 150, child: SizedBox(key: Key('first'), height: 40)),
      FlexWrapItem(basis: 200, child: SizedBox(key: Key('second'), height: 10)),
    ],
  );

  Rect rectOf(WidgetTester tester, String key) => tester
      .getRect(find.byKey(Key(key)))
      .shift(-tester.getTopLeft(find.byType(FlexWrap)));

  testWidgets('should share the space that is left in each row', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, build());
    expect(rectOf(tester, 'fixed'), const Rect.fromLTWH(0, 10, 100, 20));
    expect(rectOf(tester, 'first'), const Rect.fromLTWH(108, 0, 212, 40));
    expect(rectOf(tester, 'second'), const Rect.fromLTWH(0, 44, 320, 10));
    expect(
      tester.getSize(find.byType(FlexWrap)),
      const Size(containerWidth, 54),
    );
  });

  testWidgets('should make the children as high as their row', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, build(stretch: true));
    expect(rectOf(tester, 'fixed'), const Rect.fromLTWH(0, 0, 100, 40));
  });

  testWidgets('should start from the right where the text does', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Directionality(textDirection: TextDirection.rtl, child: build()),
    );
    expect(rectOf(tester, 'fixed').left, 220);
    expect(rectOf(tester, 'first').left, 0);
  });
}
