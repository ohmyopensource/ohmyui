// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file review_stars.dart
// @description Stars of the rating of a review: how full each of the five is,
// and the filled star, which the icon font does not have.

import 'package:flutter/widgets.dart';

/// Fill of one star of a rating.
enum ReviewStar {
  /// The rating includes the star.
  full,

  /// The rating includes a part of the star.
  half,

  /// The rating does not reach the star.
  empty,
}

/// Rating kept between 0 and 5.
double clampReviewRating(double rating) => rating.clamp(0, 5);

/// Fill of the five stars of a rating: a fraction shows a half star.
List<ReviewStar> reviewStars(double rating) {
  final double shown = clampReviewRating(rating);
  return <ReviewStar>[
    for (int index = 0; index < 5; index++)
      index + 1 <= shown
          ? ReviewStar.full
          : index < shown
          ? ReviewStar.half
          : ReviewStar.empty,
  ];
}

/// Star of Lucide, filled.
class FilledStar extends StatelessWidget {
  /// Creates a star.
  const FilledStar({
    super.key,
    required this.size,
    required this.color,
    this.fill,
  });

  /// Side of the star.
  final double size;

  /// Color of the star.
  final Color color;

  /// Color inside the star. When null, the same [color].
  final Color? fill;

  @override
  Widget build(BuildContext context) => CustomPaint(
    size: Size.square(size),
    painter: _StarPainter(color, fill ?? color),
  );
}

class _StarPainter extends CustomPainter {
  const _StarPainter(this.color, this.fill);

  final Color color;
  final Color fill;

  /// Path of the icon `star`, in a square of 24 pixels.
  static final Path _star = _buildStar();

  static Path _buildStar() {
    const Radius tip = Radius.circular(0.53);
    const Radius notch = Radius.circular(2.123);
    final Path path = Path()..moveTo(11.525, 2.295);
    void arc(double dx, double dy, Radius radius, {bool clockwise = true}) =>
        path.relativeArcToPoint(
          Offset(dx, dy),
          radius: radius,
          clockwise: clockwise,
        );
    arc(0.95, 0, tip);
    path.relativeLineTo(2.31, 4.679);
    arc(1.595, 1.16, notch, clockwise: false);
    path.relativeLineTo(5.166, 0.756);
    arc(0.294, 0.904, tip);
    path.relativeLineTo(-3.736, 3.638);
    arc(-0.611, 1.878, notch, clockwise: false);
    path.relativeLineTo(0.882, 5.14);
    arc(-0.771, 0.56, tip);
    path.relativeLineTo(-4.618, -2.428);
    arc(-1.973, 0, notch, clockwise: false);
    path.lineTo(6.396, 21.01);
    arc(-0.77, -0.56, tip);
    path.relativeLineTo(0.881, -5.139);
    arc(-0.611, -1.879, notch, clockwise: false);
    path.lineTo(2.16, 9.795);
    arc(0.294, -0.906, tip);
    path.relativeLineTo(5.165, -0.755);
    arc(1.597, -1.16, notch, clockwise: false);
    return path..close();
  }

  @override
  void paint(Canvas canvas, Size size) {
    canvas
      ..scale(size.width / 24)
      ..drawPath(_star, Paint()..color = fill)
      ..drawPath(
        _star,
        Paint()
          ..color = color
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2
          ..strokeJoin = StrokeJoin.round,
      );
  }

  @override
  bool shouldRepaint(_StarPainter oldDelegate) =>
      color != oldDelegate.color || fill != oldDelegate.fill;
}
