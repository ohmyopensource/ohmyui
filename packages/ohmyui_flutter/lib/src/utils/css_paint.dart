// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file css_paint.dart
// @description Shadows, gradients, filters and boxes painted as CSS does, so
// that the widgets look like the components of the web libraries.

import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

/// Shadow with the look of `box-shadow: 0 <y>px <blur>px <color>`.
BoxShadow cssShadow(Color color, {required double y, required double blur}) {
  // CSS blurs with a deviation of half the radius, Flutter with
  // `radius * 0.57735 + 0.5`.
  return BoxShadow(
    color: color,
    offset: Offset(0, y),
    blurRadius: math.max(0, (blur / 2 - 0.5) / 0.57735),
  );
}

/// Color as `filter: brightness(<factor>)` shows it.
Color brighten(Color color, double factor) {
  if (factor == 1) return color;
  double scale(double channel) => (channel * factor).clamp(0.0, 1.0);
  return color.withValues(
    red: scale(color.r),
    green: scale(color.g),
    blue: scale(color.b),
  );
}

/// Gradient of `linear-gradient(135deg, <start>, <end>)`.
///
/// Its lines are at 45 degrees in every box, while the ones of a
/// [LinearGradient] between two corners follow the shape of the box.
class DiagonalGradient extends LinearGradient {
  /// Creates a gradient from the top left to the bottom right.
  DiagonalGradient(Color start, Color end)
    : super(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: <Color>[start, end],
      );

  @override
  Shader createShader(Rect rect, {TextDirection? textDirection}) {
    final double reach = (rect.width + rect.height) / 4;
    final Offset half = Offset(reach, reach);
    return ui.Gradient.linear(rect.center - half, rect.center + half, colors);
  }
}

/// Paints a box with rounded corners: the shadows, the background, the border
/// and the focus ring, which is outside the box.
@immutable
class SurfacePainter extends CustomPainter {
  /// Creates the painter of a box.
  const SurfacePainter({
    this.radius = 0,
    this.color,
    this.gradient,
    this.borderColor,
    this.borderWidth = 0,
    this.shadows = const <BoxShadow>[],
    this.ringColor,
    this.ringWidth = 3,
    this.ringOffset = 3,
  });

  /// Radius of the corners.
  final double radius;

  /// Color of the background, used without a [gradient].
  final Color? color;

  /// Gradient of the background.
  final Gradient? gradient;

  /// Color of the border.
  final Color? borderColor;

  /// Width of the border, inside the box.
  final double borderWidth;

  /// Shadows around the box.
  final List<BoxShadow> shadows;

  /// Color of the focus ring. Without a color there is no ring.
  final Color? ringColor;

  /// Width of the focus ring.
  final double ringWidth;

  /// Space between the box and the focus ring.
  final double ringOffset;

  @override
  void paint(Canvas canvas, Size size) {
    final Rect rect = Offset.zero & size;
    final double corner = math.min(radius, size.shortestSide / 2);
    final RRect box = RRect.fromRectAndRadius(rect, Radius.circular(corner));

    if (shadows.isNotEmpty) {
      canvas.save();
      // Keep the shadows outside the box: they would show through a background
      // that is not opaque.
      if (gradient == null && color?.a != 1) {
        canvas.clipPath(
          Path()
            ..fillType = PathFillType.evenOdd
            ..addRect(_reachOf(rect))
            ..addRRect(box),
        );
      }
      for (final BoxShadow shadow in shadows) {
        canvas.drawRRect(
          box.shift(shadow.offset).inflate(shadow.spreadRadius),
          shadow.toPaint(),
        );
      }
      canvas.restore();
    }

    if (gradient case final Gradient gradient) {
      canvas.drawRRect(
        box,
        Paint()..shader = gradient.createShader(rect.deflate(borderWidth)),
      );
    } else if (color case final Color color) {
      canvas.drawRRect(box, Paint()..color = color);
    }

    if (borderColor case final Color color when borderWidth > 0) {
      canvas.drawDRRect(box, box.deflate(borderWidth), Paint()..color = color);
    }

    if (ringColor case final Color color) {
      canvas.drawDRRect(
        _grow(rect, corner, ringOffset + ringWidth),
        _grow(rect, corner, ringOffset),
        Paint()..color = color,
      );
    }
  }

  /// Area that the shadows can reach.
  Rect _reachOf(Rect rect) {
    return shadows
        .fold(rect, (Rect area, BoxShadow shadow) {
          final double blur = shadow.blurSigma * 3 + shadow.spreadRadius;
          return area.expandToInclude(rect.shift(shadow.offset).inflate(blur));
        })
        .inflate(1);
  }

  /// Box grown on every side. Square corners stay square.
  RRect _grow(Rect rect, double corner, double by) {
    return RRect.fromRectAndRadius(
      rect.inflate(by),
      Radius.circular(corner == 0 ? 0 : corner + by),
    );
  }

  @override
  bool shouldRepaint(SurfacePainter oldDelegate) =>
      radius != oldDelegate.radius ||
      color != oldDelegate.color ||
      gradient != oldDelegate.gradient ||
      borderColor != oldDelegate.borderColor ||
      borderWidth != oldDelegate.borderWidth ||
      !listEquals(shadows, oldDelegate.shadows) ||
      ringColor != oldDelegate.ringColor ||
      ringWidth != oldDelegate.ringWidth ||
      ringOffset != oldDelegate.ringOffset;
}
