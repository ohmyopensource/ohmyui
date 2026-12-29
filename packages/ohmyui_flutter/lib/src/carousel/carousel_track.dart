// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file carousel_track.dart
// @description Row of the slides of a carousel, all as wide as each other and as
// high as the highest one, and the scroll that stops at a slide.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// Offset where a scroll stops, from the [offset] where the finger leaves it and
/// the [direction] of the swipe: 1 towards the end, -1 towards the start, or 0
/// without a swipe.
typedef SlideSnap = double Function(double offset, int direction);

/// Scroll that stops where [snap] says.
class SlidePhysics extends ScrollPhysics {
  /// Creates the physics of a row.
  const SlidePhysics(this.snap, {super.parent});

  /// Offset where the scroll stops.
  final SlideSnap snap;

  @override
  SlidePhysics applyTo(ScrollPhysics? ancestor) =>
      SlidePhysics(snap, parent: buildParent(ancestor));

  @override
  bool get allowSelectionEdgeScrolling => false;

  @override
  Simulation? createBallisticSimulation(
    ScrollMetrics position,
    double velocity,
  ) {
    // Past the ends the row goes back as the platform does.
    if ((velocity <= 0 && position.pixels <= position.minScrollExtent) ||
        (velocity >= 0 && position.pixels >= position.maxScrollExtent)) {
      return super.createBallisticSimulation(position, velocity);
    }
    final Tolerance tolerance = toleranceFor(position);
    final int direction = velocity.abs() < tolerance.velocity
        ? 0
        : velocity.sign.toInt();
    final double target = snap(
      position.pixels,
      direction,
    ).clamp(position.minScrollExtent, position.maxScrollExtent);
    if ((target - position.pixels).abs() < tolerance.distance) return null;
    return ScrollSpringSimulation(
      spring,
      position.pixels,
      target,
      velocity,
      tolerance: tolerance,
    );
  }
}

/// Slides side by side, each [slideWidth] wide.
class SlideRow extends MultiChildRenderObjectWidget {
  /// Creates a row.
  const SlideRow({
    super.key,
    required this.slideWidth,
    required this.gap,
    required super.children,
  });

  /// Width of each slide.
  final double slideWidth;

  /// Space between two slides.
  final double gap;

  @override
  RenderSlideRow createRenderObject(BuildContext context) => RenderSlideRow(
    slideWidth: slideWidth,
    gap: gap,
    textDirection: Directionality.of(context),
  );

  @override
  void updateRenderObject(BuildContext context, RenderSlideRow renderObject) {
    renderObject.update(
      slideWidth: slideWidth,
      gap: gap,
      textDirection: Directionality.of(context),
    );
  }
}

/// Position of a slide in a [RenderSlideRow].
class SlideParentData extends ContainerBoxParentData<RenderBox> {}

/// Render object of [SlideRow].
///
/// The slides that are not as high as the highest one are laid out again. Their
/// intrinsic heights would do it in one step, but a slide with a [LayoutBuilder]
/// does not have them.
class RenderSlideRow extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, SlideParentData>,
        RenderBoxContainerDefaultsMixin<RenderBox, SlideParentData> {
  /// Creates the render object of a row.
  RenderSlideRow({
    required this._slideWidth,
    required this._gap,
    required this._textDirection,
  });

  double _slideWidth;
  double _gap;
  TextDirection _textDirection;

  /// Changes the width of the slides, their space and their direction.
  void update({
    required double slideWidth,
    required double gap,
    required TextDirection textDirection,
  }) {
    if (slideWidth == _slideWidth &&
        gap == _gap &&
        textDirection == _textDirection) {
      return;
    }
    _slideWidth = slideWidth;
    _gap = gap;
    _textDirection = textDirection;
    markNeedsLayout();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! SlideParentData) {
      child.parentData = SlideParentData();
    }
  }

  @override
  void performLayout() {
    final List<RenderBox> slides = getChildrenAsList();
    final BoxConstraints loose = constraints.copyWith(
      minWidth: _slideWidth,
      maxWidth: _slideWidth,
    );
    double height = constraints.minHeight;
    for (final RenderBox slide in slides) {
      slide.layout(loose, parentUsesSize: true);
      height = math.max(height, slide.size.height);
    }
    final double width =
        slides.length * _slideWidth + math.max(0, slides.length - 1) * _gap;
    for (final (int index, RenderBox slide) in slides.indexed) {
      if (slide.size.height < height) {
        slide.layout(
          BoxConstraints.tightFor(width: _slideWidth, height: height),
          parentUsesSize: true,
        );
      }
      final double start = index * (_slideWidth + _gap);
      (slide.parentData! as SlideParentData).offset = Offset(
        _textDirection == TextDirection.ltr
            ? start
            : width - start - _slideWidth,
        0,
      );
    }
    size = constraints.constrain(Size(width, height));
  }

  @override
  void paint(PaintingContext context, Offset offset) =>
      defaultPaint(context, offset);

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) =>
      defaultHitTestChildren(result, position: position);
}
