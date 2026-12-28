// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_parts.dart
// @description Parts that the ready-made cards share: the tile with an icon and
// the texts.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import 'card.dart';
import 'card_surface.dart';

/// Colored tile with an icon.
class CardIcon extends StatelessWidget {
  /// Creates a tile.
  const CardIcon(
    this.icon, {
    super.key,
    required this.variant,
    required this.size,
    this.radius = OhmyuiTokens.radiusMd,
    this.iconSize = OhmyuiTokens.iconSizeXl,
  });

  /// Icon, which the tile gives its size and its color.
  final Widget icon;

  /// Color variant of the card.
  final OhmyuiCardVariant variant;

  /// Side of the tile.
  final double size;

  /// Radius of the corners.
  final double radius;

  /// Size of the icon.
  final double iconSize;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isNeutral = variant == OhmyuiCardVariant.neutral;
    final OhmyuiColorSet color =
        colorOfCard(theme.colors, variant) ?? theme.colors.primary;
    return ExcludeSemantics(
      child: CustomPaint(
        painter: SurfacePainter(
          radius: radius,
          color: theme.isDark ? neutral.shade300 : neutral.shade200,
          gradient: isNeutral
              ? null
              : DiagonalGradient(color.light, color.dark),
        ),
        child: SizedBox.square(
          dimension: size,
          child: Center(
            child: IconTheme.merge(
              data: IconThemeData(
                size: iconSize,
                color: isNeutral ? neutral.shade500 : color.text,
              ),
              child: icon,
            ),
          ),
        ),
      ),
    );
  }
}

/// Text of a card.
class CardText extends StatelessWidget {
  /// Creates a text.
  const CardText(
    this.text, {
    super.key,
    required this.size,
    this.weight = OhmyuiTokens.fontWeightRegular,
    this.height,
    this.color,
    this.isItalic = false,
    this.isTruncated = false,
  });

  /// Text to show.
  final String text;

  /// Size of the text.
  final double size;

  /// Weight of the text.
  final FontWeight weight;

  /// Height of the lines, as a multiple of the size.
  final double? height;

  /// Color of the text. When null, the one of the titles.
  final Color? color;

  /// Whether the text is in italics.
  final bool isItalic;

  /// Whether the text stays on one line.
  final bool isTruncated;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return Text(
      text,
      maxLines: isTruncated ? 1 : null,
      overflow: isTruncated ? TextOverflow.ellipsis : null,
      style: TextStyle(
        color: color ?? theme.colors.textDefault,
        fontFamily: theme.bodyFontFamily,
        fontSize: size,
        fontWeight: weight,
        fontStyle: isItalic ? FontStyle.italic : null,
        height: height,
        leadingDistribution: TextLeadingDistribution.even,
      ),
    );
  }
}
