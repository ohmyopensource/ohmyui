// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file filter_rows.dart
// @description Rows of a table that pass a search and the filters.

import '../filter/filter.dart';
import '../listbox/listbox.dart' show foldText;
import '../table/table_column.dart';
import '../table/table_rows.dart';

/// Value of a row for the filter with a key that is not the one of a column.
typedef FilterValue<T extends Object> = Object? Function(T row, String key);

/// The [rows] that pass the search and every filter of a [state], in their
/// order.
///
/// A filter compares its values with the ones of the column with the same key,
/// or with the ones of [filterValue] when there is no such column. The search,
/// without case and accents, is in the texts of the cells, or in the one of
/// [searchText].
List<T> filterRows<T extends Object>(
  List<T> rows,
  List<OhmyuiTableColumn<T>> columns,
  OhmyuiFilterState state, {
  String Function(T row)? searchText,
  FilterValue<T>? filterValue,
}) {
  final Map<String, Set<Object>> chosen = <String, Set<Object>>{
    for (final MapEntry<String, Object?>(:String key, :Object? value)
        in state.selects.entries)
      key: <Object>{?value},
    for (final MapEntry<String, List<Object>>(
          :String key,
          value: List<Object> values,
        )
        in state.chips.entries)
      key: <Object>{...values},
  }..removeWhere((String key, Set<Object> values) => values.isEmpty);
  final Map<String, OhmyuiTableColumn<T>> byId = <String, OhmyuiTableColumn<T>>{
    for (final OhmyuiTableColumn<T> column in columns) column.id: column,
  };
  final String term = foldText(state.search);

  bool passes(T row, String key) {
    final Object? Function(T row)? value = byId[key]?.value;
    return chosen[key]!.contains(
      value != null ? value(row) : filterValue?.call(row, key),
    );
  }

  bool isFound(T row) => searchText != null
      ? foldText(searchText(row)).contains(term)
      : columns.any(
          (OhmyuiTableColumn<T> column) =>
              foldText(cellTextOf(column, row)).contains(term),
        );

  return <T>[
    for (final T row in rows)
      if (chosen.keys.every((String key) => passes(row, key)) &&
          (term == '' || isFound(row)))
        row,
  ];
}
