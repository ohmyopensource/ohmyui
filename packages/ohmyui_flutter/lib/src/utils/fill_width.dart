// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file fill_width.dart
// @description Box as wide as its container, as a block of CSS, or as a part of
// it.

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// Makes its child as wide as the container, or as its content where the width
/// has no limit, such as in a [Row].
class FillWidth extends SingleChildRenderObjectWidget {
  /// Creates a box as wide as its container.
  const FillWidth({super.key, this.factor = 1, required super.child});

  /// Part of the width of the container, from 0 to 1.
  final double factor;

  @override
  RenderFillWidth createRenderObject(BuildContext context) =>
      RenderFillWidth(factor);

  @override
  void updateRenderObject(BuildContext context, RenderFillWidth renderObject) {
    renderObject.factor = factor;
  }
}

/// Render object of [FillWidth].
class RenderFillWidth extends RenderProxyBox {
  /// Creates the render object of a box as wide as a part of its container.
  RenderFillWidth(this._factor);

  /// Part of the width of the container, from 0 to 1.
  double get factor => _factor;
  double _factor;
  set factor(double value) {
    if (value == _factor) return;
    _factor = value;
    markNeedsLayout();
  }

  BoxConstraints _filled(BoxConstraints constraints) =>
      constraints.hasBoundedWidth
      ? constraints.tighten(width: constraints.maxWidth * factor)
      : constraints;

  @override
  Size computeDryLayout(BoxConstraints constraints) =>
      super.computeDryLayout(_filled(constraints));

  @override
  double? computeDryBaseline(
    BoxConstraints constraints,
    TextBaseline baseline,
  ) => super.computeDryBaseline(_filled(constraints), baseline);

  @override
  void performLayout() {
    final BoxConstraints filled = _filled(constraints);
    child?.layout(filled, parentUsesSize: true);
    size = child?.size ?? filled.smallest;
  }
}
