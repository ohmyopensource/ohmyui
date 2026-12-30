// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file dashed_surface.dart
// @description Box with rounded corners and a border with dashes, and the line
// with dashes for boxes with another shape.

import 'dart:math' as math;
import 'dart:ui' show PathMetric;

import 'package:flutter/widgets.dart';

/// Draws a closed [line] with dashes, as `border-style: dashed` does.
void drawDashes(Canvas canvas, Path line, Paint paint) {
  // A dash, and the space after it.
  final double length = 6 * paint.strokeWidth;
  for (final PathMetric metric in line.computeMetrics()) {
    // Whole dashes all around.
    final int count = math.max(1, (metric.length / length).round());
    final double step = metric.length / count;
    for (int index = 0; index < count; index++) {
      final double start = index * step;
      canvas.drawPath(metric.extractPath(start, start + step / 2), paint);
    }
  }
}

/// Paints a background and its border, with dashes or without.
class DashedSurfacePainter extends CustomPainter {
  /// Creates the painter of a box.
  const DashedSurfacePainter({
    required this.color,
    required this.borderColor,
    required this.borderWidth,
    required this.radius,
    this.isDashed = true,
  });

  /// Color of the background.
  final Color color;

  /// Color of the border.
  final Color borderColor;

  /// Width of the border, inside the box.
  final double borderWidth;

  /// Radius of the corners.
  final double radius;

  /// Whether the border has dashes.
  final bool isDashed;

  @override
  void paint(Canvas canvas, Size size) {
    final RRect box = RRect.fromRectAndRadius(
      Offset.zero & size,
      Radius.circular(radius),
    );
    final Path line = Path()..addRRect(box.deflate(borderWidth / 2));
    final Paint paint = Paint()
      ..color = borderColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = borderWidth;
    canvas.drawRRect(box, Paint()..color = color);
    if (isDashed) {
      drawDashes(canvas, line, paint);
    } else {
      canvas.drawPath(line, paint);
    }
  }

  @override
  bool shouldRepaint(DashedSurfacePainter oldDelegate) =>
      color != oldDelegate.color ||
      borderColor != oldDelegate.borderColor ||
      borderWidth != oldDelegate.borderWidth ||
      radius != oldDelegate.radius ||
      isDashed != oldDelegate.isDashed;
}
