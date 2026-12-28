// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file flex_wrap.dart
// @description Rows of children that grow to fill the width, as a container of
// CSS with `flex-wrap`.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// Children side by side, on more rows when they do not fit.
///
/// A child is as wide as its content. The ones in a [FlexWrapItem] share the
/// space that is left in their row.
class FlexWrap extends MultiChildRenderObjectWidget {
  /// Creates the rows.
  const FlexWrap({
    super.key,
    this.spacing = 0,
    this.runSpacing = 0,
    this.stretch = false,
    required super.children,
  });

  /// Space between two children of a row.
  final double spacing;

  /// Space between two rows.
  final double runSpacing;

  /// Whether the children are as high as their row. When false, they are in its
  /// center.
  final bool stretch;

  @override
  RenderFlexWrap createRenderObject(BuildContext context) => RenderFlexWrap(
    spacing: spacing,
    runSpacing: runSpacing,
    stretch: stretch,
    textDirection: Directionality.of(context),
  );

  @override
  void updateRenderObject(BuildContext context, RenderFlexWrap renderObject) {
    renderObject.update(
      spacing: spacing,
      runSpacing: runSpacing,
      stretch: stretch,
      textDirection: Directionality.of(context),
    );
  }
}

/// Child of a [FlexWrap] that grows.
class FlexWrapItem extends ParentDataWidget<FlexWrapParentData> {
  /// Creates a child that grows.
  const FlexWrapItem({super.key, this.basis, required super.child});

  /// Width from which the child grows: when it does not fit in the row, the
  /// child starts a new one. When null, the width of its content.
  final double? basis;

  @override
  void applyParentData(RenderObject renderObject) {
    final FlexWrapParentData data =
        renderObject.parentData! as FlexWrapParentData;
    if (data.grows && data.basis == basis) return;
    data
      ..grows = true
      ..basis = basis;
    renderObject.parent?.markNeedsLayout();
  }

  @override
  Type get debugTypicalAncestorWidgetClass => FlexWrap;
}

/// Position of a child in a [RenderFlexWrap], and how it grows.
class FlexWrapParentData extends ContainerBoxParentData<RenderBox> {
  /// Whether the child takes a part of the space that is left in its row.
  bool grows = false;

  /// Width from which the child grows.
  double? basis;
}

/// Render object of [FlexWrap].
class RenderFlexWrap extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, FlexWrapParentData>,
        RenderBoxContainerDefaultsMixin<RenderBox, FlexWrapParentData> {
  /// Creates the render object of the rows.
  RenderFlexWrap({
    required this._spacing,
    required this._runSpacing,
    required this._stretch,
    required this._textDirection,
  });

  double _spacing;
  double _runSpacing;
  bool _stretch;
  TextDirection _textDirection;

  /// Changes how the rows are.
  void update({
    required double spacing,
    required double runSpacing,
    required bool stretch,
    required TextDirection textDirection,
  }) {
    if (spacing == _spacing &&
        runSpacing == _runSpacing &&
        stretch == _stretch &&
        textDirection == _textDirection) {
      return;
    }
    _spacing = spacing;
    _runSpacing = runSpacing;
    _stretch = stretch;
    _textDirection = textDirection;
    markNeedsLayout();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! FlexWrapParentData) {
      child.parentData = FlexWrapParentData();
    }
  }

  FlexWrapParentData _dataOf(RenderBox child) =>
      child.parentData! as FlexWrapParentData;

  double _basisOf(RenderBox child) =>
      _dataOf(child).basis ?? child.getMaxIntrinsicWidth(double.infinity);

  /// Children of each row with their widths, in a container [width] wide.
  List<List<(RenderBox, double)>> _rowsIn(double width) {
    final List<List<(RenderBox, double)>> rows = <List<(RenderBox, double)>>[];
    double left = 0;
    for (final RenderBox child in getChildrenAsList()) {
      final double basis = math.min(_basisOf(child), width);
      // A tolerance for the errors of the sums.
      if (rows.isEmpty || _spacing + basis > left + 0.01) {
        rows.add(<(RenderBox, double)>[]);
        left = width;
      } else {
        left -= _spacing;
      }
      rows.last.add((child, basis));
      left -= basis;
    }
    return <List<(RenderBox, double)>>[
      for (final List<(RenderBox, double)> row in rows) _grown(row, width),
    ];
  }

  double _widthOf(List<(RenderBox, double)> row) => row.fold(
    _spacing * (row.length - 1),
    (double sum, (RenderBox, double) item) => sum + item.$2,
  );

  /// Shares the space that is left in a row between the children that grow.
  List<(RenderBox, double)> _grown(
    List<(RenderBox, double)> row,
    double width,
  ) {
    final int growing = row
        .where(((RenderBox, double) item) => _dataOf(item.$1).grows)
        .length;
    if (growing == 0 || !width.isFinite) return row;
    final double extra = math.max(0, width - _widthOf(row)) / growing;
    return <(RenderBox, double)>[
      for (final (RenderBox child, double basis) in row)
        (child, _dataOf(child).grows ? basis + extra : basis),
    ];
  }

  double _heightOf(List<(RenderBox, double)> row) => row
      .map(((RenderBox, double) item) => item.$1.getMaxIntrinsicHeight(item.$2))
      .reduce(math.max);

  @override
  double computeMinIntrinsicWidth(double height) => getChildrenAsList().fold(
    0,
    (double width, RenderBox child) =>
        math.max(width, child.getMinIntrinsicWidth(double.infinity)),
  );

  @override
  double computeMaxIntrinsicWidth(double height) {
    final List<RenderBox> children = getChildrenAsList();
    return children.fold(
      _spacing * math.max(0, children.length - 1),
      (double width, RenderBox child) =>
          width + child.getMaxIntrinsicWidth(double.infinity),
    );
  }

  @override
  double computeMinIntrinsicHeight(double width) =>
      computeMaxIntrinsicHeight(width);

  @override
  double computeMaxIntrinsicHeight(double width) {
    final List<List<(RenderBox, double)>> rows = _rowsIn(width);
    return rows.fold(
      _runSpacing * math.max(0, rows.length - 1),
      (double height, List<(RenderBox, double)> row) => height + _heightOf(row),
    );
  }

  @override
  double? computeDistanceToActualBaseline(TextBaseline baseline) =>
      defaultComputeDistanceToHighestActualBaseline(baseline);

  Size _layout(
    BoxConstraints constraints,
    ChildLayouter layoutChild, {
    bool placesChildren = false,
  }) {
    final List<List<(RenderBox, double)>> rows = _rowsIn(constraints.maxWidth);
    final double width = constraints.hasBoundedWidth
        ? constraints.maxWidth
        : rows.isEmpty
        ? 0
        : _widthOf(rows.first);
    double top = 0;
    for (final (int index, List<(RenderBox, double)> row) in rows.indexed) {
      if (index > 0) top += _runSpacing;
      final double? stretched = _stretch ? _heightOf(row) : null;
      final List<Size> sizes = <Size>[
        for (final (RenderBox child, double childWidth) in row)
          layoutChild(
            child,
            BoxConstraints.tightFor(width: childWidth, height: stretched),
          ),
      ];
      final double height = sizes
          .map((Size size) => size.height)
          .reduce(math.max);
      if (placesChildren) {
        double start = 0;
        for (final (int column, Size size) in sizes.indexed) {
          _dataOf(row[column].$1).offset = Offset(
            _textDirection == TextDirection.ltr
                ? start
                : width - start - size.width,
            top + (height - size.height) / 2,
          );
          start += size.width + _spacing;
        }
      }
      top += height;
    }
    return constraints.constrain(Size(width, top));
  }

  @override
  Size computeDryLayout(BoxConstraints constraints) =>
      _layout(constraints, ChildLayoutHelper.dryLayoutChild);

  @override
  void performLayout() {
    size = _layout(
      constraints,
      ChildLayoutHelper.layoutChild,
      placesChildren: true,
    );
  }

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) =>
      defaultHitTestChildren(result, position: position);

  @override
  void paint(PaintingContext context, Offset offset) =>
      defaultPaint(context, offset);
}
