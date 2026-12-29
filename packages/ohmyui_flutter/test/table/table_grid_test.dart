// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table_grid_test.dart
// @description Unit tests of the widths of the columns of a table.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/table/table_grid.dart';

void main() {
  /// Widths of two columns with a text, and of one with a width.
  List<double> widthsIn(double width) => fitColumns(
    width,
    columns: const <TableGridColumn>[
      (width: null, grows: true),
      (width: null, grows: true),
      (width: 40, grows: false),
    ],
    smallest: const <double>[50, 20, 0],
    largest: const <double>[100, 100, 0],
  );

  test('should be as wide as the content without a limit', () {
    expect(widthsIn(double.infinity), <double>[100, 100, 40]);
  });

  test('should share the space that is left', () {
    expect(widthsIn(300), <double>[130, 130, 40]);
  });

  test('should shrink the texts, down to their smallest width', () {
    expect(widthsIn(175), <double>[75, 60, 40]);
    expect(widthsIn(80), <double>[50, 20, 40]);
  });

  test('should fill the table also when every column has a width', () {
    expect(
      fitColumns(
        200,
        columns: const <TableGridColumn>[
          (width: 40, grows: false),
          (width: 60, grows: false),
        ],
        smallest: const <double>[0, 0],
        largest: const <double>[0, 0],
      ),
      <double>[80, 120],
    );
  });
}
