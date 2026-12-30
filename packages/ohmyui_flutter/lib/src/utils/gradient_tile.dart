// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file gradient_tile.dart
// @description Tile with an icon, in the gradient of a color or in gray.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import 'css_paint.dart';

/// Square with an icon, which screen readers do not read.
class GradientTile extends StatelessWidget {
  /// Creates a square with an icon.
  const GradientTile({
    super.key,
    required this.icon,
    required this.color,
    this.isNeutral = false,
    required this.neutralIconColor,
    required this.size,
    required this.iconSize,
    required this.radius,
    this.shadows = const <BoxShadow>[],
  });

  /// The icon, which gets its size and its color.
  final Widget icon;

  /// Colors of the gradient and of the icon.
  final OhmyuiColorSet color;

  /// Whether the tile is gray, in place of the gradient.
  final bool isNeutral;

  /// Color of the icon on a gray tile.
  final Color neutralIconColor;

  /// Side of the square.
  final double size;

  /// Size of the icon.
  final double iconSize;

  /// Radius of the corners.
  final double radius;

  /// Shadows around the square.
  final List<BoxShadow> shadows;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    return ExcludeSemantics(
      child: CustomPaint(
        painter: SurfacePainter(
          radius: radius,
          color: theme.isDark ? neutral.shade300 : neutral.shade200,
          gradient: isNeutral
              ? null
              : DiagonalGradient(color.light, color.dark),
          shadows: shadows,
        ),
        child: SizedBox.square(
          dimension: size,
          child: Center(
            child: IconTheme.merge(
              data: IconThemeData(
                size: iconSize,
                color: isNeutral ? neutralIconColor : color.text,
              ),
              child: icon,
            ),
          ),
        ),
      ),
    );
  }
}
