// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file color_paint.dart
// @description Drawings of the color field: the sample of a color over a
// checkerboard, the area of the saturation and of the brightness, and the
// tracks of the sliders, with their thumbs.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/tokens.dart';

// The ends of the color model: they are the same in the dark theme.
const Color _white = Color(0xFFFFFFFF);
const Color _black = Color(0xFF000000);

/// Border of a thumb.
const double _thumbBorder = 2;

/// Paints the squares that show through a color with an opacity.
void _paintChecker(Canvas canvas, RRect box) {
  const double side = 4;
  final Paint gray = Paint()..color = const Color(0xFFCCCCCC);
  canvas
    ..save()
    ..clipRRect(box)
    ..drawPaint(Paint()..color = _white);
  final Rect area = box.outerRect;
  for (int row = 0; row * side < area.height; row++) {
    for (
      int column = row.isEven ? 1 : 0;
      column * side < area.width;
      column += 2
    ) {
      canvas.drawRect(
        area.topLeft + Offset(column * side, row * side) &
            const Size.square(side),
        gray,
      );
    }
  }
  canvas.restore();
}

/// Paints a thin line around a color and one inside it: a color like the one
/// behind it stays visible.
void _paintEdge(
  Canvas canvas,
  RRect box, {
  double inset = 0,
  required bool isDark,
}) {
  final Color color = isDark ? _white : _black;
  final RRect inner = box.deflate(inset);
  canvas
    ..drawDRRect(
      box.inflate(1),
      box,
      Paint()..color = color.withValues(alpha: 0.4),
    )
    ..drawDRRect(
      inner,
      inner.deflate(1),
      Paint()..color = color.withValues(alpha: 0.3),
    );
}

/// Paints a round thumb. Without a [color] what is behind it shows.
void _paintThumb(
  Canvas canvas,
  Offset center,
  double size, {
  Color? color,
  Color? ringColor,
  required bool isDark,
}) {
  final RRect box = RRect.fromRectAndRadius(
    Rect.fromCircle(center: center, radius: size / 2),
    Radius.circular(size / 2),
  );
  if (ringColor != null) {
    canvas.drawDRRect(box.inflate(4), box, Paint()..color = ringColor);
  }
  if (color != null) canvas.drawRRect(box, Paint()..color = color);
  canvas.drawDRRect(box, box.deflate(_thumbBorder), Paint()..color = _white);
  _paintEdge(canvas, box, inset: _thumbBorder, isDark: isDark);
}

/// Sample of a color.
class ColorSample extends StatelessWidget {
  /// Creates a sample.
  const ColorSample({
    super.key,
    required this.color,
    required this.size,
    required this.radius,
    this.child,
  });

  /// The color. When null, a line tells that there is none.
  final Color? color;

  /// Side of the sample.
  final double size;

  /// Radius of the corners.
  final double radius;

  /// Content above the color.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return CustomPaint(
      painter: _SamplePainter(
        color: color,
        lineColor: theme.colors.error.strong,
        radius: radius,
        isDark: theme.isDark,
      ),
      child: SizedBox.square(dimension: size, child: child),
    );
  }
}

class _SamplePainter extends CustomPainter {
  const _SamplePainter({
    required this.color,
    required this.lineColor,
    required this.radius,
    required this.isDark,
  });

  final Color? color;
  final Color lineColor;
  final double radius;
  final bool isDark;

  @override
  void paint(Canvas canvas, Size size) {
    final RRect box = RRect.fromRectAndRadius(
      Offset.zero & size,
      Radius.circular(math.min(radius, size.shortestSide / 2)),
    );
    if (color?.a != 1) _paintChecker(canvas, box);
    if (color case final Color color) {
      canvas.drawRRect(box, Paint()..color = color);
    } else {
      canvas
        ..save()
        ..clipRRect(box)
        ..drawLine(
          size.bottomLeft(Offset.zero),
          size.topRight(Offset.zero),
          Paint()
            ..color = lineColor
            ..strokeWidth = 2,
        )
        ..restore();
    }
    _paintEdge(canvas, box, isDark: isDark);
  }

  @override
  bool shouldRepaint(_SamplePainter oldDelegate) =>
      color != oldDelegate.color ||
      lineColor != oldDelegate.lineColor ||
      radius != oldDelegate.radius ||
      isDark != oldDelegate.isDark;
}

/// Paints the saturations of a hue from left to right and its brightness from
/// bottom to top, with the thumb on the chosen color.
class ColorAreaPainter extends CustomPainter {
  /// Creates the painter.
  const ColorAreaPainter({
    required this.color,
    required this.thumbSize,
    required this.ringColor,
    required this.isDark,
  });

  /// Chosen color.
  final HSVColor color;

  /// Diameter of the thumb.
  final double thumbSize;

  /// Color of the focus ring, or null without the focus.
  final Color? ringColor;

  /// Whether the theme is dark.
  final bool isDark;

  @override
  void paint(Canvas canvas, Size size) {
    final Rect rect = Offset.zero & size;
    final RRect box = RRect.fromRectAndRadius(
      rect,
      const Radius.circular(OhmyuiTokens.radiusMd),
    );
    canvas
      ..drawRRect(
        box,
        Paint()
          ..shader = LinearGradient(
            colors: <Color>[
              _white,
              HSVColor.fromAHSV(1, color.hue, 1, 1).toColor(),
            ],
          ).createShader(rect),
      )
      ..drawRRect(
        box,
        Paint()
          ..shader = LinearGradient(
            begin: Alignment.bottomCenter,
            end: Alignment.topCenter,
            colors: <Color>[_black, _black.withValues(alpha: 0)],
          ).createShader(rect),
      );
    _paintEdge(canvas, box, isDark: isDark);
    _paintThumb(
      canvas,
      Offset(color.saturation * size.width, (1 - color.value) * size.height),
      thumbSize,
      color: color.withAlpha(1).toColor(),
      ringColor: ringColor,
      isDark: isDark,
    );
  }

  @override
  bool shouldRepaint(ColorAreaPainter oldDelegate) =>
      color != oldDelegate.color ||
      thumbSize != oldDelegate.thumbSize ||
      ringColor != oldDelegate.ringColor ||
      isDark != oldDelegate.isDark;
}

/// Paints the track of a slider in the middle of its height, with the thumb.
class ColorTrackPainter extends CustomPainter {
  /// Creates the painter.
  const ColorTrackPainter({
    required this.colors,
    required this.share,
    required this.height,
    required this.thumbSize,
    required this.ringColor,
    required this.isDark,
  });

  /// Colors of every hue, from red to red.
  static final List<Color> hues = <Color>[
    for (int hue = 0; hue <= 360; hue += 60)
      HSVColor.fromAHSV(1, hue.toDouble(), 1, 1).toColor(),
  ];

  /// Colors of the track, from left to right.
  final List<Color> colors;

  /// Place of the thumb, from 0 to 1.
  final double share;

  /// Height of the track.
  final double height;

  /// Diameter of the thumb.
  final double thumbSize;

  /// Color of the focus ring, or null without the focus.
  final Color? ringColor;

  /// Whether the theme is dark.
  final bool isDark;

  @override
  void paint(Canvas canvas, Size size) {
    final Rect rect = Rect.fromLTWH(
      0,
      (size.height - height) / 2,
      size.width,
      height,
    );
    final RRect box = RRect.fromRectAndRadius(
      rect,
      Radius.circular(height / 2),
    );
    if (colors.any((Color color) => color.a < 1)) _paintChecker(canvas, box);
    canvas.drawRRect(
      box,
      Paint()..shader = LinearGradient(colors: colors).createShader(rect),
    );
    _paintEdge(canvas, box, isDark: isDark);
    _paintThumb(
      canvas,
      Offset(thumbSize / 2 + share * (size.width - thumbSize), size.height / 2),
      thumbSize,
      ringColor: ringColor,
      isDark: isDark,
    );
  }

  @override
  bool shouldRepaint(ColorTrackPainter oldDelegate) =>
      colors != oldDelegate.colors ||
      share != oldDelegate.share ||
      height != oldDelegate.height ||
      thumbSize != oldDelegate.thumbSize ||
      ringColor != oldDelegate.ringColor ||
      isDark != oldDelegate.isDark;
}
