// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table_rows_test.dart
// @description Unit tests of the rows of a table: the text of a cell, the next
// sort of a header, and the order of texts, numbers, dates, missing values and
// compared rows.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/table/table_rows.dart';

typedef _Course = ({String name, int? credits, DateTime exam});

final List<_Course> _courses = <_Course>[
  (name: 'Room 10', credits: 6, exam: DateTime(2026, 6)),
  (name: 'room 9', credits: null, exam: DateTime(2026, 1, 20)),
  (name: 'École', credits: 12, exam: DateTime(2026, 2, 3)),
  (name: 'Economics', credits: 9, exam: DateTime(2025, 12, 9)),
];

final List<OhmyuiTableColumn<_Course>> _columns = <OhmyuiTableColumn<_Course>>[
  OhmyuiTableColumn<_Course>(
    id: 'name',
    label: 'Name',
    value: (_Course course) => course.name,
  ),
  OhmyuiTableColumn<_Course>(
    id: 'credits',
    label: 'Credits',
    value: (_Course course) => course.credits,
  ),
  OhmyuiTableColumn<_Course>(
    id: 'exam',
    label: 'Exam',
    value: (_Course course) => course.exam,
    text: (_Course course) => 'In ${course.exam.year}',
  ),
  OhmyuiTableColumn<_Course>(
    id: 'length',
    label: 'Length',
    compare: (_Course a, _Course b) => a.name.length - b.name.length,
  ),
];

/// Names of the courses in the order of a sort.
List<String> _namesBy(String column, {bool descending = false}) => <String>[
  for (final _Course course in sortRows(
    _courses,
    _columns,
    OhmyuiTableSort(column, descending: descending),
  ))
    course.name,
];

void main() {
  test('should write the text of a cell', () {
    expect(cellTextOf(_columns[1], _courses.first), '6');
    expect(cellTextOf(_columns[1], _courses[1]), '');
    expect(cellTextOf(_columns[2], _courses.first), 'In 2026');
    expect(cellTextOf(_columns[3], _courses.first), '');
  });

  test('should go from ascending to descending to no sort', () {
    const OhmyuiTableSort ascending = OhmyuiTableSort('name');
    const OhmyuiTableSort descending = OhmyuiTableSort(
      'name',
      descending: true,
    );
    expect(nextSort(null, 'name'), ascending);
    expect(nextSort(ascending, 'name'), descending);
    expect(nextSort(descending, 'name'), isNull);
    expect(nextSort(descending, 'credits'), const OhmyuiTableSort('credits'));
  });

  test('should sort texts without case and with their numbers by value', () {
    expect(_namesBy('name'), <String>[
      'École',
      'Economics',
      'room 9',
      'Room 10',
    ]);
    expect(_namesBy('name', descending: true).first, 'Room 10');
  });

  test('should keep the rows without a value at the end', () {
    expect(_namesBy('credits'), <String>[
      'Room 10',
      'Economics',
      'École',
      'room 9',
    ]);
    expect(_namesBy('credits', descending: true), <String>[
      'École',
      'Economics',
      'Room 10',
      'room 9',
    ]);
  });

  test('should sort dates by time, and rows with a comparison', () {
    expect(_namesBy('exam'), <String>[
      'Economics',
      'room 9',
      'École',
      'Room 10',
    ]);
    expect(_namesBy('length'), <String>[
      'École',
      'room 9',
      'Room 10',
      'Economics',
    ]);
  });

  test('should keep the order without a sort, and of the same values', () {
    final List<_Course> rows = sortRows(_courses, _columns, null);
    expect(rows, _courses);
    expect(identical(rows, _courses), isFalse);
    expect(_namesBy('missing'), <String>[
      for (final _Course course in _courses) course.name,
    ]);
    final List<OhmyuiTableColumn<_Course>> same = <OhmyuiTableColumn<_Course>>[
      OhmyuiTableColumn<_Course>(id: 'a', label: 'A', value: (_) => 1),
    ];
    for (final bool descending in <bool>[false, true]) {
      expect(
        sortRows(_courses, same, OhmyuiTableSort('a', descending: descending)),
        _courses,
      );
    }
  });

  test('should compare numbers of any length', () {
    expect(compareNaturally('a2', 'a10'), isNegative);
    expect(compareNaturally('a002', 'a2'), 0);
    expect(compareNaturally('a', 'a1'), isNegative);
    expect(
      compareNaturally('90000000000000000000', '100000000000000000000'),
      isNegative,
    );
  });
}
