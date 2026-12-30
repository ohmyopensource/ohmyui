// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file round_button.dart
// @description Round button with an icon, for the controls over a carousel or
// an image.

import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';
import 'css_paint.dart';
import 'pressable.dart';

/// Round button with an icon. It keeps the focus while it is disabled, so that
/// the keyboard does not lose its place at the end of a row.
class RoundButton extends StatelessWidget {
  /// Creates a button.
  const RoundButton({
    super.key,
    required this.label,
    required this.icon,
    required this.size,
    required this.iconSize,
    required this.iconColor,
    required this.color,
    required this.activeColor,
    this.borderColor,
    this.shadows = const <BoxShadow>[],
    required this.ringColor,
    this.autofocus = false,
    required this.onPressed,
  });

  /// Name that screen readers read.
  final String label;

  /// Icon of the button.
  final IconData icon;

  /// Side of the button, without its touch area.
  final double size;

  /// Side of the icon.
  final double iconSize;

  /// Color of the icon.
  final Color iconColor;

  /// Color of the background.
  final Color color;

  /// Color of the background under the mouse, or while it is pressed.
  final Color activeColor;

  /// Color of the border. Without a color there is no border.
  final Color? borderColor;

  /// Shadows around the button.
  final List<BoxShadow> shadows;

  /// Color of the focus ring.
  final Color ringColor;

  /// Whether the button takes the focus when it appears.
  final bool autofocus;

  /// Called on a tap. When null, the button is disabled.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final VoidCallback? onPressed = this.onPressed;
    return Pressable(
      label: label,
      focusable: true,
      autofocus: autofocus,
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) => Opacity(
        opacity: onPressed == null ? 0.4 : 1,
        child: CustomPaint(
          painter: SurfacePainter(
            radius: OhmyuiTokens.radiusFull,
            color:
                states.contains(WidgetState.hovered) ||
                    states.contains(WidgetState.pressed)
                ? activeColor
                : color,
            borderColor: borderColor,
            borderWidth: 1,
            shadows: shadows,
            ringColor: states.contains(WidgetState.focused) ? ringColor : null,
            ringOffset: 0,
          ),
          child: SizedBox.square(
            dimension: size,
            child: Icon(icon, size: iconSize, color: iconColor),
          ),
        ),
      ),
    );
  }
}
