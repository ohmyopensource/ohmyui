// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table_column.dart
// @description Column of OhmyuiTable, with the values of its cells, and sort of
// the rows by a column.

import 'package:flutter/widgets.dart';

/// Side of the cells where the content of an [OhmyuiTableColumn] is.
enum OhmyuiTableColumnAlign {
  /// At the start: on the left where the text goes from left to right.
  start,

  /// In the center.
  center,

  /// At the end, as for numbers.
  end,
}

/// Column of an `OhmyuiTable` whose rows are of type [T].
@immutable
class OhmyuiTableColumn<T extends Object> {
  /// Creates a column.
  const OhmyuiTableColumn({
    required this.id,
    required this.label,
    this.value,
    this.text,
    this.builder,
    this.compare,
    this.sortable = false,
    this.align = OhmyuiTableColumnAlign.start,
    this.width,
    this.labelHidden = false,
  });

  /// Key of the column, for the sort.
  final String id;

  /// Header of the column.
  final String label;

  /// Value of a cell: what the cell shows, and what sorts the rows. Numbers and
  /// dates are sorted by value, other values by their text.
  final Object? Function(T row)? value;

  /// Text of a cell, in place of its [value], such as a date in words.
  final String Function(T row)? text;

  /// Widget of a cell, in place of its text. A widget that measures the space
  /// around it, such as a [LayoutBuilder], needs a column with a [width].
  final Widget Function(BuildContext context, T row)? builder;

  /// Order of two rows, in place of the one of their values.
  final Comparator<T>? compare;

  /// Whether the header sorts the rows.
  final bool sortable;

  /// Side of the cells where the content is.
  final OhmyuiTableColumnAlign align;

  /// Width in pixels, with the space around the content. When null, the column
  /// is as wide as its content, and it grows to fill the table.
  final double? width;

  /// Whether only screen readers read the [label], as for a column of buttons.
  final bool labelHidden;
}

/// Column that sorts the rows of an `OhmyuiTable`.
@immutable
class OhmyuiTableSort {
  /// Creates the sort by a column.
  const OhmyuiTableSort(this.column, {this.descending = false});

  /// [OhmyuiTableColumn.id] of the column.
  final String column;

  /// Whether the rows go from the last value to the first one.
  final bool descending;

  @override
  bool operator ==(Object other) =>
      other is OhmyuiTableSort &&
      column == other.column &&
      descending == other.descending;

  @override
  int get hashCode => Object.hash(column, descending);
}
