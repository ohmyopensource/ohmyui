// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table_grid.dart
// @description Rows of cells in columns that are as wide as their content, as
// the ones of an HTML table, with a header that stays in sight while the rows
// scroll.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// Column of a [TableGrid]: its [width], when it is set, and whether it takes a
/// part of the space that is left.
typedef TableGridColumn = ({double? width, bool grows});

/// Widths of the columns of a table as wide as [width], from the smallest and
/// the largest widths of their content.
///
/// The table is wider when the smallest widths do not fit. With no limit of
/// width, the columns are as wide as their content.
List<double> fitColumns(
  double width, {
  required List<TableGridColumn> columns,
  required List<double> smallest,
  required List<double> largest,
}) {
  final List<double> lows = <double>[
    for (final (int index, TableGridColumn column) in columns.indexed)
      column.width ?? smallest[index],
  ];
  final List<double> highs = <double>[
    for (final (int index, TableGridColumn column) in columns.indexed)
      column.width ?? math.max(smallest[index], largest[index]),
  ];
  double sum(Iterable<double> widths) =>
      widths.fold(0, (double total, double width) => total + width);
  final double low = sum(lows);
  final double high = sum(highs);
  if (width == double.infinity || width == high) return highs;
  if (width <= low) return lows;
  if (width < high) {
    final double part = (width - low) / (high - low);
    return <double>[
      for (final (int index, double least) in lows.indexed)
        least + part * (highs[index] - least),
    ];
  }
  // The space that is left goes to the columns in proportion to their width.
  final bool anyGrows = columns.any((TableGridColumn column) => column.grows);
  bool growsAt(int index) => !anyGrows || columns[index].grows;
  final double growing = sum(<double>[
    for (final (int index, double most) in highs.indexed)
      if (growsAt(index)) most,
  ]);
  if (growing == 0) return highs;
  return <double>[
    for (final (int index, double most) in highs.indexed)
      growsAt(index) ? most + (width - high) * most / growing : most,
  ];
}

/// Rows of a table, each one with its [TableCells], also inside widgets that
/// only draw something around it. The first row is the header.
class TableGrid extends MultiChildRenderObjectWidget {
  /// Creates the rows.
  const TableGrid({
    super.key,
    required this.columns,
    required this.width,
    required this.scroll,
    required super.children,
  });

  /// Columns, in order.
  final List<TableGridColumn> columns;

  /// Smallest width, or infinity for the one of the content.
  final double width;

  /// Scroll of the rows, under the header.
  final ScrollController scroll;

  @override
  RenderTableGrid createRenderObject(BuildContext context) =>
      RenderTableGrid(columns: columns, width: width, scroll: scroll);

  @override
  void updateRenderObject(BuildContext context, RenderTableGrid renderObject) {
    renderObject
      ..columns = columns
      ..width = width
      ..scroll = scroll;
  }
}

/// Place of a row in a [RenderTableGrid], or of a cell in a [RenderTableCells].
class TablePlace extends ContainerBoxParentData<RenderBox> {}

/// Constraints of a row, with the widths of its cells.
class _RowConstraints extends BoxConstraints {
  const _RowConstraints(this.widths, {super.minWidth, super.maxWidth});

  final List<double> widths;

  @override
  bool operator ==(Object other) =>
      super == other &&
      other is _RowConstraints &&
      listEquals(widths, other.widths);

  @override
  int get hashCode => Object.hash(super.hashCode, Object.hashAll(widths));
}

/// Render object of [TableGrid].
class RenderTableGrid extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, TablePlace>,
        RenderBoxContainerDefaultsMixin<RenderBox, TablePlace> {
  /// Creates the render object of the rows.
  RenderTableGrid({
    required this._columns,
    required this._width,
    required this._scroll,
  });

  /// Columns, in order.
  List<TableGridColumn> get columns => _columns;
  List<TableGridColumn> _columns;
  set columns(List<TableGridColumn> value) {
    if (listEquals(value, _columns)) return;
    _columns = value;
    markNeedsLayout();
  }

  /// Smallest width, or infinity for the one of the content.
  double get width => _width;
  double _width;
  set width(double value) {
    if (value == _width) return;
    _width = value;
    markNeedsLayout();
  }

  /// Scroll of the rows, under the header.
  ScrollController get scroll => _scroll;
  ScrollController _scroll;
  set scroll(ScrollController value) {
    if (value == _scroll) return;
    if (attached) _scroll.removeListener(_handleScroll);
    _scroll = value;
    if (attached) _scroll.addListener(_handleScroll);
    markNeedsPaint();
  }

  @override
  void attach(PipelineOwner owner) {
    super.attach(owner);
    _scroll.addListener(_handleScroll);
  }

  @override
  void detach() {
    _scroll.removeListener(_handleScroll);
    super.detach();
  }

  void _handleScroll() {
    markNeedsPaint();
    markNeedsSemanticsUpdate();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! TablePlace) child.parentData = TablePlace();
  }

  List<RenderBox> get _rows => getChildrenAsList();

  /// The cells of a [row].
  static RenderTableCells _cellsOf(RenderBox row) {
    RenderObject? cells = row;
    while (cells is! RenderTableCells) {
      cells = (cells! as RenderObjectWithChildMixin<RenderObject>).child;
    }
    return cells;
  }

  /// Distance of the header from its place, which keeps it in sight.
  double get _headerShift {
    final RenderBox? header = firstChild;
    if (header == null || !_scroll.hasClients) return 0;
    return clampDouble(
      _scroll.offset,
      0,
      math.max(0, size.height - header.size.height),
    );
  }

  Offset _offsetOf(RenderBox row) {
    final Offset place = (row.parentData! as TablePlace).offset;
    return row == firstChild ? place.translate(0, _headerShift) : place;
  }

  @override
  void performLayout() {
    final List<RenderBox> rows = _rows;
    final List<double> smallest = List<double>.filled(columns.length, 0);
    final List<double> largest = List<double>.filled(columns.length, 0);
    for (final RenderBox row in rows) {
      _cellsOf(row)._measure(columns, smallest, largest);
    }
    final List<double> widths = fitColumns(
      width,
      columns: columns,
      smallest: smallest,
      largest: largest,
    );
    final double total = widths.fold(0, (double a, double b) => a + b);
    final BoxConstraints rowConstraints = _RowConstraints(
      widths,
      minWidth: total,
      maxWidth: total,
    );
    double top = 0;
    for (final RenderBox row in rows) {
      row.layout(rowConstraints, parentUsesSize: true);
      (row.parentData! as TablePlace).offset = Offset(0, top);
      top += row.size.height;
    }
    size = constraints.constrain(Size(total, top));
  }

  @override
  void paint(PaintingContext context, Offset offset) {
    // The header is above the rows that scroll under it.
    for (final RenderBox row in <RenderBox>[..._rows.skip(1), ?firstChild]) {
      context.paintChild(row, offset + _offsetOf(row));
    }
  }

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) {
    for (final RenderBox row in _rows) {
      final bool isHit = result.addWithPaintOffset(
        offset: _offsetOf(row),
        position: position,
        hitTest: (BoxHitTestResult result, Offset position) =>
            row.hitTest(result, position: position),
      );
      if (isHit) return true;
    }
    return false;
  }

  @override
  void applyPaintTransform(RenderBox child, Matrix4 transform) {
    final Offset offset = _offsetOf(child);
    transform.translateByDouble(offset.dx, offset.dy, 0, 1);
  }
}

/// Cells of a row of a [TableGrid], each one in the vertical center of the row.
class TableCells extends MultiChildRenderObjectWidget {
  /// Creates the cells.
  const TableCells({
    super.key,
    this.wraps = true,
    this.bottom = 0,
    required super.children,
  });

  /// Whether the texts of the cells can go on more lines. The ones of a header
  /// do not.
  final bool wraps;

  /// Space below the cells, such as for a line.
  final double bottom;

  @override
  RenderTableCells createRenderObject(BuildContext context) => RenderTableCells(
    wraps: wraps,
    bottom: bottom,
    textDirection: Directionality.of(context),
  );

  @override
  void updateRenderObject(BuildContext context, RenderTableCells renderObject) {
    renderObject
      ..wraps = wraps
      ..bottom = bottom
      ..textDirection = Directionality.of(context);
  }
}

/// Render object of [TableCells].
class RenderTableCells extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, TablePlace>,
        RenderBoxContainerDefaultsMixin<RenderBox, TablePlace> {
  /// Creates the render object of the cells.
  RenderTableCells({
    required this._wraps,
    required this._bottom,
    required this._textDirection,
  });

  /// Whether the texts of the cells can go on more lines.
  bool get wraps => _wraps;
  bool _wraps;
  set wraps(bool value) {
    if (value == _wraps) return;
    _wraps = value;
    markNeedsLayout();
  }

  /// Space below the cells.
  double get bottom => _bottom;
  double _bottom;
  set bottom(double value) {
    if (value == _bottom) return;
    _bottom = value;
    markNeedsLayout();
  }

  /// Direction of the columns.
  TextDirection get textDirection => _textDirection;
  TextDirection _textDirection;
  set textDirection(TextDirection value) {
    if (value == _textDirection) return;
    _textDirection = value;
    markNeedsLayout();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! TablePlace) child.parentData = TablePlace();
  }

  /// Grows the widths of the [columns] to the ones that the cells ask for. A
  /// column with a width does not measure its cells.
  void _measure(
    List<TableGridColumn> columns,
    List<double> smallest,
    List<double> largest,
  ) {
    for (final (int index, RenderBox cell) in getChildrenAsList().indexed) {
      if (columns[index].width != null) continue;
      final double most = cell.getMaxIntrinsicWidth(double.infinity);
      largest[index] = math.max(largest[index], most);
      smallest[index] = math.max(
        smallest[index],
        wraps && columns[index].grows
            ? cell.getMinIntrinsicWidth(double.infinity)
            : most,
      );
    }
  }

  @override
  void performLayout() {
    final _RowConstraints constraints = this.constraints as _RowConstraints;
    final List<RenderBox> cells = getChildrenAsList();
    double height = 0;
    for (final (int index, RenderBox cell) in cells.indexed) {
      cell.layout(
        BoxConstraints.tightFor(width: constraints.widths[index]),
        parentUsesSize: true,
      );
      height = math.max(height, cell.size.height);
    }
    size = constraints.constrain(Size(constraints.maxWidth, height + bottom));
    double start = 0;
    for (final RenderBox cell in cells) {
      (cell.parentData! as TablePlace).offset = Offset(
        textDirection == TextDirection.ltr
            ? start
            : size.width - start - cell.size.width,
        (height - cell.size.height) / 2,
      );
      start += cell.size.width;
    }
  }

  @override
  void paint(PaintingContext context, Offset offset) =>
      defaultPaint(context, offset);

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) =>
      defaultHitTestChildren(result, position: position);
}
