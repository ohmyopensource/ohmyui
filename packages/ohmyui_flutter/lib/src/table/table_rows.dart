// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table_rows.dart
// @description Texts of the cells of a table, the next sort of a header, and
// the rows in the order of a sort: numbers and dates by value, texts without
// case and with the numbers inside them by value, and the rows without a value
// at the end.

import 'dart:math' as math;

import '../listbox/listbox.dart' show foldText;
import 'table_column.dart';

/// Text of the cell of a [row], empty when it has no value.
String cellTextOf<T extends Object>(OhmyuiTableColumn<T> column, T row) =>
    column.text?.call(row) ?? '${column.value?.call(row) ?? ''}';

/// Sort after the header of a [column] is pressed: ascending, then descending,
/// then null, the order in which the rows are given.
OhmyuiTableSort? nextSort(OhmyuiTableSort? sort, String column) =>
    sort?.column != column
    ? OhmyuiTableSort(column)
    : sort!.descending
    ? null
    : OhmyuiTableSort(column, descending: true);

/// The [rows] in the order of a [sort], in a new list. Without a sort, or with
/// one by a column that is not there, they keep their order. So do the rows
/// with the same value.
List<T> sortRows<T extends Object>(
  List<T> rows,
  List<OhmyuiTableColumn<T>> columns,
  OhmyuiTableSort? sort,
) {
  final OhmyuiTableColumn<T>? column = columns
      .where((OhmyuiTableColumn<T> column) => column.id == sort?.column)
      .firstOrNull;
  if (sort == null || column == null) return List<T>.of(rows);
  final int sign = sort.descending ? -1 : 1;
  final Comparator<T>? compare = column.compare;
  final List<({int index, T row, Object? value})> sorted =
      <({int index, T row, Object? value})>[
        for (final (int index, T row) in rows.indexed)
          (
            index: index,
            row: row,
            value: compare != null ? null : _sortValueOf(column, row),
          ),
      ]..sort((
        ({int index, T row, Object? value}) a,
        ({int index, T row, Object? value}) b,
      ) {
        final int order = compare != null
            ? sign * compare(a.row, b.row)
            : _compareValues(a.value, b.value, sign);
        return order != 0 ? order : a.index - b.index;
      });
  return <T>[
    for (final ({int index, T row, Object? value}) item in sorted) item.row,
  ];
}

/// Value that sorts a [row], or null when it has none. A text is ready to be
/// compared.
Object? _sortValueOf<T extends Object>(OhmyuiTableColumn<T> column, T row) {
  final Object? value = column.value == null
      ? column.text?.call(row)
      : column.value!(row);
  return switch (value) {
    null || '' => null,
    num() || DateTime() || Duration() => value,
    final bool isOn => isOn ? 1 : 0,
    _ => foldText('$value'),
  };
}

/// Order of two values. The missing ones are last, whatever the [sign] is.
int _compareValues(Object? a, Object? b, int sign) => switch ((a, b)) {
  (null, null) => 0,
  (null, _) => 1,
  (_, null) => -1,
  (final num a, final num b) => sign * a.compareTo(b),
  (final DateTime a, final DateTime b) => sign * a.compareTo(b),
  (final Duration a, final Duration b) => sign * a.compareTo(b),
  _ => sign * compareNaturally('$a', '$b'),
};

final RegExp _part = RegExp(r'\d+|\D+');

/// Order of two texts, with the numbers inside them by value: "room 9" is
/// before "room 10".
int compareNaturally(String a, String b) {
  final List<String> parts = _partsOf(a);
  final List<String> others = _partsOf(b);
  for (int index = 0; index < math.min(parts.length, others.length); index++) {
    final int order = _compareParts(parts[index], others[index]);
    if (order != 0) return order;
  }
  return parts.length - others.length;
}

List<String> _partsOf(String text) => <String>[
  for (final RegExpMatch match in _part.allMatches(text)) match[0]!,
];

int _compareParts(String a, String b) {
  if (!_isNumber(a) || !_isNumber(b)) return a.compareTo(b);
  // A number can have more digits than an integer holds.
  final String digits = _withoutZeros(a);
  final String others = _withoutZeros(b);
  return digits.length != others.length
      ? digits.length - others.length
      : digits.compareTo(others);
}

bool _isNumber(String part) {
  final int first = part.codeUnitAt(0);
  return first >= 0x30 && first <= 0x39;
}

String _withoutZeros(String digits) => digits.replaceFirst(RegExp('^0+'), '');
