// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file touch_target.dart
// @description Smallest area that a control takes on a phone, larger than the
// control when it is small: 48 pixels on Android and 44 on iOS, as their
// guidelines ask.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';

/// Whether the platform is used mainly with the fingers.
bool get isTouchPlatform => switch (defaultTargetPlatform) {
  TargetPlatform.android ||
  TargetPlatform.fuchsia ||
  TargetPlatform.iOS => true,
  TargetPlatform.linux ||
  TargetPlatform.macOS ||
  TargetPlatform.windows => false,
};

/// Smallest side of the area of a control, 0 on the platforms with a mouse.
double get touchTargetSize => switch (defaultTargetPlatform) {
  TargetPlatform.android || TargetPlatform.fuchsia => OhmyuiTokens.spacing12,
  TargetPlatform.iOS => OhmyuiTokens.spacing11,
  TargetPlatform.linux || TargetPlatform.macOS || TargetPlatform.windows => 0,
};

/// Takes at least [size] on both sides, with its child in the center.
///
/// The child gets the constraints of the parent, so a control still fills the
/// space that its parent asks to fill.
class TouchTarget extends SingleChildRenderObjectWidget {
  /// Creates an area of at least [size].
  const TouchTarget({super.key, required this.size, required super.child});

  /// Smallest side of the area.
  final double size;

  @override
  RenderTouchTarget createRenderObject(BuildContext context) =>
      RenderTouchTarget(size);

  @override
  void updateRenderObject(
    BuildContext context,
    RenderTouchTarget renderObject,
  ) {
    renderObject.minSize = size;
  }
}

/// Render object of [TouchTarget].
class RenderTouchTarget extends RenderShiftedBox {
  /// Creates the render object of an area of at least [minSize].
  RenderTouchTarget(this._minSize) : super(null);

  /// Smallest side of the area.
  double get minSize => _minSize;
  double _minSize;
  set minSize(double value) {
    if (value == _minSize) return;
    _minSize = value;
    markNeedsLayout();
  }

  @override
  double computeMinIntrinsicWidth(double height) =>
      math.max(super.computeMinIntrinsicWidth(height), minSize);

  @override
  double computeMaxIntrinsicWidth(double height) =>
      math.max(super.computeMaxIntrinsicWidth(height), minSize);

  @override
  double computeMinIntrinsicHeight(double width) =>
      math.max(super.computeMinIntrinsicHeight(width), minSize);

  @override
  double computeMaxIntrinsicHeight(double width) =>
      math.max(super.computeMaxIntrinsicHeight(width), minSize);

  Size _sizeAround(Size child, BoxConstraints constraints) {
    return constraints.constrain(
      Size(math.max(child.width, minSize), math.max(child.height, minSize)),
    );
  }

  Offset _offsetOf(Size child, Size area) =>
      Alignment.center.alongOffset(area - child as Offset);

  @override
  Size computeDryLayout(BoxConstraints constraints) {
    final Size childSize = child?.getDryLayout(constraints) ?? Size.zero;
    return _sizeAround(childSize, constraints);
  }

  @override
  double? computeDryBaseline(
    BoxConstraints constraints,
    TextBaseline baseline,
  ) {
    final double? result = child?.getDryBaseline(constraints, baseline);
    if (result == null) return null;
    final Size childSize = child!.getDryLayout(constraints);
    return result +
        _offsetOf(childSize, _sizeAround(childSize, constraints)).dy;
  }

  @override
  void performLayout() {
    final RenderBox? child = this.child;
    child?.layout(constraints, parentUsesSize: true);
    size = _sizeAround(child?.size ?? Size.zero, constraints);
    if (child == null) return;
    (child.parentData! as BoxParentData).offset = _offsetOf(child.size, size);
  }
}
