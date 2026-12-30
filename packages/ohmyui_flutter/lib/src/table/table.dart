// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table.dart
// @description OhmyuiTable: rows of data in columns, with headers that sort
// them and stay in sight, checkboxes to select them, rows that load and an
// empty state, in eight colors and three sizes. In a narrow space each row is a
// card.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import '../checkbox/checkbox.dart';
import '../empty_state/empty_state.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../skeleton/skeleton.dart';
import '../skeleton/skeleton_status.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/fill_width.dart';
import '../utils/keyboard_scroll.dart';
import '../utils/neutral_set.dart';
import '../utils/selection.dart';
import '../utils/touch_target.dart';
import 'table_column.dart';
import 'table_grid.dart';
import 'table_rows.dart';
import 'table_sort_button.dart';

/// Color of the selected rows, of the checkboxes and of the focus of an
/// [OhmyuiTable].
enum OhmyuiTableVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// Gray.
  neutral,
}

/// Size of the texts and of the cells of an [OhmyuiTable].
enum OhmyuiTableSize {
  /// Text of 13 pixels.
  sm,

  /// Text of 15 pixels.
  md,

  /// Text of 17 pixels.
  lg,
}

/// Rows of data in columns.
///
/// Where the table is narrower than [stackBelow], such as on a phone, each row
/// is a card with the labels of its values. The application keeps the sort and
/// the selection.
///
/// ```dart
/// OhmyuiTable<Exam>(
///   caption: 'Exams',
///   columns: <OhmyuiTableColumn<Exam>>[
///     OhmyuiTableColumn<Exam>(
///       id: 'name',
///       label: 'Name',
///       value: (Exam exam) => exam.name,
///       sortable: true,
///     ),
///     OhmyuiTableColumn<Exam>(
///       id: 'credits',
///       label: 'Credits',
///       value: (Exam exam) => exam.credits,
///       sortable: true,
///       align: .end,
///     ),
///   ],
///   rows: exams,
///   sort: sort,
///   onSortChanged: (OhmyuiTableSort? next) => setState(() => sort = next),
/// )
/// ```
class OhmyuiTable<T extends Object> extends StatefulWidget {
  /// Creates a table.
  const OhmyuiTable({
    super.key,
    required this.columns,
    required this.rows,
    this.rowKey,
    this.rowLabel,
    this.caption = '',
    this.semanticLabel = '',
    this.sort,
    this.manualSort = false,
    this.selection = const <Object>{},
    this.loading = false,
    this.loadingRows = 5,
    this.empty,
    this.variant = OhmyuiTableVariant.primary,
    this.size = OhmyuiTableSize.md,
    this.striped = false,
    this.maxHeight,
    this.stackBelow = 640,
    this.onSortChanged,
    this.onSelectionChanged,
  }) : assert(loadingRows > 0, 'A table that loads has at least one row.');

  /// Columns, in order.
  final List<OhmyuiTableColumn<T>> columns;

  /// Rows, in the order that they have without a [sort].
  final List<T> rows;

  /// Key of a row, different for each one, for the selection. When null, the
  /// row itself.
  final Object Function(T row)? rowKey;

  /// Name of a row in the label of its checkbox. When null, the text of its
  /// first cell.
  final String Function(T row)? rowLabel;

  /// Title above the table.
  final String caption;

  /// Name of the table that screen readers read. When empty, the [caption], or
  /// the one of the language.
  final String semanticLabel;

  /// Column that sorts the rows, and its direction. When null, the rows keep
  /// their order.
  final OhmyuiTableSort? sort;

  /// Whether the application sorts the rows, such as on a server. The headers
  /// then only call [onSortChanged].
  final bool manualSort;

  /// Keys of the selected rows.
  final Set<Object> selection;

  /// Whether the rows are loading.
  final bool loading;

  /// Rows that shimmer while the table is [loading].
  final int loadingRows;

  /// Widget in place of the rows when there are none, such as an
  /// [OhmyuiEmptyState]. When null, a message in the language of the
  /// application.
  final Widget? empty;

  /// Color of the selected rows, of the checkboxes and of the focus.
  final OhmyuiTableVariant variant;

  /// Size of the texts and of the cells.
  final OhmyuiTableSize size;

  /// Whether every other row has a background.
  final bool striped;

  /// Height in pixels after which the rows scroll under the headers. The cards
  /// have no limit.
  final double? maxHeight;

  /// Width in pixels below which each row is a card. With 0, never.
  final double stackBelow;

  /// Called with the new sort when the user presses a header, or with null when
  /// the sort is removed. When null, the headers are not buttons.
  final ValueChanged<OhmyuiTableSort?>? onSortChanged;

  /// Called with the keys of the selected rows when the user changes them. When
  /// null, the rows have no checkboxes.
  final ValueChanged<Set<Object>>? onSelectionChanged;

  @override
  State<OhmyuiTable<T>> createState() => _OhmyuiTableState<T>();
}

class _OhmyuiTableState<T extends Object> extends State<OhmyuiTable<T>> {
  static const double _frameWidth = 1.5;
  static const double _lineWidth = OhmyuiTokens.borderWidthXs;

  /// Side of the box of a small checkbox.
  static const double _checkboxSize = OhmyuiTokens.spacing4;

  /// Column whose header the user pressed last.
  String? _pressedColumn;

  bool get _isSelectable => widget.onSelectionChanged != null;

  Object _keyOf(T row) => widget.rowKey?.call(row) ?? row;

  bool _isSorting(OhmyuiTableColumn<T> column) =>
      column.sortable && widget.onSortChanged != null;

  void _sortBy(OhmyuiTableColumn<T> column) {
    setState(() => _pressedColumn = column.id);
    widget.onSortChanged!(nextSort(widget.sort, column.id));
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiTableMessages texts = OhmyuiI18n.of(context).table;
    final List<T> rows = widget.loading
        ? <T>[]
        : widget.manualSort
        ? widget.rows
        : sortRows(widget.rows, widget.columns, widget.sort);
    return DefaultTextStyle.merge(
      style: TextStyle(
        color: theme.colors.textDefault,
        fontFamily: theme.bodyFontFamily,
        fontSize: _metrics.fontSize,
        height: OhmyuiTokens.fontLineHeightNormal,
        leadingDistribution: TextLeadingDistribution.even,
      ),
      child: FillWidth(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            // It is the name of the table for screen readers.
            if (widget.caption != '')
              ExcludeSemantics(
                child: Text(
                  widget.caption,
                  style: TextStyle(
                    fontFamily: theme.headingFontFamily,
                    fontSize: _metrics.caption,
                    fontWeight: OhmyuiTokens.fontWeightSemibold,
                    height: OhmyuiTokens.fontLineHeightSnug,
                  ),
                ),
              ),
            LayoutBuilder(
              builder: (BuildContext context, BoxConstraints constraints) =>
                  constraints.maxWidth < widget.stackBelow
                  ? _cards(theme, texts, rows, constraints.maxWidth)
                  : _frame(theme, texts, rows, constraints.maxWidth),
            ),
          ],
        ),
      ),
    );
  }

  String _nameOf(OhmyuiTableMessages texts) => widget.semanticLabel != ''
      ? widget.semanticLabel
      : widget.caption != ''
      ? widget.caption
      : texts.label;

  // Rows in columns.

  Widget _frame(
    OhmyuiThemeData theme,
    OhmyuiTableMessages texts,
    List<T> rows,
    double width,
  ) {
    const double border = _frameWidth;
    final double? maxHeight = widget.maxHeight;
    final bool isEmpty = !widget.loading && rows.isEmpty;
    return KeyboardScroll(
      radius: OhmyuiTokens.radiusMd,
      ringColor: _colorOf(theme.colors).focus,
      builder:
          (
            BuildContext context,
            ScrollController horizontal,
            ScrollController vertical,
          ) {
            final Widget grid = SingleChildScrollView(
              controller: horizontal,
              scrollDirection: Axis.horizontal,
              child: _grid(theme, texts, rows, width - 2 * border, vertical),
            );
            final Widget content = !isEmpty
                ? grid
                : Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: <Widget>[grid, _empty(texts)],
                  );
            return CustomPaint(
              painter: SurfacePainter(
                radius: OhmyuiTokens.radiusMd,
                color: _surfaceOf(theme),
                borderColor: theme.colors.borderDefault,
                borderWidth: border,
                shadows: OhmyuiTokens.shadowSm,
              ),
              child: Padding(
                padding: const EdgeInsets.all(border),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(
                    OhmyuiTokens.radiusMd - border,
                  ),
                  child: maxHeight == null
                      ? content
                      : ConstrainedBox(
                          constraints: BoxConstraints(
                            maxHeight: math.max(0, maxHeight - 2 * border),
                          ),
                          child: SingleChildScrollView(
                            controller: vertical,
                            child: content,
                          ),
                        ),
                ),
              ),
            );
          },
    );
  }

  Widget _grid(
    OhmyuiThemeData theme,
    OhmyuiTableMessages texts,
    List<T> rows,
    double width,
    ScrollController vertical,
  ) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.table,
      label: _nameOf(texts),
      value: widget.loading ? texts.loading : null,
      liveRegion: widget.loading ? true : null,
      child: TableGrid(
        columns: <TableGridColumn>[
          if (_isSelectable) (width: null, grows: false),
          for (final OhmyuiTableColumn<T> column in widget.columns)
            (width: column.width, grows: column.width == null),
        ],
        width: width,
        scroll: vertical,
        children: <Widget>[
          _headerRow(theme, texts, rows),
          if (widget.loading)
            for (int index = 0; index < widget.loadingRows; index++)
              ExcludeSemantics(
                child: _rowBox(
                  theme,
                  index,
                  isLast: index == widget.loadingRows - 1,
                  cells: <Widget>[
                    if (_isSelectable) _selectCell(_loadingBox()),
                    for (final OhmyuiTableColumn<T> column in widget.columns)
                      _cell(column, _loadingBar(index)),
                  ],
                ),
              )
          else
            for (final (int index, T row) in rows.indexed)
              _row(theme, texts, index, row, isLast: index == rows.length - 1),
        ],
      ),
    );
  }

  Widget _headerRow(
    OhmyuiThemeData theme,
    OhmyuiTableMessages texts,
    List<T> rows,
  ) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.row,
      child: CustomPaint(
        painter: _RowPainter(
          color: theme.colors.neutral.shade50,
          lineColor: theme.colors.borderDefault,
          lineWidth: _frameWidth,
          direction: Directionality.of(context),
        ),
        child: DefaultTextStyle.merge(
          style: _headerStyle(theme),
          child: TableCells(
            wraps: false,
            bottom: _frameWidth,
            children: <Widget>[
              if (_isSelectable)
                Semantics(
                  container: true,
                  explicitChildNodes: true,
                  role: SemanticsRole.columnHeader,
                  child: _selectCell(_selectAll(texts, rows)),
                ),
              for (final OhmyuiTableColumn<T> column in widget.columns)
                _header(theme, texts, column),
            ],
          ),
        ),
      ),
    );
  }

  TextStyle _headerStyle(OhmyuiThemeData theme) => TextStyle(
    fontFamily: theme.headingFontFamily,
    fontWeight: OhmyuiTokens.fontWeightSemibold,
  );

  Widget _header(
    OhmyuiThemeData theme,
    OhmyuiTableMessages texts,
    OhmyuiTableColumn<T> column,
  ) {
    final double font = _metrics.fontSize;
    if (!_isSorting(column)) {
      return Semantics(
        container: true,
        role: SemanticsRole.columnHeader,
        label: column.labelHidden ? column.label : null,
        child: _cell(
          column,
          column.labelHidden
              ? const SizedBox.shrink()
              : Text(column.label, softWrap: false),
        ),
      );
    }
    // The button has its own space around the text.
    final double line =
        MediaQuery.textScalerOf(context).scale(font) *
        OhmyuiTokens.fontLineHeightNormal;
    final double button = math.max(
      touchTargetSize,
      line + 2 * TableSortButton.paddingY * font,
    );
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.columnHeader,
      child: Padding(
        padding: EdgeInsets.symmetric(
          vertical: math.max(0, _metrics.paddingY - (button - line) / 2),
          horizontal: _metrics.paddingX - TableSortButton.paddingX * font,
        ),
        child: Align(
          alignment: _alignmentOf(column),
          heightFactor: 1,
          child: _sortButton(theme, texts, column),
        ),
      ),
    );
  }

  Widget _row(
    OhmyuiThemeData theme,
    OhmyuiTableMessages texts,
    int index,
    T row, {
    required bool isLast,
  }) {
    final Object key = _keyOf(row);
    final bool isSelected = _isSelectable && widget.selection.contains(key);
    final List<Widget> cells = <Widget>[
      if (_isSelectable)
        Semantics(
          container: true,
          explicitChildNodes: true,
          role: SemanticsRole.cell,
          child: _selectCell(_selectRow(texts, row, key)),
        ),
      for (final OhmyuiTableColumn<T> column in widget.columns)
        Semantics(
          container: true,
          role: SemanticsRole.cell,
          child: _cell(column, _valueOf(column, row, _textAlignOf(column))),
        ),
    ];
    return Semantics(
      key: ValueKey<Object>(key),
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.row,
      selected: _isSelectable ? isSelected : null,
      child: _Hoverable(
        builder: (BuildContext context, bool isHovered) => _rowBox(
          theme,
          index,
          isSelected: isSelected,
          isHovered: isHovered,
          isLast: isLast,
          cells: cells,
        ),
      ),
    );
  }

  /// Cells on the background of their row, with a line below them.
  Widget _rowBox(
    OhmyuiThemeData theme,
    int index, {
    bool isSelected = false,
    bool isHovered = false,
    required bool isLast,
    required List<Widget> cells,
  }) {
    final double line = isLast ? 0 : _lineWidth;
    return CustomPaint(
      painter: _RowPainter(
        color: _rowColorOf(
          theme,
          index,
          isSelected: isSelected,
          isHovered: isHovered,
        ),
        lineColor: theme.colors.borderDefault,
        lineWidth: line,
        accentColor: isSelected ? _colorOf(theme.colors).strong : null,
        direction: Directionality.of(context),
      ),
      child: TableCells(bottom: line, children: cells),
    );
  }

  /// The content of a cell with the space around it.
  Widget _cell(OhmyuiTableColumn<T> column, Widget child) => Padding(
    padding: EdgeInsets.symmetric(
      vertical: _metrics.paddingY,
      horizontal: _metrics.paddingX,
    ),
    child: Align(
      alignment: _alignmentOf(column),
      heightFactor: 1,
      child: child,
    ),
  );

  /// A checkbox with the space around it, where the area for the fingers does
  /// not already take it.
  Widget _selectCell(Widget child) => Padding(
    padding: EdgeInsetsDirectional.only(
      start: math.max(0, _metrics.paddingX - _touchSpace),
      top: math.max(0, _metrics.paddingY - _touchSpace),
      bottom: math.max(0, _metrics.paddingY - _touchSpace),
    ),
    child: Align(
      alignment: AlignmentDirectional.centerStart,
      heightFactor: 1,
      child: child,
    ),
  );

  /// Space of the area for the fingers on each side of a checkbox.
  double get _touchSpace => math.max(0, (touchTargetSize - _checkboxSize) / 2);

  // Rows on cards.

  Widget _cards(
    OhmyuiThemeData theme,
    OhmyuiTableMessages texts,
    List<T> rows,
    double width,
  ) {
    final double font = _metrics.fontSize;
    final double inside = width - 2 * (_metrics.paddingX + _frameWidth);
    final double labelWidth = math.max(6 * font, 0.35 * inside);
    final List<Widget> controls = <Widget>[
      if (_isSelectable) _selectAll(texts, rows),
      for (final OhmyuiTableColumn<T> column in widget.columns)
        if (_isSorting(column)) _sortButton(theme, texts, column),
    ];
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OhmyuiTokens.spacing3,
      children: <Widget>[
        if (controls.isNotEmpty)
          DefaultTextStyle.merge(
            style: _headerStyle(theme),
            child: Wrap(
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: OhmyuiTokens.spacing4,
              runSpacing: OhmyuiTokens.spacing2,
              children: controls,
            ),
          ),
        if (widget.loading)
          SkeletonStatus(
            label: texts.loading,
            child: _cardList(<Widget>[
              for (int index = 0; index < widget.loadingRows; index++)
                _cardBox(
                  theme,
                  index,
                  checkbox: _isSelectable ? _loadingBox() : null,
                  cells: <Widget>[
                    for (final OhmyuiTableColumn<T> column in widget.columns)
                      _labeled(
                        theme,
                        column,
                        labelWidth,
                        _loadingBar(index),
                        isSelected: false,
                      ),
                  ],
                ),
            ]),
          )
        else if (rows.isEmpty)
          _empty(texts)
        else
          Semantics(
            container: true,
            explicitChildNodes: true,
            role: SemanticsRole.list,
            label: _nameOf(texts),
            child: _cardList(<Widget>[
              for (final (int index, T row) in rows.indexed)
                _card(theme, texts, index, row, labelWidth),
            ]),
          ),
      ],
    );
  }

  Widget _cardList(List<Widget> cards) => Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.stretch,
    spacing: OhmyuiTokens.spacing3,
    children: cards,
  );

  Widget _card(
    OhmyuiThemeData theme,
    OhmyuiTableMessages texts,
    int index,
    T row,
    double labelWidth,
  ) {
    final Object key = _keyOf(row);
    final bool isSelected = _isSelectable && widget.selection.contains(key);
    final Widget? checkbox = _isSelectable ? _selectRow(texts, row, key) : null;
    final List<Widget> cells = <Widget>[
      for (final OhmyuiTableColumn<T> column in widget.columns)
        _labeledValue(theme, column, row, labelWidth, isSelected: isSelected),
    ];
    return Semantics(
      key: ValueKey<Object>(key),
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.listItem,
      selected: _isSelectable ? isSelected : null,
      child: _Hoverable(
        builder: (BuildContext context, bool isHovered) => _cardBox(
          theme,
          index,
          isSelected: isSelected,
          isHovered: isHovered,
          checkbox: checkbox,
          cells: cells,
        ),
      ),
    );
  }

  Widget _cardBox(
    OhmyuiThemeData theme,
    int index, {
    bool isSelected = false,
    bool isHovered = false,
    required Widget? checkbox,
    required List<Widget> cells,
  }) {
    final double padding = _metrics.paddingX + _frameWidth;
    const double gap = OhmyuiTokens.spacing2;
    final double touch = checkbox == null ? 0 : _touchSpace;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        color: _rowColorOf(
          theme,
          index,
          isSelected: isSelected,
          isHovered: isHovered,
        ),
        borderColor: isSelected
            ? _colorOf(theme.colors).strong
            : theme.colors.borderDefault,
        borderWidth: _frameWidth,
        shadows: OhmyuiTokens.shadowSm,
      ),
      child: Padding(
        padding: EdgeInsets.only(
          top: math.max(_frameWidth, padding - touch),
          bottom: padding,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            if (checkbox != null)
              Padding(
                padding: EdgeInsetsDirectional.only(
                  start: math.max(0, padding - touch),
                  bottom: math.max(0, gap - touch),
                ),
                child: checkbox,
              ),
            Padding(
              padding: EdgeInsets.symmetric(horizontal: padding),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: gap,
                children: cells,
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// A value beside the label of its column, which screen readers read
  /// together.
  Widget _labeledValue(
    OhmyuiThemeData theme,
    OhmyuiTableColumn<T> column,
    T row,
    double labelWidth, {
    required bool isSelected,
  }) {
    final Widget cell = _labeled(
      theme,
      column,
      labelWidth,
      _valueOf(column, row, TextAlign.start),
      isSelected: isSelected,
    );
    if (column.builder != null) return Semantics(container: true, child: cell);
    final String text = cellTextOf(column, row);
    return Semantics(
      container: true,
      excludeSemantics: true,
      label: text == '' ? column.label : '${column.label}: $text',
      child: cell,
    );
  }

  Widget _labeled(
    OhmyuiThemeData theme,
    OhmyuiTableColumn<T> column,
    double labelWidth,
    Widget value, {
    required bool isSelected,
  }) => Row(
    crossAxisAlignment: CrossAxisAlignment.start,
    spacing: OhmyuiTokens.spacing3,
    children: <Widget>[
      SizedBox(
        width: labelWidth,
        child: Text(
          column.label,
          style: _headerStyle(theme).copyWith(
            // The labels keep their contrast on the color of a selected row.
            color: isSelected
                ? theme.colors.textDefault
                : theme.colors.textSubtle,
          ),
        ),
      ),
      Expanded(
        child: Align(
          alignment: AlignmentDirectional.centerStart,
          heightFactor: 1,
          child: value,
        ),
      ),
    ],
  );

  // Parts of both.

  Widget _valueOf(OhmyuiTableColumn<T> column, T row, TextAlign align) =>
      column.builder?.call(context, row) ??
      Text(
        cellTextOf(column, row),
        textAlign: align,
        style: column.align == OhmyuiTableColumnAlign.end
            ? const TextStyle(
                fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
              )
            : null,
      );

  Widget _sortButton(
    OhmyuiThemeData theme,
    OhmyuiTableMessages texts,
    OhmyuiTableColumn<T> column,
  ) {
    final OhmyuiTableSort? sort = widget.sort;
    final bool isSorted = sort?.column == column.id;
    return TableSortButton(
      label: column.label,
      isDescending: isSorted ? sort!.descending : null,
      status: isSorted
          ? interpolate(
              sort!.descending ? texts.sortedDescending : texts.sortedAscending,
              <String, Object>{'column': column.label},
            )
          : sort == null && _pressedColumn == column.id
          ? texts.notSorted
          : '',
      color: _colorOf(theme.colors),
      fontSize: _metrics.fontSize,
      iconSize: _metrics.icon,
      alignment: _alignmentOf(column),
      onPressed: widget.loading ? null : () => _sortBy(column),
    );
  }

  Widget _selectAll(OhmyuiTableMessages texts, List<T> rows) {
    final Set<Object> keys = rows.map(_keyOf).toSet();
    final bool hasAll = keys.isNotEmpty && widget.selection.containsAll(keys);
    return _checkbox(
      label: texts.selectAll,
      checked: hasAll,
      indeterminate: !hasAll && keys.any(widget.selection.contains),
      onPressed: keys.isEmpty
          ? null
          : () => widget.onSelectionChanged!(
              toggleAllKeys(widget.selection, keys),
            ),
    );
  }

  Widget _selectRow(OhmyuiTableMessages texts, T row, Object key) {
    final String name =
        widget.rowLabel?.call(row) ??
        (widget.columns.isEmpty ? '' : cellTextOf(widget.columns.first, row));
    return _checkbox(
      label: interpolate(texts.selectRow, <String, Object>{'name': name}),
      checked: widget.selection.contains(key),
      onPressed: () =>
          widget.onSelectionChanged!(toggleKey(widget.selection, key)),
    );
  }

  Widget _checkbox({
    required String label,
    required bool checked,
    bool indeterminate = false,
    required VoidCallback? onPressed,
  }) => OhmyuiCheckbox(
    semanticLabel: label,
    size: OhmyuiCheckboxSize.sm,
    variant: OhmyuiCheckboxVariant.values.byName(widget.variant.name),
    checked: checked,
    indeterminate: indeterminate,
    onChanged: onPressed == null ? null : (bool checked) => onPressed(),
  );

  Widget _loadingBar(int index) => OhmyuiSkeleton(
    widthFactor: const <double>[0.7, 0.55, 0.85][index % 3],
    height: 0.75 * _metrics.fontSize,
    rounded: OhmyuiSkeletonRounded.full,
  );

  /// Shape of a checkbox, as large as its area.
  Widget _loadingBox() => Padding(
    padding: EdgeInsets.all(_touchSpace),
    child: const OhmyuiSkeleton(
      variant: OhmyuiSkeletonVariant.rect,
      width: _checkboxSize,
      height: _checkboxSize,
      rounded: OhmyuiSkeletonRounded.sm,
    ),
  );

  Widget _empty(OhmyuiTableMessages texts) => Padding(
    padding: const EdgeInsets.all(OhmyuiTokens.spacing2),
    child:
        widget.empty ??
        OhmyuiEmptyState(
          title: texts.emptyTitle,
          description: texts.emptyDescription,
          size: OhmyuiEmptyStateSize.sm,
          variant: OhmyuiEmptyStateVariant.values.byName(widget.variant.name),
        ),
  );

  AlignmentGeometry _alignmentOf(OhmyuiTableColumn<T> column) =>
      switch (column.align) {
        OhmyuiTableColumnAlign.start => AlignmentDirectional.centerStart,
        OhmyuiTableColumnAlign.center => Alignment.center,
        OhmyuiTableColumnAlign.end => AlignmentDirectional.centerEnd,
      };

  TextAlign _textAlignOf(OhmyuiTableColumn<T> column) => switch (column.align) {
    OhmyuiTableColumnAlign.start => TextAlign.start,
    OhmyuiTableColumnAlign.center => TextAlign.center,
    OhmyuiTableColumnAlign.end => TextAlign.end,
  };

  Color _surfaceOf(OhmyuiThemeData theme) => theme.isDark
      ? theme.colors.neutral.shade100
      : theme.colors.neutral.shade0;

  Color _rowColorOf(
    OhmyuiThemeData theme,
    int index, {
    required bool isSelected,
    required bool isHovered,
  }) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final Color light = _colorOf(theme.colors).light;
    final Color color = isSelected
        ? Color.alphaBlend(
            light.withValues(alpha: theme.isDark ? 0.28 : 0.24),
            _surfaceOf(theme),
          )
        : !widget.striped || index.isEven
        ? _surfaceOf(theme)
        : theme.isDark
        ? neutral.shade200
        : neutral.shade50;
    // The mouse adds its color, so it shows on the selected rows too.
    return !isHovered
        ? color
        : Color.alphaBlend(
            light.withValues(alpha: theme.isDark ? 0.14 : 0.1),
            color,
          );
  }

  ({
    double fontSize,
    double caption,
    double paddingY,
    double paddingX,
    double icon,
  })
  get _metrics => switch (widget.size) {
    OhmyuiTableSize.sm => (
      fontSize: OhmyuiTokens.fontSizeSm,
      caption: OhmyuiTokens.fontSizeMd,
      paddingY: OhmyuiTokens.spacing1_5,
      paddingX: OhmyuiTokens.spacing3,
      icon: OhmyuiTokens.iconSizeXs,
    ),
    OhmyuiTableSize.md => (
      fontSize: OhmyuiTokens.fontSizeMd,
      caption: OhmyuiTokens.fontSizeLg,
      paddingY: OhmyuiTokens.spacing2_5,
      paddingX: OhmyuiTokens.spacing4,
      icon: OhmyuiTokens.iconSizeSm,
    ),
    OhmyuiTableSize.lg => (
      fontSize: OhmyuiTokens.fontSizeLg,
      caption: OhmyuiTokens.fontSizeXl,
      paddingY: OhmyuiTokens.spacing4,
      paddingX: OhmyuiTokens.spacing5,
      icon: OhmyuiTokens.iconSizeMd,
    ),
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiTableVariant.primary => colors.primary,
    OhmyuiTableVariant.secondary => colors.secondary,
    OhmyuiTableVariant.tertiary => colors.tertiary,
    OhmyuiTableVariant.success => colors.success,
    OhmyuiTableVariant.warning => colors.warning,
    OhmyuiTableVariant.error => colors.error,
    OhmyuiTableVariant.info => colors.info,
    OhmyuiTableVariant.neutral => neutralSetOf(colors),
  };
}

/// Builds a row again when the mouse enters it, and when it leaves it.
class _Hoverable extends StatefulWidget {
  const _Hoverable({required this.builder});

  final Widget Function(BuildContext context, bool isHovered) builder;

  @override
  State<_Hoverable> createState() => _HoverableState();
}

class _HoverableState extends State<_Hoverable> {
  bool _isHovered = false;

  @override
  Widget build(BuildContext context) => MouseRegion(
    onEnter: (_) => setState(() => _isHovered = true),
    onExit: (_) => setState(() => _isHovered = false),
    child: widget.builder(context, _isHovered),
  );
}

/// Paints the background of a row, the line below it and the bar of a selected
/// one.
class _RowPainter extends CustomPainter {
  const _RowPainter({
    required this.color,
    required this.lineColor,
    required this.lineWidth,
    this.accentColor,
    required this.direction,
  });

  static const double _accentWidth = 3;

  final Color color;
  final Color lineColor;
  final double lineWidth;
  final Color? accentColor;
  final TextDirection direction;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = color);
    if (accentColor case final Color color) {
      final double left = direction == TextDirection.ltr
          ? 0
          : size.width - _accentWidth;
      canvas.drawRect(
        Rect.fromLTWH(left, 0, _accentWidth, size.height - lineWidth),
        Paint()..color = color,
      );
    }
    canvas.drawRect(
      Rect.fromLTRB(0, size.height - lineWidth, size.width, size.height),
      Paint()..color = lineColor,
    );
  }

  @override
  bool shouldRepaint(_RowPainter oldDelegate) =>
      color != oldDelegate.color ||
      lineColor != oldDelegate.lineColor ||
      lineWidth != oldDelegate.lineWidth ||
      accentColor != oldDelegate.accentColor ||
      direction != oldDelegate.direction;
}
