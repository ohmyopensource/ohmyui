// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file list_row.dart
// @description Look of a row of OhmyuiList: the avatar or the icon, the texts,
// the badge and the marks, on a background that shows its state.

import 'package:flutter/widgets.dart';

import '../avatar/avatar.dart';
import '../badge/badge.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/gradient_tile.dart';
import '../utils/touch_target.dart';
import 'list_item.dart';

/// Measures of the rows of a list, in pixels.
typedef ListMetrics = ({
  double fontSize,
  double descriptionFontSize,
  double metaFontSize,
  double paddingY,
  double paddingX,
  double gap,
  double cardGap,
  double tile,
  double icon,
  double endIcon,
  OhmyuiAvatarSize avatar,
});

/// Colors of a list.
typedef ListColors = ({
  OhmyuiColorSet color,
  bool isNeutral,
  OhmyuiAvatarVariant avatar,
  OhmyuiBadgeVariant badge,
});

/// Row of a list, in one of its states.
class ListRow extends StatelessWidget {
  /// Creates a row.
  const ListRow({
    super.key,
    required this.metrics,
    required this.colors,
    required this.isCard,
    this.isTinted = false,
    this.isUsable = false,
    this.states = const <WidgetState>{},
    required this.child,
  });

  static const double _accentWidth = 3;

  /// Width of the border of a card.
  static const double borderWidth = 1.5;

  /// Measures of the list.
  final ListMetrics metrics;

  /// Colors of the list.
  final ListColors colors;

  /// Whether the row is a card.
  final bool isCard;

  /// Whether the row has the color of the chosen ones.
  final bool isTinted;

  /// Whether the row can be pressed when it is not disabled.
  final bool isUsable;

  /// Current states of the row.
  final Set<WidgetState> states;

  /// Content of the row.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final Color light = colors.color.light;
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    Color background = !isCard
        ? const Color(0x00000000)
        : theme.isDark
        ? neutral.shade100
        : neutral.shade0;
    if (isTinted) {
      background = Color.alphaBlend(
        light.withValues(alpha: theme.isDark ? 0.28 : 0.24),
        background,
      );
    }
    // The mouse adds its color, so it shows on the chosen rows too.
    if (isActive) {
      background = Color.alphaBlend(
        light.withValues(alpha: theme.isDark ? 0.14 : 0.1),
        background,
      );
    }
    final double border = isCard ? borderWidth : 0;
    final double radius = isCard ? OhmyuiTokens.radiusMd : 0;
    return Opacity(
      opacity: states.contains(WidgetState.disabled) ? 0.5 : 1,
      child: CustomPaint(
        painter: SurfacePainter(
          radius: radius,
          color: background,
          borderColor: isCard ? theme.colors.borderDefault : null,
          borderWidth: border,
          shadows: isCard ? OhmyuiTokens.shadowSm : const <BoxShadow>[],
        ),
        foregroundPainter: _MarksPainter(
          radius: radius,
          border: border,
          accentColor: isTinted ? colors.color.strong : null,
          ringColor: states.contains(WidgetState.focused)
              ? colors.color.focus
              : null,
          direction: Directionality.of(context),
        ),
        child: ConstrainedBox(
          constraints: BoxConstraints(
            minHeight: isUsable ? touchTargetSize : 0,
          ),
          child: Padding(
            padding: EdgeInsets.symmetric(
              vertical: metrics.paddingY + border,
              horizontal: metrics.paddingX + border,
            ),
            child: Align(
              alignment: AlignmentDirectional.centerStart,
              heightFactor: 1,
              child: child,
            ),
          ),
        ),
      ),
    );
  }
}

/// Avatar or icon, texts, badge and mark of a row.
class ListRowContent extends StatelessWidget {
  /// Creates the content of a row.
  const ListRowContent({
    super.key,
    required this.item,
    required this.metrics,
    required this.colors,
    required this.isTinted,
    required this.isChosen,
    required this.isLink,
  });

  /// The row.
  final OhmyuiListItem item;

  /// Measures of the list.
  final ListMetrics metrics;

  /// Colors of the list.
  final ListColors colors;

  /// Whether the row has the color of the chosen ones.
  final bool isTinted;

  /// Whether the row has a check.
  final bool isChosen;

  /// Whether the row has the arrow of a link.
  final bool isLink;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    // The texts keep their contrast on the color of a chosen row.
    final Color secondary = isTinted
        ? theme.colors.textDefault
        : theme.colors.textSubtle;
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    return Row(
      spacing: metrics.gap,
      children: <Widget>[
        ?_lead(theme),
        Expanded(child: _texts(theme, secondary)),
        if (item.meta != '' || item.badge != '' || isChosen || isLink)
          Row(
            mainAxisSize: MainAxisSize.min,
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              if (item.meta != '')
                Text(
                  item.meta,
                  style: TextStyle(
                    color: secondary,
                    fontSize: metrics.metaFontSize,
                    fontFeatures: const <FontFeature>[
                      FontFeature.tabularFigures(),
                    ],
                  ),
                ),
              if (item.badge != '')
                OhmyuiBadge(
                  label: item.badge,
                  size: OhmyuiBadgeSize.sm,
                  variant: item.badgeVariant ?? colors.badge,
                ),
              if (isChosen)
                Icon(
                  OhmyuiIcons.check,
                  size: metrics.endIcon,
                  color: colors.color.strong,
                )
              else if (isLink)
                Icon(
                  isLtr ? OhmyuiIcons.chevronRight : OhmyuiIcons.chevronLeft,
                  size: metrics.endIcon,
                  color: secondary,
                ),
            ],
          ),
      ],
    );
  }

  Widget? _lead(OhmyuiThemeData theme) {
    if (item.avatar case final OhmyuiListItemAvatar avatar) {
      return OhmyuiAvatar(
        image: avatar.image,
        name: avatar.name != '' ? avatar.name : item.title,
        dotStatus: avatar.status,
        size: metrics.avatar,
        variant: colors.avatar,
      );
    }
    if (item.icon case final Widget icon) {
      return GradientTile(
        icon: icon,
        color: colors.color,
        isNeutral: colors.isNeutral,
        neutralIconColor: theme.colors.textMuted,
        size: metrics.tile,
        iconSize: metrics.icon,
        radius: OhmyuiTokens.radiusMd,
      );
    }
    return null;
  }

  Widget _texts(OhmyuiThemeData theme, Color secondary) => Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.start,
    spacing: 0.125 * metrics.fontSize,
    children: <Widget>[
      Text(
        item.title,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: TextStyle(
          fontFamily: theme.headingFontFamily,
          fontWeight: OhmyuiTokens.fontWeightSemibold,
          height: OhmyuiTokens.fontLineHeightSnug,
        ),
      ),
      if (item.description != '')
        Text(
          item.description,
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
          style: TextStyle(
            color: secondary,
            fontSize: metrics.descriptionFontSize,
          ),
        ),
    ],
  );
}

/// Paints the bar at the start of a chosen row, and the ring of the focus
/// inside the row.
class _MarksPainter extends CustomPainter {
  const _MarksPainter({
    required this.radius,
    required this.border,
    required this.accentColor,
    required this.ringColor,
    required this.direction,
  });

  final double radius;

  /// Width of the border of the row, which the bar does not cover.
  final double border;
  final Color? accentColor;
  final Color? ringColor;
  final TextDirection direction;

  @override
  void paint(Canvas canvas, Size size) {
    if (accentColor case final Color color) {
      final Rect inside = (Offset.zero & size).deflate(border);
      const double width = ListRow._accentWidth;
      canvas
        ..save()
        ..clipRRect(
          RRect.fromRectAndRadius(
            Offset.zero & size,
            Radius.circular(radius),
          ).deflate(border),
        )
        ..drawRect(
          direction == TextDirection.ltr
              ? Rect.fromLTWH(inside.left, inside.top, width, inside.height)
              : Rect.fromLTWH(
                  inside.right - width,
                  inside.top,
                  width,
                  inside.height,
                ),
          Paint()..color = color,
        )
        ..restore();
    }
    SurfacePainter(
      radius: radius,
      ringColor: ringColor,
      ringOffset: -3,
    ).paint(canvas, size);
  }

  @override
  bool shouldRepaint(_MarksPainter oldDelegate) =>
      radius != oldDelegate.radius ||
      border != oldDelegate.border ||
      accentColor != oldDelegate.accentColor ||
      ringColor != oldDelegate.ringColor ||
      direction != oldDelegate.direction;
}
