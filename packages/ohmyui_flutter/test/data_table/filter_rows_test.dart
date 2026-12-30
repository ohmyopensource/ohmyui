// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file filter_rows_test.dart
// @description Unit tests of the search and of the filters of the rows of a
// table.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/data_table/filter_rows.dart';

typedef _Book = ({String title, String author, int year});

const List<_Book> _books = <_Book>[
  (title: 'Perché leggere', author: 'Calvino', year: 1991),
  (title: 'Il nome della rosa', author: 'Eco', year: 1980),
  (title: 'Le città invisibili', author: 'Calvino', year: 1972),
];

final List<OhmyuiTableColumn<_Book>> _columns = <OhmyuiTableColumn<_Book>>[
  OhmyuiTableColumn<_Book>(
    id: 'title',
    label: 'Title',
    value: (_Book book) => book.title,
  ),
  OhmyuiTableColumn<_Book>(
    id: 'year',
    label: 'Year',
    value: (_Book book) => book.year,
    text: (_Book book) => 'Year ${book.year}',
  ),
];

void main() {
  /// Years of the books that pass the filters.
  List<int> years(
    OhmyuiFilterState state, {
    String Function(_Book book)? searchText,
  }) => <int>[
    for (final _Book book in filterRows(
      _books,
      _columns,
      state,
      searchText: searchText,
      filterValue: (_Book book, String key) =>
          key == 'author' ? book.author : null,
    ))
      book.year,
  ];

  test('should keep every row without filters', () {
    expect(years(const OhmyuiFilterState()), <int>[1991, 1980, 1972]);
    expect(
      years(
        const OhmyuiFilterState(
          selects: <String, Object?>{'year': null},
          chips: <String, List<Object>>{'author': <Object>[]},
        ),
      ),
      <int>[1991, 1980, 1972],
    );
  });

  test('should keep the rows with the chosen values', () {
    expect(
      years(const OhmyuiFilterState(selects: <String, Object?>{'year': 1980})),
      <int>[1980],
    );
    // This filter is not a column.
    expect(
      years(
        const OhmyuiFilterState(
          selects: <String, Object?>{'author': 'Calvino'},
        ),
      ),
      <int>[1991, 1972],
    );
    expect(
      years(
        const OhmyuiFilterState(
          selects: <String, Object?>{'author': 'Calvino'},
          chips: <String, List<Object>>{
            'year': <Object>[1980, 1972],
          },
        ),
      ),
      <int>[1972],
    );
  });

  test('should search the texts of the cells without case and accents', () {
    List<int> search(String text) => years(OhmyuiFilterState(search: text));
    expect(search('PERCHE'), <int>[1991]);
    expect(search('citta'), <int>[1972]);
    expect(search('year 19'), <int>[1991, 1980, 1972]);
    expect(search('calvino'), isEmpty);
  });

  test('should search the text of the application', () {
    List<int> search(String text) => years(
      OhmyuiFilterState(search: text),
      searchText: (_Book book) => '${book.title} ${book.author}',
    );
    expect(search('calvino'), <int>[1991, 1972]);
    expect(search('year'), isEmpty);
  });
}
