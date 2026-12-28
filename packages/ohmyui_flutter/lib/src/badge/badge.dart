// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file badge.dart
// @description OhmyuiBadge: a label, a counter or a status dot in eleven color
// variants, four sizes and three shapes, with an icon on either side and a
// remove button.

import 'dart:math' as math;
import 'dart:ui' show SemanticsRole;

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Color variant of an [OhmyuiBadge].
enum OhmyuiBadgeVariant {
  /// Filled with the primary color.
  primary,

  /// Filled with the secondary color.
  secondary,

  /// Filled with the tertiary color.
  tertiary,

  /// Filled with the success color.
  success,

  /// Filled with the warning color.
  warning,

  /// Filled with the error color.
  error,

  /// Filled with the info color.
  info,

  /// Gray text and border on a transparent background.
  ghost,

  /// Primary text and border on a transparent background.
  outline,

  /// Primary text without a border.
  flat,

  /// Filled with gray.
  neutral,
}

/// Size of an [OhmyuiBadge].
enum OhmyuiBadgeSize {
  /// 18 pixels high.
  xs,

  /// 22 pixels high.
  sm,

  /// 26 pixels high.
  md,

  /// 32 pixels high.
  lg,
}

/// Shape of an [OhmyuiBadge].
enum OhmyuiBadgeShape {
  /// Round ends.
  pill,

  /// Rounded corners.
  rounded,

  /// Slightly rounded corners.
  square,
}

/// Side of the label where the icon of an [OhmyuiBadge] is.
enum OhmyuiBadgeIconPosition {
  /// Before the label: on the left where the text goes from left to right.
  start,

  /// After the label.
  end,
}

/// Badge with a label, a counter or a status dot.
///
/// It takes the width of its content. With [onRemoved] it has a remove button.
///
/// ```dart
/// const OhmyuiBadge(label: 'Enrolled', variant: .success)
/// ```
class OhmyuiBadge extends StatelessWidget {
  /// Creates a badge.
  const OhmyuiBadge({
    super.key,
    this.label = '',
    this.count = 0,
    this.maxCount = 99,
    this.variant = OhmyuiBadgeVariant.primary,
    this.size = OhmyuiBadgeSize.md,
    this.shape = OhmyuiBadgeShape.pill,
    this.icon,
    this.iconPosition = OhmyuiBadgeIconPosition.start,
    this.dot = false,
    this.semanticLabel = '',
    this.onRemoved,
  });

  static const double _borderWidth = 1.5;

  /// Text of the badge.
  final String label;

  /// Number shown instead of the label when greater than zero.
  final int count;

  /// Highest number shown: a larger count appears as `maxCount+`.
  final int maxCount;

  /// Color variant.
  final OhmyuiBadgeVariant variant;

  /// Size of the badge.
  final OhmyuiBadgeSize size;

  /// Shape of the badge.
  final OhmyuiBadgeShape shape;

  /// Icon next to the label, usually an [Icon]. The badge gives it its size and
  /// its color.
  final Widget? icon;

  /// Side of the label where the icon is.
  final OhmyuiBadgeIconPosition iconPosition;

  /// Whether a status dot is shown. Without a label and a count, the badge is
  /// only the dot.
  final bool dot;

  /// Name that screen readers read. When empty, the visible text: set it for a
  /// badge without text, such as a dot, or for a counter.
  final String semanticLabel;

  /// Called when the remove button is pressed. When null, there is no button.
  final VoidCallback? onRemoved;

  bool get _hasCount => count > 0;

  bool get _isDotOnly => dot && label == '' && !_hasCount;

  /// Visible text: the counter, capped at `maxCount+`, or the label.
  String get _text => _hasCount
      ? count > maxCount
            ? '$maxCount+'
            : '$count'
      : label;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _BadgeLook look = _lookOf(theme);
    final _BadgeMetrics metrics = _metricsOf(size);

    final Widget badge = _isDotOnly
        ? _Dot(size: metrics.aloneDotSize, color: look.dot)
        : _box(context, theme, look, metrics);
    // Keep the size of the content also where the container asks to fill it.
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: onRemoved == null
          ? _named(badge)
          : _withRemoveButton(context, theme, look, metrics, badge),
    );
  }

  /// Badge named by [semanticLabel], as an image, or by its own text.
  Widget _named(Widget badge) {
    if (semanticLabel == '') return badge;
    return Semantics(
      container: true,
      image: true,
      label: semanticLabel,
      child: ExcludeSemantics(child: badge),
    );
  }

  Widget _box(
    BuildContext context,
    OhmyuiThemeData theme,
    _BadgeLook look,
    _BadgeMetrics metrics,
  ) {
    final double font = metrics.fontSize;
    final bool hasIcon = icon != null && !_hasCount;
    final bool iconAtStart = iconPosition == OhmyuiBadgeIconPosition.start;
    final double textScale = _textScaleOf(context, metrics);

    return CustomPaint(
      painter: SurfacePainter(
        radius: switch (shape) {
          OhmyuiBadgeShape.pill => OhmyuiTokens.radiusFull,
          OhmyuiBadgeShape.rounded => OhmyuiTokens.radiusMd,
          OhmyuiBadgeShape.square => OhmyuiTokens.radiusSm,
        },
        gradient: switch (look.gradient) {
          (final Color start, final Color end) => DiagonalGradient(start, end),
          null => null,
        },
        borderColor: look.border,
        borderWidth: _borderWidth,
        shadows: <BoxShadow>[?look.shadow],
      ),
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: metrics.height),
        child: Padding(
          padding: metrics.padding + const EdgeInsets.all(_borderWidth),
          child: Center(
            widthFactor: 1,
            heightFactor: 1,
            child: IconTheme.merge(
              data: IconThemeData(color: look.text, size: font * textScale),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                spacing: 0.3 * font,
                children: <Widget>[
                  if (dot) _Dot(size: metrics.dotSize, color: look.dot),
                  if (hasIcon && iconAtStart) ExcludeSemantics(child: icon),
                  if (_text != '')
                    Flexible(
                      child: Text(
                        _text,
                        maxLines: 1,
                        softWrap: false,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: look.text,
                          fontFamily: theme.bodyFontFamily,
                          fontSize: font,
                          fontWeight: OhmyuiTokens.fontWeightBold,
                          letterSpacing: 0.03 * font,
                          height: OhmyuiTokens.fontLineHeightNone,
                          leadingDistribution: TextLeadingDistribution.even,
                          decoration: TextDecoration.none,
                        ),
                      ),
                    ),
                  if (hasIcon && !iconAtStart) ExcludeSemantics(child: icon),
                  // Leave the place of the remove icon, which is above.
                  if (onRemoved != null)
                    SizedBox(
                      width: _removeIconSize(context, metrics) + 0.15 * font,
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The badge with the remove button on its last part, as large as a finger on
  /// a phone.
  Widget _withRemoveButton(
    BuildContext context,
    OhmyuiThemeData theme,
    _BadgeLook look,
    _BadgeMetrics metrics,
    Widget badge,
  ) {
    final OhmyuiBadgeMessages texts = OhmyuiI18n.of(context).badge;
    final double target = touchTargetSize;
    final double iconSize = _removeIconSize(context, metrics);

    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.status,
      label: semanticLabel != '' ? semanticLabel : _text,
      child: Stack(
        children: <Widget>[
          ConstrainedBox(
            constraints: BoxConstraints(minWidth: target, minHeight: target),
            child: Align(
              alignment: AlignmentDirectional.centerEnd,
              widthFactor: 1,
              heightFactor: 1,
              child: ExcludeSemantics(child: badge),
            ),
          ),
          PositionedDirectional(
            top: 0,
            bottom: 0,
            end: 0,
            width: math.max(target, OhmyuiTokens.controlTargetMin),
            child: Pressable(
              label: label == ''
                  ? texts.removeUnlabeled
                  : interpolate(texts.remove, <String, Object>{'label': label}),
              onPressed: (Offset? position) => onRemoved!(),
              builder: (BuildContext context, Set<WidgetState> states) {
                return Align(
                  alignment: AlignmentDirectional.centerEnd,
                  child: Padding(
                    padding: EdgeInsetsDirectional.only(
                      end: _isDotOnly
                          ? 0
                          : metrics.padding.right + _borderWidth,
                    ),
                    child: _removeIcon(theme, look, iconSize, states),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _removeIcon(
    OhmyuiThemeData theme,
    _BadgeLook look,
    double iconSize,
    Set<WidgetState> states,
  ) {
    final bool hovered = states.contains(WidgetState.hovered);
    final bool focused = states.contains(WidgetState.focused);
    final bool strong =
        hovered || focused || states.contains(WidgetState.pressed);
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusFull,
        color: !hovered
            ? null
            : theme.isDark
            ? const Color.fromRGBO(255, 255, 255, 0.12)
            : const Color.fromRGBO(0, 0, 0, 0.1),
        ringColor: focused ? look.text : null,
        ringWidth: OhmyuiTokens.borderWidthSm,
        ringOffset: OhmyuiTokens.spacingPx,
      ),
      child: Icon(
        OhmyuiIcons.x,
        size: iconSize,
        color: strong ? look.text : look.text.withValues(alpha: 0.6),
      ),
    );
  }

  /// How much the user enlarges the text of the badge. The icons follow it.
  double _textScaleOf(BuildContext context, _BadgeMetrics metrics) =>
      MediaQuery.textScalerOf(context).scale(metrics.fontSize) /
      metrics.fontSize;

  double _removeIconSize(BuildContext context, _BadgeMetrics metrics) =>
      0.85 * metrics.fontSize * _textScaleOf(context, metrics);

  _BadgeLook _lookOf(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    return switch (variant) {
      OhmyuiBadgeVariant.primary => _BadgeLook.filled(colors.primary),
      OhmyuiBadgeVariant.secondary => _BadgeLook.filled(colors.secondary),
      OhmyuiBadgeVariant.tertiary => _BadgeLook.filled(colors.tertiary),
      OhmyuiBadgeVariant.success => _BadgeLook.filled(colors.success),
      OhmyuiBadgeVariant.warning => _BadgeLook.filled(colors.warning),
      OhmyuiBadgeVariant.error => _BadgeLook.filled(colors.error),
      OhmyuiBadgeVariant.info => _BadgeLook.filled(colors.info),
      OhmyuiBadgeVariant.neutral => _BadgeLook(
        gradient: (colors.neutral.shade200, colors.neutral.shade300),
        text: colors.neutral.shade500,
        border: colors.neutral.shade300,
        shadow: cssShadow(colors.ghostShadow, y: 2, blur: 6),
        dot: colors.neutral.shade400,
      ),
      OhmyuiBadgeVariant.ghost => _BadgeLook(
        text: theme.isDark ? colors.textSubtle : colors.ghostText,
        border: theme.isDark ? colors.neutral.shade600 : colors.ghostBorder,
        dot: colors.neutral.shade400,
      ),
      OhmyuiBadgeVariant.outline => _BadgeLook(
        text: colors.outlineText,
        border: colors.outlineBorder,
        dot: colors.outlineText,
      ),
      OhmyuiBadgeVariant.flat => _BadgeLook(
        text: colors.flatText,
        dot: colors.flatText,
      ),
    };
  }
}

/// Round dot of a status.
class _Dot extends StatelessWidget {
  const _Dot({required this.size, required this.color});

  final double size;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size.square(size),
      painter: SurfacePainter(radius: size / 2, color: color),
    );
  }
}

/// Colors of a badge.
class _BadgeLook {
  const _BadgeLook({
    this.gradient,
    required this.text,
    this.border,
    this.shadow,
    required this.dot,
  });

  _BadgeLook.filled(OhmyuiColorSet colors)
    : gradient = (colors.light, colors.dark),
      text = colors.text,
      border = colors.dark,
      shadow = cssShadow(colors.shadow, y: 2, blur: 8),
      dot = colors.dark;

  final (Color, Color)? gradient;
  final Color text;
  final Color? border;
  final BoxShadow? shadow;
  final Color dot;
}

/// Measures of a badge.
typedef _BadgeMetrics = ({
  double height,
  double fontSize,
  double dotSize,
  double aloneDotSize,
  EdgeInsets padding,
});

_BadgeMetrics _metricsOf(OhmyuiBadgeSize size) {
  final (double height, double font, double dot, double alone) = switch (size) {
    OhmyuiBadgeSize.xs => (
      18,
      OhmyuiTokens.fontSize2xs,
      5,
      OhmyuiTokens.spacing2,
    ),
    OhmyuiBadgeSize.sm => (
      22,
      OhmyuiTokens.fontSizeXs,
      OhmyuiTokens.spacing1_5,
      OhmyuiTokens.spacing2_5,
    ),
    OhmyuiBadgeSize.md => (
      26,
      OhmyuiTokens.fontSizeSm,
      7,
      OhmyuiTokens.spacing3,
    ),
    OhmyuiBadgeSize.lg => (
      OhmyuiTokens.spacing8,
      OhmyuiTokens.fontSizeMd,
      OhmyuiTokens.spacing2,
      OhmyuiTokens.spacing4,
    ),
  };
  final (double y, double x) = switch (size) {
    OhmyuiBadgeSize.xs => (0.2, 0.55),
    OhmyuiBadgeSize.sm => (0.25, 0.65),
    OhmyuiBadgeSize.md => (0.3, 0.8),
    OhmyuiBadgeSize.lg => (0.4, 1),
  };
  return (
    height: height,
    fontSize: font,
    dotSize: dot,
    aloneDotSize: alone,
    padding: EdgeInsets.symmetric(vertical: y * font, horizontal: x * font),
  );
}
