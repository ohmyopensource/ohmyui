// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file bubble.dart
// @description Bubble of a message: a box whose corners join the ones of the
// messages around it, with a border, also with dashes, and a ring.

import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';
import 'dashed_surface.dart';

/// Corners of a bubble, narrow on the side of its author. A bubble that
/// [isJoined] goes on from the one above it.
BorderRadius bubbleCorners({required bool isLeft, bool isJoined = false}) {
  const Radius wide = Radius.circular(OhmyuiTokens.radiusLg);
  const Radius narrow = Radius.circular(OhmyuiTokens.radiusXs);
  final Radius top = isJoined ? narrow : wide;
  return isLeft
      ? BorderRadius.only(
          topLeft: top,
          topRight: wide,
          bottomLeft: narrow,
          bottomRight: wide,
        )
      : BorderRadius.only(
          topLeft: wide,
          topRight: top,
          bottomLeft: wide,
          bottomRight: narrow,
        );
}

/// Paints a bubble.
class BubblePainter extends CustomPainter {
  /// Creates the painter of a bubble.
  const BubblePainter({
    required this.corners,
    this.color,
    this.gradient,
    this.borderColor,
    this.isDashed = false,
    this.ringColor,
    this.ringWidth = 0,
  });

  /// Width of the border, inside the bubble.
  static const double borderWidth = OhmyuiTokens.borderWidthXs;

  /// Corners of the bubble.
  final BorderRadius corners;

  /// Color of the background, used without a [gradient].
  final Color? color;

  /// Gradient of the background.
  final Gradient? gradient;

  /// Color of the border. Without a color there is no border.
  final Color? borderColor;

  /// Whether the border has dashes.
  final bool isDashed;

  /// Color of the ring around the bubble.
  final Color? ringColor;

  /// Width of the ring.
  final double ringWidth;

  @override
  void paint(Canvas canvas, Size size) {
    final Rect rect = Offset.zero & size;
    final RRect box = corners.toRRect(rect);
    if (gradient case final Gradient gradient) {
      canvas.drawRRect(box, Paint()..shader = gradient.createShader(rect));
    } else if (color case final Color color) {
      canvas.drawRRect(box, Paint()..color = color);
    }
    if (borderColor case final Color color) {
      if (isDashed) {
        drawDashes(
          canvas,
          Path()..addRRect(box.deflate(borderWidth / 2)),
          Paint()
            ..color = color
            ..style = PaintingStyle.stroke
            ..strokeWidth = borderWidth,
        );
      } else {
        canvas.drawDRRect(
          box,
          box.deflate(borderWidth),
          Paint()..color = color,
        );
      }
    }
    if (ringColor case final Color color when ringWidth > 0) {
      canvas.drawDRRect(box.inflate(ringWidth), box, Paint()..color = color);
    }
  }

  @override
  bool shouldRepaint(BubblePainter oldDelegate) =>
      corners != oldDelegate.corners ||
      color != oldDelegate.color ||
      gradient != oldDelegate.gradient ||
      borderColor != oldDelegate.borderColor ||
      isDashed != oldDelegate.isDashed ||
      ringColor != oldDelegate.ringColor ||
      ringWidth != oldDelegate.ringWidth;
}
