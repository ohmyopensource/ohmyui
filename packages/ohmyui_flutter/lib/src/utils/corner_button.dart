// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file corner_button.dart
// @description Close button in the corner of a box, such as a toast or an
// alert, whose touch area reaches the edges of the box.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import 'css_paint.dart';
import 'pressable.dart';
import 'touch_target.dart';

/// Close button in the top corner of a box, on the side where the text ends.
class CornerButton extends StatelessWidget {
  /// Creates a button.
  const CornerButton({
    super.key,
    required this.label,
    required this.color,
    required this.top,
    required this.end,
    this.radius = OhmyuiTokens.radiusXs,
    this.ringOffset = 2,
    this.ringColor,
    this.restOpacity = 1,
    required this.onPressed,
  });

  /// Side of the button, without its touch area.
  static const double size = OhmyuiTokens.spacing6;

  /// Name that screen readers read.
  final String label;

  /// Color of the icon.
  final Color color;

  /// Space above the button.
  final double top;

  /// Space between the button and the side of the box.
  final double end;

  /// Radius of the corners.
  final double radius;

  /// Space between the button and the focus ring.
  final double ringOffset;

  /// Color of the focus ring. When null, the one of the icon.
  final Color? ringColor;

  /// Opacity of the icon when nobody uses the button.
  final double restOpacity;

  /// Called when the button is pressed.
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final bool isDark = OhmyuiTheme.of(context).isDark;
    return Pressable(
      label: label,
      onPressed: (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return SizedBox(
          width: math.max(size + end, touchTargetSize),
          height: math.max(size + top, touchTargetSize),
          child: Align(
            alignment: AlignmentDirectional.topEnd,
            child: Padding(
              padding: EdgeInsetsDirectional.only(top: top, end: end),
              child: CustomPaint(
                painter: SurfacePainter(
                  radius: radius,
                  color: !isActive
                      ? null
                      : isDark
                      ? const Color.fromRGBO(255, 255, 255, 0.12)
                      : const Color.fromRGBO(0, 0, 0, 0.08),
                  ringColor: states.contains(WidgetState.focused)
                      ? ringColor ?? color
                      : null,
                  ringWidth: 2,
                  ringOffset: ringOffset,
                ),
                child: SizedBox.square(
                  dimension: size,
                  child: Center(
                    child: Opacity(
                      opacity: states.isEmpty ? restOpacity : 1,
                      child: Icon(
                        OhmyuiIcons.x,
                        size: OhmyuiTokens.iconSizeSm,
                        color: color,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}
