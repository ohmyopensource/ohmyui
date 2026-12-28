// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file animated_surface.dart
// @description Box of SurfacePainter whose colors change with a transition.

import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';
import 'css_paint.dart';

/// Box with a background, a border and a focus ring that change with a
/// transition.
class AnimatedSurface extends ImplicitlyAnimatedWidget {
  /// Creates a box.
  const AnimatedSurface({
    super.key,
    required this.radius,
    required this.color,
    required this.borderColor,
    this.borderWidth = 1.5,
    required this.ringColor,
    required this.ringWidth,
    required this.ringOffset,
    this.shadows = const <BoxShadow>[],
    super.duration = OhmyuiTokens.transitionDurationFast,
    this.child,
  }) : super(curve: OhmyuiTokens.transitionEasingEaseInOut);

  /// Radius of the corners.
  final double radius;

  /// Color of the background.
  final Color color;

  /// Color of the border.
  final Color borderColor;

  /// Width of the border, inside the box.
  final double borderWidth;

  /// Color of the focus ring, transparent without the focus.
  final Color ringColor;

  /// Width of the focus ring.
  final double ringWidth;

  /// Space between the box and the focus ring.
  final double ringOffset;

  /// Shadows around the box.
  final List<BoxShadow> shadows;

  /// Content of the box.
  final Widget? child;

  @override
  AnimatedWidgetBaseState<AnimatedSurface> createState() =>
      _AnimatedSurfaceState();
}

class _AnimatedSurfaceState extends AnimatedWidgetBaseState<AnimatedSurface> {
  ColorTween? _color;
  ColorTween? _borderColor;
  ColorTween? _ringColor;
  Tween<double>? _ringWidth;

  @override
  void forEachTween(TweenVisitor<dynamic> visitor) {
    ColorTween? visit(ColorTween? tween, Color target) => visitor(
      tween,
      target,
      (dynamic value) => ColorTween(begin: value as Color),
    ) as ColorTween?;
    _color = visit(_color, widget.color);
    _borderColor = visit(_borderColor, widget.borderColor);
    _ringColor = visit(_ringColor, widget.ringColor);
    _ringWidth = visitor(
      _ringWidth,
      widget.ringWidth,
      (dynamic value) => Tween<double>(begin: value as double),
    ) as Tween<double>?;
  }

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      painter: SurfacePainter(
        radius: widget.radius,
        color: _color!.evaluate(animation),
        borderColor: _borderColor!.evaluate(animation),
        borderWidth: widget.borderWidth,
        ringColor: _ringColor!.evaluate(animation),
        ringWidth: _ringWidth!.evaluate(animation),
        ringOffset: widget.ringOffset,
        shadows: widget.shadows,
      ),
      child: widget.child,
    );
  }
}
