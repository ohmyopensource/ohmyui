// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file shrink_column_test.dart
// @description Unit tests of the column whose children are as wide as the widest
// one.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/shrink_column.dart';

void main() {
  testWidgets('should be as wide as the widest child', (
    WidgetTester tester,
  ) async {
    const Key first = ValueKey<String>('first');
    const Key last = ValueKey<String>('last');
    await tester.pumpWidget(
      Directionality(
        textDirection: TextDirection.ltr,
        child: Center(
          child: ShrinkColumn(
            spacing: 10,
            children: <Widget>[
              const SizedBox(key: first, width: 50, height: 20),
              // It has no intrinsic width.
              LayoutBuilder(
                builder: (BuildContext context, BoxConstraints constraints) =>
                    const SizedBox(width: 120, height: 30),
              ),
              const SizedBox(key: last, height: 5),
            ],
          ),
        ),
      ),
    );
    expect(
      tester.getSize(find.byType(ShrinkColumn)),
      const Size(120, 20 + 30 + 5 + 2 * 10),
    );
    expect(tester.getSize(find.byKey(first)), const Size(120, 20));
    expect(tester.getSize(find.byKey(last)), const Size(120, 5));
    expect(
      tester.getTopLeft(find.byKey(last)) -
          tester.getTopLeft(find.byKey(first)),
      const Offset(0, 70),
    );
  });
}
