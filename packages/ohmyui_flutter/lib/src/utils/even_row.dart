// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file even_row.dart
// @description Row that its children share equally, as items of CSS with
// `flex: 1`: none becomes narrower than its content.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// Row of children with the same width.
///
/// A child wider than its part keeps the width of its content, and the others
/// share what is left. The row is as wide as the smallest width of its
/// container, or wider when its content is.
class EvenRow extends MultiChildRenderObjectWidget {
  /// Creates a row.
  const EvenRow({super.key, this.spacing = 0, required super.children});

  /// Space between two children.
  final double spacing;

  @override
  RenderEvenRow createRenderObject(BuildContext context) =>
      RenderEvenRow(spacing, Directionality.of(context));

  @override
  void updateRenderObject(BuildContext context, RenderEvenRow renderObject) {
    renderObject
      ..spacing = spacing
      ..textDirection = Directionality.of(context);
  }
}

/// Position of a child in a [RenderEvenRow].
class EvenRowParentData extends ContainerBoxParentData<RenderBox> {}

/// Render object of [EvenRow].
class RenderEvenRow extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, EvenRowParentData>,
        RenderBoxContainerDefaultsMixin<RenderBox, EvenRowParentData> {
  /// Creates the render object of a row.
  RenderEvenRow(this._spacing, this._textDirection);

  /// Space between two children.
  double get spacing => _spacing;
  double _spacing;
  set spacing(double value) {
    if (value == _spacing) return;
    _spacing = value;
    markNeedsLayout();
  }

  /// Direction of the row.
  TextDirection get textDirection => _textDirection;
  TextDirection _textDirection;
  set textDirection(TextDirection value) {
    if (value == _textDirection) return;
    _textDirection = value;
    markNeedsLayout();
  }

  double get _gaps => spacing * math.max(0, childCount - 1);

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! EvenRowParentData) {
      child.parentData = EvenRowParentData();
    }
  }

  /// Widths of the children in a row at least [width] wide.
  List<double> _widthsIn(double width) {
    final List<double> contents = <double>[
      for (final RenderBox child in getChildrenAsList())
        child.getMaxIntrinsicWidth(double.infinity),
    ];
    double left = width - _gaps;
    int sharing = contents.length;
    for (final double content
        in contents.toList()..sort((a, b) => b.compareTo(a))) {
      if (content * sharing <= left) break;
      left -= content;
      sharing--;
    }
    final double share = sharing == 0 ? 0 : left / sharing;
    return <double>[
      for (final double content in contents) math.max(content, share),
    ];
  }

  double _sum(List<double> widths) =>
      widths.fold(_gaps, (double sum, double width) => sum + width);

  @override
  double computeMinIntrinsicWidth(double height) => _sum(_widthsIn(0));

  @override
  double computeMaxIntrinsicWidth(double height) => _sum(_widthsIn(0));

  @override
  double computeMinIntrinsicHeight(double width) =>
      computeMaxIntrinsicHeight(width);

  @override
  double computeMaxIntrinsicHeight(double width) {
    double height = 0;
    for (final (int index, double childWidth) in _widthsIn(width).indexed) {
      height = math.max(
        height,
        getChildrenAsList()[index].getMaxIntrinsicHeight(childWidth),
      );
    }
    return height;
  }

  @override
  double? computeDistanceToActualBaseline(TextBaseline baseline) =>
      defaultComputeDistanceToHighestActualBaseline(baseline);

  Size _layout(BoxConstraints constraints, ChildLayouter layoutChild) {
    final List<double> widths = _widthsIn(constraints.minWidth);
    double height = 0;
    for (final (int index, RenderBox child) in getChildrenAsList().indexed) {
      final Size size = layoutChild(
        child,
        BoxConstraints(
          minWidth: widths[index],
          maxWidth: widths[index],
          maxHeight: constraints.maxHeight,
        ),
      );
      height = math.max(height, size.height);
    }
    return constraints.constrain(Size(_sum(widths), height));
  }

  @override
  Size computeDryLayout(BoxConstraints constraints) =>
      _layout(constraints, ChildLayoutHelper.dryLayoutChild);

  @override
  void performLayout() {
    size = _layout(constraints, ChildLayoutHelper.layoutChild);
    double start = 0;
    for (final RenderBox child in getChildrenAsList()) {
      final Size childSize = child.size;
      (child.parentData! as EvenRowParentData).offset = Offset(
        textDirection == TextDirection.ltr
            ? start
            : size.width - start - childSize.width,
        (size.height - childSize.height) / 2,
      );
      start += childSize.width + spacing;
    }
  }

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) =>
      defaultHitTestChildren(result, position: position);

  @override
  void paint(PaintingContext context, Offset offset) =>
      defaultPaint(context, offset);
}
