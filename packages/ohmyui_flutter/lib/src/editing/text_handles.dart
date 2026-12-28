// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file text_handles.dart
// @description What helps to select a text with the fingers: the handles at the
// ends of the selection, as Android and iOS draw them, and the magnifier above
// the finger.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../utils/css_paint.dart';
import '../utils/touch_target.dart';

/// Handles of a selected text: drops on Android, bars with a ball on iOS and
/// nothing with a mouse. They have the color of the cursor.
class TextHandles extends TextSelectionControls
    with TextSelectionHandleControls {
  /// Creates the handles.
  TextHandles();

  /// Side of a drop.
  static const double _drop = 22;

  /// Diameter of a ball.
  static const double _ball = 12;

  /// Part of a ball that covers its bar.
  static const double _overlap = 1.5;

  @override
  Size getHandleSize(double textLineHeight) => switch (defaultTargetPlatform) {
    TargetPlatform.android ||
    TargetPlatform.fuchsia => const Size.square(_drop),
    TargetPlatform.iOS => Size(_ball, textLineHeight + _ball - _overlap),
    TargetPlatform.linux ||
    TargetPlatform.macOS ||
    TargetPlatform.windows => Size.zero,
  };

  // The point of the handle that touches the text.
  @override
  Offset getHandleAnchor(TextSelectionHandleType type, double textLineHeight) {
    final Size size = getHandleSize(textLineHeight);
    return switch (defaultTargetPlatform) {
      TargetPlatform.android || TargetPlatform.fuchsia => switch (type) {
        TextSelectionHandleType.left => Offset(size.width, 0),
        TextSelectionHandleType.right => Offset.zero,
        TextSelectionHandleType.collapsed => Offset(size.width / 2, -4),
      },
      TargetPlatform.iOS => Offset(size.width / 2, switch (type) {
        TextSelectionHandleType.left => size.height,
        TextSelectionHandleType.right => textLineHeight,
        TextSelectionHandleType.collapsed => (textLineHeight + size.height) / 2,
      }),
      TargetPlatform.linux ||
      TargetPlatform.macOS ||
      TargetPlatform.windows => Offset.zero,
    };
  }

  @override
  Widget buildHandle(
    BuildContext context,
    TextSelectionHandleType type,
    double textLineHeight, [
    VoidCallback? onTap,
  ]) {
    final bool isIos = defaultTargetPlatform == TargetPlatform.iOS;
    final Widget area = SizedBox.fromSize(size: getHandleSize(textLineHeight));
    // iOS does not draw the handle of the cursor, which can be dragged anyway.
    if (isIos && type == TextSelectionHandleType.collapsed) return area;
    return CustomPaint(
      painter: _HandlePainter(
        type: type,
        color: DefaultSelectionStyle.of(context).cursorColor!,
        isBar: isIos,
      ),
      child: isIos
          ? area
          : GestureDetector(
              behavior: HitTestBehavior.translucent,
              onTap: onTap,
              child: area,
            ),
    );
  }
}

class _HandlePainter extends CustomPainter {
  const _HandlePainter({
    required this.type,
    required this.color,
    required this.isBar,
  });

  final TextSelectionHandleType type;
  final Color color;
  final bool isBar;

  @override
  void paint(Canvas canvas, Size size) {
    final Paint paint = Paint()..color = color;
    final Offset center = size.center(Offset.zero);
    if (isBar) {
      final double radius = size.width / 2;
      final bool ballAbove = type == TextSelectionHandleType.left;
      final Path path = Path()
        ..addOval(
          Rect.fromCircle(
            center: Offset(radius, ballAbove ? radius : size.height - radius),
            radius: radius,
          ),
        )
        ..addRect(
          Rect.fromLTRB(
            radius - 1,
            ballAbove ? size.width - TextHandles._overlap : 0,
            radius + 1,
            ballAbove
                ? size.height
                : size.height - size.width + TextHandles._overlap,
          ),
        );
      canvas.drawPath(path, paint);
      return;
    }

    // A circle with one corner, which points to the text.
    const Radius round = Radius.circular(TextHandles._drop / 2);
    final bool pointsRight = type == TextSelectionHandleType.left;
    canvas.save();
    if (type == TextSelectionHandleType.collapsed) {
      canvas
        ..translate(center.dx, center.dy)
        ..rotate(math.pi / 4)
        ..translate(-center.dx, -center.dy);
    }
    canvas
      ..drawRRect(
        RRect.fromRectAndCorners(
          Offset.zero & size,
          topLeft: pointsRight ? round : Radius.zero,
          topRight: pointsRight ? Radius.zero : round,
          bottomLeft: round,
          bottomRight: round,
        ),
        paint,
      )
      ..restore();
  }

  @override
  bool shouldRepaint(_HandlePainter oldDelegate) =>
      type != oldDelegate.type ||
      color != oldDelegate.color ||
      isBar != oldDelegate.isBar;
}

/// Magnifier above the finger that moves the cursor or a handle, on Android and
/// iOS. The configuration is always the same object: with a new one, a text that
/// is built again closes its handles and its menu.
TextMagnifierConfiguration get textMagnifier =>
    defaultTargetPlatform == TargetPlatform.iOS
    ? _iosMagnifier
    : _androidMagnifier;

const TextMagnifierConfiguration _iosMagnifier = TextMagnifierConfiguration(
  magnifierBuilder: _buildMagnifier,
);

const TextMagnifierConfiguration _androidMagnifier = TextMagnifierConfiguration(
  shouldDisplayHandlesInMagnifier: false,
  magnifierBuilder: _buildMagnifier,
);

Widget? _buildMagnifier(
  BuildContext context,
  MagnifierController controller,
  ValueNotifier<MagnifierInfo> info,
) => isTouchPlatform ? _Magnifier(info: info) : null;

class _Magnifier extends StatelessWidget {
  const _Magnifier({required this.info});

  static const Size _size = Size(84, 40);
  static const double _scale = 1.25;

  /// Space between the magnifier and the center of the line.
  static const double _distance = 22;

  final ValueNotifier<MagnifierInfo> info;

  @override
  Widget build(BuildContext context) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final Rect screen = Offset.zero & MediaQuery.sizeOf(context);
    return ValueListenableBuilder<MagnifierInfo>(
      valueListenable: info,
      builder: (BuildContext context, MagnifierInfo info, Widget? child) {
        final Offset focalPoint = Offset(
          clampDouble(
            info.globalGesturePosition.dx,
            info.currentLineBoundaries.left,
            info.currentLineBoundaries.right,
          ),
          info.caretRect.center.dy,
        );
        final Rect place = MagnifierController.shiftWithinBounds(
          bounds: screen,
          rect: Rect.fromCenter(
            center: focalPoint - Offset(0, _distance + _size.height / 2),
            width: _size.width,
            height: _size.height,
          ),
        );
        return Positioned(
          left: place.left,
          top: place.top,
          child: RawMagnifier(
            size: _size,
            magnificationScale: _scale,
            focalPointOffset: focalPoint - place.center,
            clipBehavior: Clip.hardEdge,
            decoration: MagnifierDecoration(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(_size.height / 2),
                side: BorderSide(color: colors.borderStrong),
              ),
              shadows: <BoxShadow>[
                cssShadow(const Color(0x33000000), y: 2, blur: 8),
              ],
            ),
          ),
        );
      },
    );
  }
}
