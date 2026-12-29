// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file data_table.dart
// @description OhmyuiDataTable: a table with a search, filters and pages, which
// filters, sorts and splits the rows by itself, in eight colors and three
// sizes.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../empty_state/empty_state.dart';
import '../filter/filter.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../pagination/pages.dart';
import '../pagination/pagination.dart';
import '../table/table.dart';
import '../table/table_column.dart';
import '../table/table_rows.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/fill_width.dart';
import 'filter_rows.dart';

/// Table with a search, filters and pages.
///
/// The application gives all the rows. The table keeps what the user searches,
/// the sort and the page: a header with [OhmyuiTableColumn.sortable] sorts all
/// the rows, not only the ones of the page. The application keeps the
/// selection.
///
/// A filter has the key of a column, and the options have the values of its
/// cells. A filter with another key needs [filterValue].
///
/// ```dart
/// OhmyuiDataTable<Exam>(
///   caption: 'Exams',
///   columns: <OhmyuiTableColumn<Exam>>[
///     OhmyuiTableColumn<Exam>(
///       id: 'student',
///       label: 'Student',
///       value: (Exam exam) => exam.student,
///       sortable: true,
///     ),
///     OhmyuiTableColumn<Exam>(
///       id: 'course',
///       label: 'Course',
///       value: (Exam exam) => exam.course,
///     ),
///   ],
///   rows: exams,
///   selects: <OhmyuiFilterSelect>[
///     OhmyuiFilterSelect(
///       key: 'course',
///       label: 'Course',
///       options: <OhmyuiFilterOption>[
///         for (final String course in courses)
///           OhmyuiFilterOption(value: course, label: course),
///       ],
///     ),
///   ],
/// )
/// ```
class OhmyuiDataTable<T extends Object> extends StatefulWidget {
  /// Creates a table.
  const OhmyuiDataTable({
    super.key,
    required this.columns,
    required this.rows,
    this.rowKey,
    this.rowLabel,
    this.caption = '',
    this.semanticLabel = '',
    this.searchable = true,
    this.searchPlaceholder = '',
    this.searchText,
    this.selects = const <OhmyuiFilterSelect>[],
    this.chips = const <OhmyuiFilterChips>[],
    this.filterValue,
    this.initialFilters = const OhmyuiFilterState(),
    this.initialSort,
    this.pageSize = 10,
    this.pageSizeOptions = const <int>[10, 25, 50, 100],
    this.selection = const <Object>{},
    this.loading = false,
    this.loadingRows = 5,
    this.empty,
    this.variant = OhmyuiTableVariant.primary,
    this.size = OhmyuiTableSize.md,
    this.striped = false,
    this.maxHeight,
    this.stackBelow = 640,
    this.onFiltersChanged,
    this.onSortChanged,
    this.onPageChanged,
    this.onPageSizeChanged,
    this.onSelectionChanged,
  }) : assert(pageSize > 0, 'A page has at least one row.');

  /// Columns, in order.
  final List<OhmyuiTableColumn<T>> columns;

  /// All the rows, in the order that they have without a sort.
  final List<T> rows;

  /// Key of a row, different for each one, for the selection. When null, the
  /// row itself.
  final Object Function(T row)? rowKey;

  /// Name of a row in the label of its checkbox. When null, the text of its
  /// first cell.
  final String Function(T row)? rowLabel;

  /// Title above the filters.
  final String caption;

  /// Name of the table that screen readers read, also in the names of the
  /// filters and of the pages. When empty, the [caption], or the one of the
  /// language.
  final String semanticLabel;

  /// Whether there is a search field.
  final bool searchable;

  /// Text of the empty search field. When empty, "Search…" in the language of
  /// the application.
  final String searchPlaceholder;

  /// Text of a row where the search looks. When null, the texts of its cells.
  final String Function(T row)? searchText;

  /// Filters with one choice, in order.
  final List<OhmyuiFilterSelect> selects;

  /// Filters with chips, in order.
  final List<OhmyuiFilterChips> chips;

  /// Value of a row for a filter whose key is not the one of a column.
  final Object? Function(T row, String key)? filterValue;

  /// Search and filters at the start.
  final OhmyuiFilterState initialFilters;

  /// Sort at the start.
  final OhmyuiTableSort? initialSort;

  /// Rows of a page at the start.
  final int pageSize;

  /// Numbers of rows of a page to choose from.
  final List<int> pageSizeOptions;

  /// Keys of the selected rows, of any page.
  final Set<Object> selection;

  /// Whether the rows are loading.
  final bool loading;

  /// Rows that shimmer while the table is [loading].
  final int loadingRows;

  /// Widget in place of the rows when the application gives none, such as an
  /// [OhmyuiEmptyState]. When null, a message in the language of the
  /// application, which has another one when no row passes the filters.
  final Widget? empty;

  /// Color of the filters, of the selected rows, of the current page and of the
  /// focus. The filters and the pages have no gray, and take the primary color.
  final OhmyuiTableVariant variant;

  /// Size of the texts, of the fields and of the cells.
  final OhmyuiTableSize size;

  /// Whether every other row has a background.
  final bool striped;

  /// Height in pixels after which the rows of a page scroll under the headers.
  /// The cards have no limit.
  final double? maxHeight;

  /// Width in pixels below which each row is a card. With 0, never.
  final double stackBelow;

  /// Called with the search and the filters when the user changes them.
  final ValueChanged<OhmyuiFilterState>? onFiltersChanged;

  /// Called with the new sort when the user presses a header, or with null when
  /// the sort is removed.
  final ValueChanged<OhmyuiTableSort?>? onSortChanged;

  /// Called with the page that the user goes to, from 1.
  final ValueChanged<int>? onPageChanged;

  /// Called with the number of rows of a page that the user chooses.
  final ValueChanged<int>? onPageSizeChanged;

  /// Called with the keys of the selected rows when the user changes them. When
  /// null, the rows have no checkboxes.
  final ValueChanged<Set<Object>>? onSelectionChanged;

  @override
  State<OhmyuiDataTable<T>> createState() => _OhmyuiDataTableState<T>();
}

class _OhmyuiDataTableState<T extends Object>
    extends State<OhmyuiDataTable<T>> {
  late OhmyuiFilterState _filters = widget.initialFilters;
  late OhmyuiTableSort? _sort = widget.initialSort;
  late int _pageSize = widget.pageSize;
  int _page = 1;

  /// Whether the user has changed the filters: screen readers then read how
  /// many rows are left.
  bool _hasSearched = false;

  @override
  void didUpdateWidget(OhmyuiDataTable<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.pageSize != oldWidget.pageSize) _pageSize = widget.pageSize;
  }

  void _filter(OhmyuiFilterState filters) {
    setState(() {
      _filters = filters;
      _page = 1;
      _hasSearched = true;
    });
    widget.onFiltersChanged?.call(filters);
  }

  void _sortBy(OhmyuiTableSort? sort) {
    setState(() => _sort = sort);
    widget.onSortChanged?.call(sort);
  }

  void _goTo(int page) {
    setState(() => _page = page);
    widget.onPageChanged?.call(page);
  }

  void _changePageSize(int pageSize) {
    setState(() => _pageSize = pageSize);
    widget.onPageSizeChanged?.call(pageSize);
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiMessages messages = OhmyuiI18n.of(context);
    final OhmyuiDataTableMessages texts = messages.dataTable;
    final String name = widget.semanticLabel != ''
        ? widget.semanticLabel
        : widget.caption != ''
        ? widget.caption
        : messages.table.label;
    final List<T> rows = widget.loading
        ? <T>[]
        : filterRows(
            widget.rows,
            widget.columns,
            _filters,
            searchText: widget.searchText,
            filterValue: widget.filterValue,
          );
    final int page = math.min(_page, pageCount(rows.length, _pageSize));

    return FillWidth(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: OhmyuiTokens.spacing4,
        children: <Widget>[
          // It is in the names of the parts for screen readers.
          if (widget.caption != '')
            ExcludeSemantics(child: _caption(OhmyuiTheme.of(context))),
          if (widget.searchable ||
              widget.selects.isNotEmpty ||
              widget.chips.isNotEmpty)
            _filterBar(_withName(texts.filterLabel, name)),
          Semantics(
            container: true,
            explicitChildNodes: true,
            liveRegion: _hasSearched,
            label: _hasSearched && !widget.loading
                ? _resultsOf(texts, rows.length)
                : '',
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: OhmyuiTokens.spacing4,
              children: <Widget>[
                _table(texts, name, rows, page),
                if (rows.isNotEmpty)
                  OhmyuiPagination(
                    totalItems: rows.length,
                    pageSize: _pageSize,
                    currentPage: page,
                    pageSizeOptions: widget.pageSizeOptions,
                    variant: OhmyuiPaginationVariant.values.byName(_accent),
                    size: OhmyuiPaginationSize.values.byName(widget.size.name),
                    semanticLabel: _withName(texts.pagesLabel, name),
                    onPageChanged: _goTo,
                    onPageSizeChanged: _changePageSize,
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  /// Color of the filters and of the pages, which have no gray.
  String get _accent => widget.variant == OhmyuiTableVariant.neutral
      ? OhmyuiTableVariant.primary.name
      : widget.variant.name;

  static String _withName(String text, String name) =>
      interpolate(text, <String, Object>{'name': name});

  static String _resultsOf(OhmyuiDataTableMessages texts, int count) =>
      count == 1
      ? texts.resultsOne
      : interpolate(texts.results, <String, Object>{'count': count});

  Widget _caption(OhmyuiThemeData theme) => Text(
    widget.caption,
    style: TextStyle(
      color: theme.colors.textDefault,
      fontFamily: theme.headingFontFamily,
      fontSize: switch (widget.size) {
        OhmyuiTableSize.sm => OhmyuiTokens.fontSizeMd,
        OhmyuiTableSize.md => OhmyuiTokens.fontSizeLg,
        OhmyuiTableSize.lg => OhmyuiTokens.fontSizeXl,
      },
      fontWeight: OhmyuiTokens.fontWeightSemibold,
      height: OhmyuiTokens.fontLineHeightSnug,
      leadingDistribution: TextLeadingDistribution.even,
    ),
  );

  Widget _filterBar(String label) => OhmyuiFilter(
    selects: widget.selects,
    chips: widget.chips,
    searchable: widget.searchable,
    searchPlaceholder: widget.searchPlaceholder,
    variant: OhmyuiFilterVariant.values.byName(_accent),
    size: OhmyuiFilterSize.values.byName(widget.size.name),
    initialState: widget.initialFilters,
    live: true,
    semanticLabel: label,
    onChanged: _filter,
  );

  Widget _table(
    OhmyuiDataTableMessages texts,
    String name,
    List<T> rows,
    int page,
  ) {
    final int start = (page - 1) * _pageSize;
    return OhmyuiTable<T>(
      columns: widget.columns,
      rows: sortRows(
        rows,
        widget.columns,
        _sort,
      ).sublist(start, math.min(start + _pageSize, rows.length)),
      rowKey: widget.rowKey,
      rowLabel: widget.rowLabel,
      semanticLabel: name,
      sort: _sort,
      manualSort: true,
      selection: widget.selection,
      loading: widget.loading,
      loadingRows: widget.loadingRows,
      empty: widget.rows.isEmpty
          ? widget.empty
          : OhmyuiEmptyState(
              icon: const Icon(OhmyuiIcons.searchX),
              title: texts.noResultsTitle,
              description: texts.noResultsDescription,
              size: OhmyuiEmptyStateSize.sm,
              variant: OhmyuiEmptyStateVariant.values.byName(
                widget.variant.name,
              ),
            ),
      variant: widget.variant,
      size: widget.size,
      striped: widget.striped,
      maxHeight: widget.maxHeight,
      stackBelow: widget.stackBelow,
      onSortChanged: _sortBy,
      onSelectionChanged: widget.onSelectionChanged,
    );
  }
}
