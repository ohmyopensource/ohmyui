// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file divider_test.dart
// @description Unit tests of OhmyuiDivider: the length and the thickness of the
// line, the place of the label and what screen readers read.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  Size sizeOf(WidgetTester tester) =>
      tester.getSize(find.byType(OhmyuiDivider));

  testWidgets('should be as long as its container', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[OhmyuiDivider(size: .md, spacing: .sm)],
      ),
    );
    expect(sizeOf(tester), const Size(containerWidth, 20));
    await pumpInApp(
      tester,
      const SizedBox(
        height: 50,
        child: Row(
          children: <Widget>[
            OhmyuiDivider(orientation: Axis.vertical, spacing: .none),
          ],
        ),
      ),
    );
    expect(sizeOf(tester), const Size(1, 50));
  });

  testWidgets('should be as high as the row that is around it', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            SizedBox(width: 10, height: 70),
            OhmyuiDivider(orientation: Axis.vertical, appearance: .dotted),
          ],
        ),
      ),
    );
    expect(sizeOf(tester), const Size(33, 70));
  });

  testWidgets('should put the label along the line', (
    WidgetTester tester,
  ) async {
    Future<Rect> labelAt(OhmyuiDividerLabelPosition position) async {
      await pumpInApp(
        tester,
        OhmyuiDivider(
          label: 'or',
          labelPosition: position,
          appearance: .dashed,
        ),
      );
      final Offset origin = tester.getTopLeft(find.byType(OhmyuiDivider));
      return tester.getRect(find.text('or')).shift(-origin);
    }

    expect((await labelAt(.start)).left, 36);
    expect((await labelAt(.center)).center.dx, containerWidth / 2);
    expect((await labelAt(.end)).right, containerWidth - 36);
    expect(find.semantics.byLabel('or'), findsOne);
  });

  testWidgets('should break a label longer than the line', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiDivider(label: 'word ' * 40));
    expect(tester.takeException(), isNull);
    expect(sizeOf(tester).height, greaterThan(60));
  });
}
