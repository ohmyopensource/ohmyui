// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file description_columns_test.dart
// @description Unit tests of the columns of a description list in a grid, and
// of the pairs in each row.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/description_list/description_columns.dart';

void main() {
  test('should have the columns that fit, at least one', () {
    int columnsIn(double width, {int most = 3}) =>
        fittingColumns(width, most: most, gap: 20, fontSize: 10);
    expect(columnsIn(50), 1);
    expect(columnsIn(259), 1);
    expect(columnsIn(260), 2);
    expect(columnsIn(1000), 3);
    expect(columnsIn(1000, most: 1), 1);
  });

  test('should start a row for a pair that does not fit', () {
    expect(descriptionRows(<int>[1, 2, 1, 1, 9], 2), <Object>[
      <Object>[(index: 0, span: 1)],
      <Object>[(index: 1, span: 2)],
      <Object>[(index: 2, span: 1), (index: 3, span: 1)],
      <Object>[(index: 4, span: 2)],
    ]);
    expect(descriptionRows(<int>[], 2), isEmpty);
  });
}
