// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file inline_link.dart
// @description Link inside a text or on its own, with an icon on either side:
// what OhmyuiLink and OhmyuiEmail share.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import 'link.dart';

/// Text to press, underlined under the mouse.
class InlineLink extends StatelessWidget {
  /// Creates a link.
  const InlineLink({
    super.key,
    required this.label,
    required this.semanticLabel,
    this.url,
    required this.variant,
    required this.size,
    this.startIcon,
    this.endIcon,
    required this.iconScale,
    required this.gap,
    this.underline = true,
    required this.onPressed,
  });

  /// Visible text.
  final String label;

  /// Name that screen readers read.
  final String semanticLabel;

  /// Address of the link, for the browser.
  final Uri? url;

  /// Color variant.
  final OhmyuiLinkVariant variant;

  /// Size of the text and of the icon.
  final OhmyuiLinkSize size;

  /// Icon before the text.
  final IconData? startIcon;

  /// Icon after the text.
  final IconData? endIcon;

  /// Size of the icon, as a part of the size of the text.
  final double iconScale;

  /// Space between the text and the icon, as a part of the size of the text.
  final double gap;

  /// Whether the text is underlined under the mouse.
  final bool underline;

  /// Called when the link is pressed.
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final (Color color, Color active, Color focus) = _colorsOf(theme.colors);
    final double fontSize = switch (size) {
      OhmyuiLinkSize.sm => OhmyuiTokens.fontSizeSm,
      OhmyuiLinkSize.md => OhmyuiTokens.fontSizeMd,
      OhmyuiLinkSize.lg => OhmyuiTokens.fontSizeLg,
    };
    final double iconSize =
        MediaQuery.textScalerOf(context).scale(fontSize) * iconScale;
    // A larger touch area would move the lines of the text around the link
    // apart.
    final bool insideText =
        context.findAncestorWidgetOfExactType<RichText>() != null;

    // Keep the size of the content also where the container asks to fill it.
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: Pressable(
        label: semanticLabel,
        semantics: SemanticsProperties(link: true, linkUrl: url),
        enlarged: !insideText,
        onPressed: (Offset? position) => onPressed(),
        builder: (BuildContext context, Set<WidgetState> states) {
          final bool isActive =
              states.contains(WidgetState.hovered) ||
              states.contains(WidgetState.pressed);
          return CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusXs,
              ringColor: states.contains(WidgetState.focused) ? focus : null,
              ringWidth: OhmyuiTokens.borderWidthSm,
              ringOffset: OhmyuiTokens.spacing0_5,
            ),
            child: TweenAnimationBuilder<double>(
              tween: Tween<double>(end: isActive ? 1 : 0),
              duration: OhmyuiTokens.transitionDurationNormal,
              curve: OhmyuiTokens.transitionEasingEaseInOut,
              builder: (BuildContext context, double t, Widget? child) {
                final Color current = Color.lerp(color, active, t)!;
                return Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: gap * fontSize,
                  children: <Widget>[
                    if (startIcon != null)
                      Icon(startIcon, size: iconSize, color: current),
                    Flexible(
                      child: Text(
                        label,
                        style: TextStyle(
                          color: current,
                          fontFamily: theme.bodyFontFamily,
                          fontSize: fontSize,
                          fontWeight: OhmyuiTokens.fontWeightMedium,
                          decoration: underline
                              ? TextDecoration.underline
                              : TextDecoration.none,
                          decorationColor: current.withValues(
                            alpha: current.a * t,
                          ),
                        ),
                      ),
                    ),
                    if (endIcon != null)
                      Icon(endIcon, size: iconSize, color: current),
                  ],
                );
              },
            ),
          );
        },
      ),
    );
  }

  /// Color of the link, the one under the mouse and the one of the focus ring.
  (Color, Color, Color) _colorsOf(OhmyuiColors colors) {
    final OhmyuiNeutralColors neutral = colors.neutral;
    return switch (variant) {
      OhmyuiLinkVariant.primary => (
        colors.primary.strong,
        colors.primary.text,
        colors.primary.focus,
      ),
      OhmyuiLinkVariant.secondary => (
        colors.secondary.strong,
        colors.secondary.text,
        colors.secondary.focus,
      ),
      OhmyuiLinkVariant.neutral => (
        neutral.shade600,
        neutral.shade900,
        colors.ghostFocus,
      ),
      OhmyuiLinkVariant.ghost => (
        neutral.shade500,
        neutral.shade700,
        colors.ghostFocus,
      ),
    };
  }
}
