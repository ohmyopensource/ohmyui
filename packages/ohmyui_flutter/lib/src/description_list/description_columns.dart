// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file description_columns.dart
// @description Columns of a description list in a grid: the ones that fit the
// width, and the pairs of each row.

import 'dart:math' as math;

/// Columns that fit a [width], up to [most]. A column is at least 12 times as
/// wide as the size of the text.
int fittingColumns(
  double width, {
  required int most,
  required double gap,
  required double fontSize,
}) {
  final int fitting = (width + gap) ~/ (12 * fontSize + gap);
  return math.max(1, math.min(fitting, most));
}

/// Pairs of each row of a grid, each with the columns that it takes. A pair
/// that does not fit in what is left of a row starts a new one.
List<List<({int index, int span})>> descriptionRows(
  List<int> spans,
  int columns,
) {
  final List<List<({int index, int span})>> rows =
      <List<({int index, int span})>>[];
  int left = 0;
  for (final (int index, int wanted) in spans.indexed) {
    final int span = math.max(1, math.min(wanted, columns));
    if (span > left) {
      rows.add(<({int index, int span})>[]);
      left = columns;
    }
    rows.last.add((index: index, span: span));
    left -= span;
  }
  return rows;
}
