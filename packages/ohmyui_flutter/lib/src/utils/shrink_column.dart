// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file shrink_column.dart
// @description Column as wide as its widest child, with the other ones as wide
// as it, as a box that shrinks to its content in CSS.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// Column whose children are all as wide as the widest one.
class ShrinkColumn extends MultiChildRenderObjectWidget {
  /// Creates a column.
  const ShrinkColumn({super.key, this.spacing = 0, required super.children});

  /// Space between two children.
  final double spacing;

  @override
  RenderShrinkColumn createRenderObject(BuildContext context) =>
      RenderShrinkColumn(spacing);

  @override
  void updateRenderObject(
    BuildContext context,
    RenderShrinkColumn renderObject,
  ) {
    renderObject.spacing = spacing;
  }
}

/// Position of a child in a [RenderShrinkColumn].
class ShrinkColumnParentData extends ContainerBoxParentData<RenderBox> {}

/// Render object of [ShrinkColumn].
///
/// The children that are not as wide as the widest one are laid out again. An
/// [IntrinsicWidth] would measure them first, but a child with a
/// [LayoutBuilder] does not have an intrinsic width.
class RenderShrinkColumn extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, ShrinkColumnParentData>,
        RenderBoxContainerDefaultsMixin<RenderBox, ShrinkColumnParentData> {
  /// Creates the render object of a column.
  RenderShrinkColumn(this._spacing);

  /// Space between two children.
  double get spacing => _spacing;
  double _spacing;
  set spacing(double value) {
    if (value == _spacing) return;
    _spacing = value;
    markNeedsLayout();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! ShrinkColumnParentData) {
      child.parentData = ShrinkColumnParentData();
    }
  }

  @override
  void performLayout() {
    final List<RenderBox> children = getChildrenAsList();
    double width = constraints.minWidth;
    for (final RenderBox child in children) {
      child.layout(
        BoxConstraints(maxWidth: constraints.maxWidth),
        parentUsesSize: true,
      );
      width = math.max(width, child.size.width);
    }
    double top = 0;
    for (final (int index, RenderBox child) in children.indexed) {
      if (child.size.width < width) {
        child.layout(
          BoxConstraints(minWidth: width, maxWidth: width),
          parentUsesSize: true,
        );
      }
      if (index > 0) top += spacing;
      (child.parentData! as ShrinkColumnParentData).offset = Offset(0, top);
      top += child.size.height;
    }
    size = constraints.constrain(Size(width, top));
  }

  @override
  void paint(PaintingContext context, Offset offset) =>
      defaultPaint(context, offset);

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) =>
      defaultHitTestChildren(result, position: position);
}
