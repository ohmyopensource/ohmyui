// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file filter_parts.dart
// @description Parts of OhmyuiFilter: the box of its fields, the select, the
// chip, the labels and the number of active filters.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../field/field_box.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/option_menu.dart';
import '../utils/pressable.dart';

/// Sizes of the parts of a filter.
typedef FilterMetrics = ({
  double height,
  double fontSize,
  double iconSize,
  double smallIconSize,
});

/// Style of the texts of a filter.
TextStyle filterTextStyle(
  OhmyuiThemeData theme, {
  required Color color,
  required double fontSize,
  required FontWeight weight,
}) => TextStyle(
  color: color,
  fontFamily: theme.bodyFontFamily,
  fontSize: fontSize,
  fontWeight: weight,
  height: OhmyuiTokens.fontLineHeightTight,
  leadingDistribution: TextLeadingDistribution.even,
  decoration: TextDecoration.none,
);

/// Label above a select or a group of chips. Screen readers read it as the name
/// of what is below.
class FilterLabel extends StatelessWidget {
  /// Creates a label.
  const FilterLabel(this.text, {super.key});

  /// Text of the label.
  final String text;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return ExcludeSemantics(
      child: Text(
        text.toUpperCase(),
        style:
            filterTextStyle(
              theme,
              color: theme.colors.textMuted,
              fontSize: OhmyuiTokens.fontSizeXs,
              weight: OhmyuiTokens.fontWeightBold,
            ).copyWith(
              letterSpacing:
                  OhmyuiTokens.fontLetterSpacingWider * OhmyuiTokens.fontSizeXs,
            ),
      ),
    );
  }
}

/// Box of a field, with the space above and below that is part of its touch
/// area.
class FilterFieldBox extends StatelessWidget {
  /// Creates a box.
  const FilterFieldBox({
    super.key,
    required this.height,
    required this.color,
    required this.isActive,
    required this.child,
  });

  /// Smallest height of the box.
  final double height;

  /// Colors of the border and of the focus ring of the active field.
  final OhmyuiColorSet color;

  /// Whether the field has the focus or its list is open.
  final bool isActive;

  /// Content of the box.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final double inset = FieldBox.insetOf(height);
    return Stack(
      children: <Widget>[
        Positioned.fill(
          top: inset,
          bottom: inset,
          child: AnimatedSurface(
            radius: OhmyuiTokens.radiusMd,
            color: switch ((theme.isDark, isActive)) {
              (false, false) || (true, true) => neutral.shade100,
              (false, true) => neutral.shade0,
              (true, false) => neutral.shade200,
            },
            borderColor: isActive ? color.strong : theme.colors.borderControl,
            borderWidth: FieldBox.borderWidth,
            ringColor: isActive
                ? color.focus
                : color.focus.withValues(alpha: 0),
            ringWidth: 3,
            ringOffset: 0,
          ),
        ),
        child,
      ],
    );
  }
}

/// Field that opens the list of the options of a filter.
class FilterSelectField extends StatelessWidget {
  /// Creates a field.
  const FilterSelectField({
    super.key,
    required this.label,
    required this.options,
    required this.value,
    required this.metrics,
    required this.color,
    this.focusNode,
    required this.onChanged,
  });

  /// Name that screen readers read.
  final String label;

  /// Options, with the one that clears the filter.
  final List<OptionMenuItem<Object?>> options;

  /// Value of the chosen option.
  final Object? value;

  /// Sizes of the field.
  final FilterMetrics metrics;

  /// Colors of the active field.
  final OhmyuiColorSet color;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Called with the value that the user chooses.
  final ValueChanged<Object?> onChanged;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final double font = metrics.fontSize;
    return OptionMenu<Object?>(
      label: label,
      options: options,
      value: value,
      fontSize: font,
      focusNode: focusNode,
      onChanged: onChanged,
      builder: (BuildContext context, String text, bool isActive) {
        return FilterFieldBox(
          height: metrics.height,
          color: color,
          isActive: isActive,
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minHeight: metrics.height + 2 * FieldBox.insetOf(metrics.height),
            ),
            child: Padding(
              padding: EdgeInsetsDirectional.only(
                start: 0.75 * font + FieldBox.borderWidth,
                end: 0.6 * font,
              ),
              child: Row(
                spacing: OhmyuiTokens.spacing1,
                children: <Widget>[
                  Expanded(
                    child: Text(
                      text,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: filterTextStyle(
                        theme,
                        color: theme.colors.neutral.shade600,
                        fontSize: font,
                        weight: OhmyuiTokens.fontWeightMedium,
                      ),
                    ),
                  ),
                  Icon(
                    OhmyuiIcons.chevronDown,
                    size: metrics.smallIconSize,
                    color: theme.colors.textSubtle,
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Chip that turns an option of a filter on or off.
class FilterChipButton extends StatelessWidget {
  /// Creates a chip.
  const FilterChipButton({
    super.key,
    required this.label,
    required this.isOn,
    required this.color,
    required this.fontSize,
    this.focusNode,
    required this.onPressed,
  });

  /// Text of the chip.
  final String label;

  /// Whether the option is on.
  final bool isOn;

  /// Colors of the chip that is on.
  final OhmyuiColorSet color;

  /// Size of the text of the filter. The one of the chip is a bit smaller.
  final double fontSize;

  /// Focus of the chip.
  final FocusNode? focusNode;

  /// Called when the chip is pressed. When null, the chip is disabled.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final VoidCallback? onPressed = this.onPressed;
    final double font = 0.82 * fontSize;
    final bool reducesMotion = reducesMotionOf(context);
    final Duration duration = reducesMotion
        ? Duration.zero
        : OhmyuiTokens.transitionDurationFast;

    return Pressable(
      label: label,
      semantics: SemanticsProperties(button: true, selected: isOn),
      focusNode: focusNode,
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isHovered = states.contains(WidgetState.hovered);
        final double light = isHovered ? 1.05 : 1;
        return Opacity(
          opacity: onPressed == null ? 0.45 : 1,
          child: CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusFull,
              ringColor: states.contains(WidgetState.focused)
                  ? color.focus
                  : null,
              ringOffset: 2,
            ),
            child: AnimatedContainer(
              duration: duration,
              curve: OhmyuiTokens.transitionEasingEaseInOut,
              padding: EdgeInsets.symmetric(
                vertical: 0.3 * font,
                horizontal: 0.85 * font,
              ),
              transformAlignment: Alignment.center,
              transform: reducesMotion
                  ? Matrix4.identity()
                  : states.contains(WidgetState.pressed)
                  ? Matrix4.diagonal3Values(0.96, 0.96, 1)
                  : Matrix4.translationValues(0, isHovered ? -1 : 0, 0),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(OhmyuiTokens.radiusFull),
                border: Border.all(
                  width: FieldBox.borderWidth,
                  color: isOn
                      ? color.strong
                      : isHovered
                      ? theme.colors.borderControlHover
                      : neutral.shade300,
                ),
                color: isHovered && !isOn ? neutral.shade200 : null,
                gradient: isOn
                    ? DiagonalGradient(
                        brighten(color.light, light),
                        brighten(color.dark, light),
                      )
                    : null,
                boxShadow: <BoxShadow>[
                  if (isOn) cssShadow(color.shadow, y: 2, blur: 6),
                ],
              ),
              child: AnimatedDefaultTextStyle(
                duration: duration,
                curve: OhmyuiTokens.transitionEasingEaseInOut,
                style: filterTextStyle(
                  theme,
                  color: isOn
                      ? color.text
                      : isHovered
                      ? neutral.shade600
                      : neutral.shade500,
                  fontSize: font,
                  weight: OhmyuiTokens.fontWeightSemibold,
                ),
                child: Text(label),
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Number of active filters, which screen readers read when it changes.
class FilterCount extends StatelessWidget {
  /// Creates a number of filters.
  const FilterCount({
    super.key,
    required this.count,
    required this.label,
    required this.color,
    required this.fontSize,
  });

  /// Number of filters.
  final int count;

  /// Number of filters in words, for screen readers.
  final String label;

  /// Colors of the badge.
  final OhmyuiColorSet color;

  /// Size of the text of the filter. The one of the badge is smaller.
  final double fontSize;

  @override
  Widget build(BuildContext context) {
    final double font = 0.7 * fontSize;
    return Semantics(
      container: true,
      liveRegion: true,
      label: label,
      child: ExcludeSemantics(
        child: CustomPaint(
          painter: SurfacePainter(
            radius: OhmyuiTokens.radiusFull,
            gradient: DiagonalGradient(color.light, color.dark),
            borderColor: color.dark,
            borderWidth: FieldBox.borderWidth,
          ),
          child: Padding(
            padding: EdgeInsets.symmetric(
              vertical: 0.2 * font + FieldBox.borderWidth,
              horizontal: 0.55 * font + FieldBox.borderWidth,
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: 0.25 * font,
              children: <Widget>[
                Icon(OhmyuiIcons.funnel, size: font, color: color.text),
                Text(
                  '$count',
                  style: filterTextStyle(
                    OhmyuiTheme.of(context),
                    color: color.text,
                    fontSize: font,
                    weight: OhmyuiTokens.fontWeightBold,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
