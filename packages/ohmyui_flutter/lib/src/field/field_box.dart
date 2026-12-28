// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file field_box.dart
// @description Frame of the fields with a box, such as Input: the background,
// the border and the focus ring, the texts and the buttons at the ends of the
// box, and the label and the message around it.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'field_texts.dart';

/// Validation state of a field.
enum FieldStatus {
  /// Nothing to tell.
  none,

  /// The value is right.
  success,

  /// The value is wrong.
  error;

  /// State of a field with these messages. An error wins over a success.
  static FieldStatus of({
    required String errorMessage,
    required String successMessage,
  }) => errorMessage != ''
      ? error
      : successMessage != ''
      ? success
      : none;
}

/// Look of the box of a field.
enum FieldAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Box of a field, with its label and its message.
///
/// On a phone a box lower than the touch area of the platform has an invisible
/// space above and below: [insetOf] tells how much.
class FieldBox extends StatefulWidget {
  /// Creates the frame of a field.
  const FieldBox({
    super.key,
    required this.height,
    required this.color,
    this.appearance = FieldAppearance.outline,
    this.status = FieldStatus.none,
    required this.focused,
    this.disabled = false,
    this.readOnly = false,
    this.label = '',
    this.required = false,
    this.onLabelPressed,
    this.message = '',
    this.prefix = '',
    this.suffix = '',
    this.button,
    required this.child,
  });

  /// Width of the border of the box.
  static const double borderWidth = 1.5;

  /// Space above and below a box of [height] that is part of its touch area.
  static double insetOf(double height) =>
      math.max(0, (touchTargetSize - height) / 2);

  /// Colors of a field in a validation state: the ones of the state, or [color]
  /// when there is none.
  static OhmyuiColorSet colorsOf(
    OhmyuiColors colors,
    FieldStatus status,
    OhmyuiColorSet color,
  ) => switch (status) {
    FieldStatus.none => color,
    FieldStatus.success => colors.success,
    FieldStatus.error => colors.error,
  };

  /// Smallest height of the box.
  final double height;

  /// Colors of the border and of the focus ring of the focused field.
  final OhmyuiColorSet color;

  /// Look of the box without a validation state.
  final FieldAppearance appearance;

  /// Validation state.
  final FieldStatus status;

  /// Whether the field has the focus.
  final bool focused;

  /// Whether the field is disabled.
  final bool disabled;

  /// Whether the value cannot be changed.
  final bool readOnly;

  /// Text above the box.
  final String label;

  /// Whether the field is required.
  final bool required;

  /// Called when the label is pressed, to give the focus to the field.
  final VoidCallback? onLabelPressed;

  /// Text below the box: a help, or the message of the validation state.
  final String message;

  /// Text at the start of the box.
  final String prefix;

  /// Text at the end of the box.
  final String suffix;

  /// [FieldButton] at the end of the box, before the [suffix].
  final Widget? button;

  /// Content of the box, as high as its touch area.
  final Widget child;

  @override
  State<FieldBox> createState() => _FieldBoxState();
}

class _FieldBoxState extends State<FieldBox> {
  bool _hovered = false;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final double inset = FieldBox.insetOf(widget.height);

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      // The touch area is part of the space around the box.
      spacing: math.max(0, OhmyuiTokens.spacing1_5 - inset),
      children: <Widget>[
        if (widget.label != '')
          GestureDetector(
            excludeFromSemantics: true,
            onTap: widget.disabled ? null : widget.onLabelPressed,
            child: FieldLabel(
              widget.label,
              required: widget.required,
              style: TextStyle(
                color: colors.neutral.shade600,
                fontSize: OhmyuiTokens.fontSizeSm,
                fontWeight: OhmyuiTokens.fontWeightSemibold,
                height: OhmyuiTokens.fontLineHeightTight,
              ),
            ),
          ),
        IgnorePointer(
          ignoring: widget.disabled,
          child: Opacity(
            opacity: widget.disabled ? 0.65 : 1,
            child: MouseRegion(
              onEnter: (_) => setState(() => _hovered = true),
              onExit: (_) => setState(() => _hovered = false),
              child: Stack(
                children: <Widget>[
                  Positioned.fill(
                    top: inset,
                    bottom: inset,
                    child: _surface(theme),
                  ),
                  ConstrainedBox(
                    constraints: BoxConstraints(
                      minHeight: widget.height + 2 * inset,
                    ),
                    child: IntrinsicHeight(
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: <Widget>[
                          if (widget.prefix != '')
                            _addon(theme, widget.prefix, inset, isStart: true),
                          Expanded(child: widget.child),
                          ?widget.button,
                          if (widget.suffix != '')
                            _addon(theme, widget.suffix, inset, isStart: false),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
        if (widget.message != '')
          FieldMessage(
            widget.message,
            color: switch (widget.status) {
              FieldStatus.none => colors.textSubtle,
              FieldStatus.success => colors.success.strong,
              FieldStatus.error => colors.error.strong,
            },
            weight: widget.status == FieldStatus.none
                ? OhmyuiTokens.fontWeightRegular
                : OhmyuiTokens.fontWeightMedium,
            isAlert: widget.status == FieldStatus.error,
          ),
      ],
    );
  }

  /// Background, border and focus ring.
  Widget _surface(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    final bool isInert = widget.disabled || widget.readOnly;
    final bool isPlain = widget.status == FieldStatus.none;
    final Color background = theme.isDark
        ? colors.neutral.shade100
        : colors.neutral.shade0;
    final OhmyuiColorSet color = FieldBox.colorsOf(
      colors,
      widget.status,
      widget.color,
    );
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusMd,
      color: isInert
          ? colors.neutral.shade100
          : isPlain
          ? _plainColorOf(theme, background)
          : Color.lerp(background, color.light, 0.15)!,
      borderColor: widget.focused
          ? color.strong
          : !isPlain && !isInert
          ? color.strong
          : isPlain && widget.appearance != FieldAppearance.outline
          ? background.withValues(alpha: 0)
          : _hovered && !widget.disabled
          ? colors.borderControlHover
          : isInert
          ? _dividerOf(theme)
          : colors.borderControl,
      borderWidth: FieldBox.borderWidth,
      ringColor: widget.focused
          ? color.focus
          : color.focus.withValues(alpha: 0),
      ringWidth: 3,
      ringOffset: 0,
    );
  }

  /// Background of the box without a validation state.
  Color _plainColorOf(OhmyuiThemeData theme, Color background) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isDark = theme.isDark;
    return switch (widget.appearance) {
      FieldAppearance.outline => background,
      FieldAppearance.filled when widget.focused => background,
      FieldAppearance.filled when _hovered =>
        isDark ? neutral.shade300 : neutral.shade200,
      FieldAppearance.filled => isDark ? neutral.shade200 : neutral.shade100,
      FieldAppearance.ghost when _hovered && !widget.focused =>
        isDark ? neutral.shade200 : neutral.shade100,
      FieldAppearance.ghost => background.withValues(alpha: 0),
    };
  }

  /// Color of the line next to an addon.
  Color _dividerOf(OhmyuiThemeData theme) => theme.isDark
      ? theme.colors.neutral.shade500
      : theme.colors.neutral.shade200;

  /// Text at one end of the box, on a gray background.
  Widget _addon(
    OhmyuiThemeData theme,
    String text,
    double inset, {
    required bool isStart,
  }) {
    const double border = FieldBox.borderWidth;
    const Radius corner = Radius.circular(OhmyuiTokens.radiusMd - border);
    final Widget divider = SizedBox(
      width: border,
      child: ColoredBox(color: _dividerOf(theme)),
    );
    return Padding(
      padding: EdgeInsetsDirectional.only(
        top: inset + border,
        bottom: inset + border,
        start: isStart ? border : 0,
        end: isStart ? 0 : border,
      ),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: theme.colors.neutral.shade100,
          borderRadius: isStart
              ? const BorderRadiusDirectional.horizontal(start: corner)
              : const BorderRadiusDirectional.horizontal(end: corner),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            if (!isStart) divider,
            Padding(
              padding: const EdgeInsets.symmetric(
                horizontal: 0.65 * OhmyuiTokens.fontSizeSm,
              ),
              child: Center(
                widthFactor: 1,
                child: Text(
                  text,
                  maxLines: 1,
                  style: TextStyle(
                    color: theme.colors.neutral.shade500,
                    fontFamily: theme.bodyFontFamily,
                    fontSize: OhmyuiTokens.fontSizeSm,
                    fontWeight: OhmyuiTokens.fontWeightMedium,
                    leadingDistribution: TextLeadingDistribution.even,
                    decoration: TextDecoration.none,
                  ),
                ),
              ),
            ),
            if (isStart) divider,
          ],
        ),
      ),
    );
  }
}

/// Button with an icon inside a [FieldBox], as large as a finger on a phone.
class FieldButton extends StatelessWidget {
  /// Creates a button.
  const FieldButton({
    super.key,
    required this.icon,
    required this.iconSize,
    required this.label,
    this.end,
    required this.onPressed,
  });

  /// Icon of the button.
  final IconData icon;

  /// Size of the icon.
  final double iconSize;

  /// Name that screen readers read.
  final String label;

  /// Space after the button. When null, the icon is where a plain icon is.
  final double? end;

  /// Called when the button is pressed.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    const double target = OhmyuiTokens.controlTargetMin;
    final VoidCallback? onPressed = this.onPressed;
    return Pressable(
      label: label,
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return ConstrainedBox(
          constraints: BoxConstraints(minWidth: touchTargetSize),
          child: Padding(
            padding: EdgeInsetsDirectional.only(
              end:
                  end ??
                  FieldBox.borderWidth +
                      OhmyuiTokens.spacing3 -
                      (target - iconSize) / 2,
            ),
            child: Align(
              alignment: AlignmentDirectional.centerEnd,
              widthFactor: 1,
              child: CustomPaint(
                painter: SurfacePainter(
                  color: !isActive
                      ? null
                      : theme.isDark
                      ? colors.neutral.shade600
                      : colors.neutral.shade100,
                  ringColor: states.contains(WidgetState.focused)
                      ? colors.primary.focus
                      : null,
                  ringWidth: OhmyuiTokens.borderWidthSm,
                  ringOffset: OhmyuiTokens.spacingPx,
                ),
                child: SizedBox.square(
                  dimension: target,
                  child: Center(
                    child: Icon(
                      icon,
                      size: iconSize,
                      color: !isActive
                          ? colors.textSubtle
                          : theme.isDark
                          ? colors.neutral.shade200
                          : colors.neutral.shade600,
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
