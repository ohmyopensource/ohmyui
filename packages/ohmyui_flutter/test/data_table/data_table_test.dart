// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file data_table_test.dart
// @description Unit tests of OhmyuiDataTable: the pages, the search and the
// filters, the sort of all the rows, the selection on more pages, the rows that
// load, the messages without rows, and what screen readers read.

import 'dart:ui' show SemanticsRole;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/table/table_sort_button.dart';

import '../harness.dart';

enum _Kind { novel, essay }

typedef _Book = ({int id, String title, String author, _Kind kind});

const List<String> _authors = <String>['Calvino', 'Eco', 'Ginzburg', 'Levi'];

/// Twelve books; the fifth one has a title of its own.
final List<_Book> _books = <_Book>[
  for (int id = 1; id <= 12; id++)
    (
      id: id,
      title: id == 5 ? 'Perché leggere' : 'Book ${'$id'.padLeft(2, '0')}',
      author: _authors[(id - 1) % 4],
      kind: id % 5 == 0 ? _Kind.essay : _Kind.novel,
    ),
];

final List<OhmyuiTableColumn<_Book>> _columns = <OhmyuiTableColumn<_Book>>[
  OhmyuiTableColumn<_Book>(
    id: 'title',
    label: 'Title',
    value: (_Book book) => book.title,
    sortable: true,
  ),
  OhmyuiTableColumn<_Book>(
    id: 'author',
    label: 'Author',
    value: (_Book book) => book.author,
  ),
];

const List<OhmyuiFilterSelect> _selects = <OhmyuiFilterSelect>[
  OhmyuiFilterSelect(
    key: 'author',
    label: 'Written by',
    placeholder: 'Anyone',
    options: <OhmyuiFilterOption>[
      OhmyuiFilterOption(value: 'Calvino', label: 'Italo Calvino'),
      OhmyuiFilterOption(value: 'Eco', label: 'Umberto Eco'),
    ],
  ),
];

const List<OhmyuiFilterChips> _chips = <OhmyuiFilterChips>[
  OhmyuiFilterChips(
    key: 'kind',
    label: 'Kind',
    options: <OhmyuiFilterOption>[
      OhmyuiFilterOption(value: _Kind.novel, label: 'Novels'),
      OhmyuiFilterOption(value: _Kind.essay, label: 'Essays'),
    ],
  ),
];

/// Application that keeps the selected rows, and writes what happens in
/// [events].
class _App extends StatefulWidget {
  const _App({
    this.rows,
    this.searchable = true,
    this.hasFilters = false,
    this.searchText,
    this.selection,
    this.loading = false,
    this.empty,
    this.variant = OhmyuiTableVariant.primary,
    this.events,
  });

  final List<_Book>? rows;
  final bool searchable;
  final bool hasFilters;
  final String Function(_Book book)? searchText;
  final Set<Object>? selection;
  final bool loading;
  final Widget? empty;
  final OhmyuiTableVariant variant;
  final List<String>? events;

  @override
  State<_App> createState() => _AppState();
}

class _AppState extends State<_App> {
  late Set<Object>? selection = widget.selection;

  void _add(String event) => widget.events?.add(event);

  @override
  Widget build(BuildContext context) => OhmyuiDataTable<_Book>(
    caption: 'Books',
    columns: _columns,
    rows: widget.rows ?? _books,
    rowKey: (_Book book) => book.id,
    searchable: widget.searchable,
    searchText: widget.searchText,
    selects: widget.hasFilters ? _selects : const <OhmyuiFilterSelect>[],
    chips: widget.hasFilters ? _chips : const <OhmyuiFilterChips>[],
    filterValue: (_Book book, String key) => book.kind,
    pageSize: 5,
    pageSizeOptions: const <int>[5, 10],
    selection: selection ?? const <Object>{},
    loading: widget.loading,
    loadingRows: 2,
    empty: widget.empty,
    variant: widget.variant,
    stackBelow: 0,
    onFiltersChanged: (OhmyuiFilterState state) =>
        _add('search ${state.search}'),
    onSortChanged: (OhmyuiTableSort? sort) =>
        _add('sort ${sort?.column} ${sort?.descending}'),
    onPageChanged: (int page) => _add('page $page'),
    onPageSizeChanged: (int size) => _add('size $size'),
    onSelectionChanged: selection == null
        ? null
        : (Set<Object> next) => setState(() => selection = next),
  );
}

void main() {
  late List<String> events;
  setUp(() => events = <String>[]);

  /// Shows a table on a screen where all of it is in sight.
  Future<void> pumpTable(WidgetTester tester, Widget table, {Locale? locale}) {
    tester.view
      ..physicalSize = const Size(800, 1600)
      ..devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    return pumpInApp(tester, table, locale: locale);
  }

  Future<void> tap(WidgetTester tester, FinderBase<Element> finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  /// Writes in the search field, and waits for the pause.
  Future<void> search(WidgetTester tester, String text) async {
    await tester.enterText(find.byType(EditableText), text);
    await tester.pump(const Duration(milliseconds: 400));
    await tester.pump();
  }

  /// Titles of the rows shown, from the first one.
  List<String> titlesIn(WidgetTester tester) {
    final Set<String> titles = <String>{
      for (final _Book book in _books) book.title,
    };
    return <String>[
      for (final Text text in tester.widgetList<Text>(find.byType(Text)))
        if (titles.contains(text.data)) text.data!,
    ];
  }

  testWidgets('should move between the pages and change their size', (
    WidgetTester tester,
  ) async {
    await pumpTable(tester, _App(events: events));
    expect(titlesIn(tester), <String>[
      'Book 01',
      'Book 02',
      'Book 03',
      'Book 04',
      'Perché leggere',
    ]);
    await tap(tester, find.text('3'));
    expect(titlesIn(tester), <String>['Book 11', 'Book 12']);
    await tap(tester, find.text('5'));
    await tap(tester, find.text('10'));
    expect(titlesIn(tester), hasLength(10));
    expect(events, <String>['page 3', 'size 10', 'page 1']);
    // Fewer rows can leave the page without any.
    await tap(tester, find.text('2'));
    await pumpTable(tester, _App(rows: _books.sublist(0, 3), events: events));
    expect(titlesIn(tester), hasLength(3));
  });

  testWidgets('should search the texts of the cells', (
    WidgetTester tester,
  ) async {
    await pumpTable(tester, _App(events: events));
    await search(tester, 'PERCHE');
    expect(titlesIn(tester), <String>['Perché leggere']);
    expect(events, <String>['search PERCHE']);
    expect(find.semantics.byLabel('1 result'), isSemantics(isLiveRegion: true));
    await search(tester, 'levi');
    expect(titlesIn(tester), <String>['Book 04', 'Book 08', 'Book 12']);
    expect(find.semantics.byLabel('3 results'), findsOne);
  });

  testWidgets('should search the text of the application', (
    WidgetTester tester,
  ) async {
    await pumpTable(tester, _App(searchText: (_Book book) => book.title));
    await search(tester, 'levi');
    expect(titlesIn(tester), isEmpty);
    await search(tester, 'book 1');
    expect(titlesIn(tester), <String>['Book 10', 'Book 11', 'Book 12']);
  });

  testWidgets('should apply the filters from the first page', (
    WidgetTester tester,
  ) async {
    await pumpTable(tester, const _App(hasFilters: true));
    await tap(tester, find.text('2'));
    expect(titlesIn(tester).first, 'Book 06');
    await tap(tester, find.text('Anyone'));
    await tap(tester, find.text('Umberto Eco'));
    expect(titlesIn(tester), <String>['Book 02', 'Book 06', 'Book 10']);
    // This filter is not a column.
    await tap(tester, find.text('Essays'));
    expect(titlesIn(tester), <String>['Book 10']);
  });

  testWidgets('should sort every row, not only the ones of the page', (
    WidgetTester tester,
  ) async {
    await pumpTable(tester, _App(events: events));
    await tap(tester, find.byType(TableSortButton));
    await tap(tester, find.byType(TableSortButton));
    expect(titlesIn(tester).take(2), <String>['Perché leggere', 'Book 12']);
    expect(events, <String>['sort title false', 'sort title true']);
  });

  testWidgets('should keep the selection on the other pages', (
    WidgetTester tester,
  ) async {
    await pumpTable(tester, const _App(selection: <Object>{2}));
    await tap(tester, find.text('2'));
    // The first checkbox is the one of the header.
    await tap(tester, find.byType(OhmyuiCheckbox).at(1));
    expect(tester.state<_AppState>(find.byType(_App)).selection, <Object>{
      2,
      6,
    });
  });

  testWidgets('should say when there are no rows, or none is left', (
    WidgetTester tester,
  ) async {
    await pumpTable(tester, const _App(empty: Text('No book yet')));
    await search(tester, 'nothing');
    expect(find.text('No results'), findsOne);
    expect(find.text('Try other words or clear the filters.'), findsOne);
    expect(find.text('No book yet'), findsNothing);
    expect(find.byType(OhmyuiPagination), findsNothing);
    await pumpTable(
      tester,
      const _App(rows: <_Book>[], empty: Text('No book yet')),
    );
    expect(find.text('No results'), findsNothing);
    expect(find.text('No book yet'), findsOne);
  });

  testWidgets('should hide the filters not used, and the pages on loading', (
    WidgetTester tester,
  ) async {
    await pumpTable(tester, const _App(searchable: false));
    expect(find.byType(OhmyuiFilter), findsNothing);
    expect(find.byType(OhmyuiPagination), findsOne);
    await pumpTable(tester, const _App(searchable: false, loading: true));
    expect(find.byType(OhmyuiPagination), findsNothing);
    expect(titlesIn(tester), isEmpty);
  });

  testWidgets('should give its name to the filters and to the pages', (
    WidgetTester tester,
  ) async {
    SemanticsRole roleOf(String label) =>
        find.semantics.byLabel(label).evaluate().single.role;

    await pumpTable(tester, const _App(variant: OhmyuiTableVariant.neutral));
    expect(roleOf('Search in Books'), SemanticsRole.form);
    expect(roleOf('Books'), SemanticsRole.table);
    expect(roleOf('Pages of Books'), SemanticsRole.navigation);
    expect(
      tester.widget<OhmyuiFilter>(find.byType(OhmyuiFilter)).variant,
      OhmyuiFilterVariant.primary,
    );
    await pumpTable(tester, const _App(), locale: const Locale('it'));
    expect(roleOf('Cerca in Books'), SemanticsRole.form);
    expect(roleOf('Pagine di Books'), SemanticsRole.navigation);
  });
}
