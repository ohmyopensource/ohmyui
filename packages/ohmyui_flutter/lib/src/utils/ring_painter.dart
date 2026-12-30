// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file ring_painter.dart
// @description Painter of a ring with a part in another color, for the spinners
// and the circles that show a progress.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

/// Paints a ring with a part in the accent color.
class RingPainter extends CustomPainter {
  /// Creates the painter of a ring. Without [start] and [share], the top
  /// quarter is in the accent color.
  const RingPainter({
    required this.track,
    required this.accent,
    required this.width,
    this.start = -math.pi * 3 / 4,
    this.share = 0.25,
    this.isRound = false,
  });

  /// Color of the ring.
  final Color track;

  /// Color of the part.
  final Color accent;

  /// Width of the ring.
  final double width;

  /// Angle where the part starts, from the right side of the ring.
  final double start;

  /// Part of the ring in the accent color, from 0 to 1.
  final double share;

  /// Whether the part has round ends.
  final bool isRound;

  @override
  void paint(Canvas canvas, Size size) {
    final Rect ring = (Offset.zero & size).deflate(width / 2);
    final double sweep = 2 * math.pi * share;
    final Paint paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = width;
    if (share < 1) {
      canvas.drawArc(
        ring,
        start + sweep,
        2 * math.pi - sweep,
        false,
        paint..color = track,
      );
    }
    if (share > 0) {
      canvas.drawArc(
        ring,
        start,
        sweep,
        false,
        paint
          ..color = accent
          ..strokeCap = isRound ? StrokeCap.round : StrokeCap.butt,
      );
    }
  }

  @override
  bool shouldRepaint(RingPainter oldDelegate) =>
      track != oldDelegate.track ||
      accent != oldDelegate.accent ||
      width != oldDelegate.width ||
      start != oldDelegate.start ||
      share != oldDelegate.share ||
      isRound != oldDelegate.isRound;
}
