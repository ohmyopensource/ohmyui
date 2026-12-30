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

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/spinning_loader.dart';
import '../utils/touch_target.dart';
import 'field_frame.dart';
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
    this.counter,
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

  /// Counter below the box, after the [message].
  final Widget? counter;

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
    final double inset = FieldBox.insetOf(widget.height);

    return FieldFrame(
      label: widget.label,
      required: widget.required,
      onLabelPressed: widget.disabled ? null : widget.onLabelPressed,
      inset: inset,
      footer: _footer(theme),
      child: IgnorePointer(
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
                  child: FieldSurface(
                    color: widget.color,
                    appearance: widget.appearance,
                    status: widget.status,
                    focused: widget.focused,
                    hovered: _hovered,
                    disabled: widget.disabled,
                    readOnly: widget.readOnly,
                  ),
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
    );
  }

  /// The message and the counter.
  Widget? _footer(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    final Widget? message = widget.message == ''
        ? null
        : FieldMessage(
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
          );
    final Widget? counter = widget.counter;
    if (counter == null) return message;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: OhmyuiTokens.spacing3,
      children: <Widget>[
        Expanded(child: message ?? const SizedBox.shrink()),
        counter,
      ],
    );
  }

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
      child: ColoredBox(color: _dividerColorOf(theme)),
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

/// Color of the lines of a field that cannot be used, and next to an addon.
Color _dividerColorOf(OhmyuiThemeData theme) => theme.isDark
    ? theme.colors.neutral.shade500
    : theme.colors.neutral.shade200;

/// Background, border and focus ring of a field.
class FieldSurface extends StatelessWidget {
  /// Creates the surface of a field.
  const FieldSurface({
    super.key,
    required this.color,
    required this.appearance,
    required this.status,
    required this.focused,
    required this.hovered,
    this.disabled = false,
    this.readOnly = false,
  });

  /// Colors of the border and of the focus ring of the focused field.
  final OhmyuiColorSet color;

  /// Look of the field without a validation state.
  final FieldAppearance appearance;

  /// Validation state.
  final FieldStatus status;

  /// Whether the field has the focus.
  final bool focused;

  /// Whether the mouse is on the field.
  final bool hovered;

  /// Whether the field is disabled.
  final bool disabled;

  /// Whether the value cannot be changed.
  final bool readOnly;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final bool isInert = disabled || readOnly;
    final bool isPlain = status == FieldStatus.none;
    final Color background = theme.isDark
        ? colors.neutral.shade100
        : colors.neutral.shade0;
    final OhmyuiColorSet color = FieldBox.colorsOf(colors, status, this.color);
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusMd,
      color: isInert
          ? colors.neutral.shade100
          : isPlain
          ? _plainColorOf(theme, background)
          : Color.lerp(background, color.light, 0.15)!,
      borderColor: focused
          ? color.strong
          : !isPlain && !isInert
          ? color.strong
          : isPlain && appearance != FieldAppearance.outline
          ? background.withValues(alpha: 0)
          : hovered && !disabled
          ? colors.borderControlHover
          : isInert
          ? _dividerColorOf(theme)
          : colors.borderControl,
      borderWidth: FieldBox.borderWidth,
      ringColor: focused ? color.focus : color.focus.withValues(alpha: 0),
      ringWidth: 3,
      ringOffset: 0,
    );
  }

  /// Background of the field without a validation state.
  Color _plainColorOf(OhmyuiThemeData theme, Color background) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isDark = theme.isDark;
    return switch (appearance) {
      FieldAppearance.outline => background,
      FieldAppearance.filled when focused => background,
      FieldAppearance.filled when hovered =>
        isDark ? neutral.shade300 : neutral.shade200,
      FieldAppearance.filled => isDark ? neutral.shade200 : neutral.shade100,
      FieldAppearance.ghost when hovered && !focused =>
        isDark ? neutral.shade200 : neutral.shade100,
      FieldAppearance.ghost => background.withValues(alpha: 0),
    };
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
    this.color,
    this.isOpen,
    this.isArrow = false,
    this.isLoading = false,
    this.focusNode,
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

  /// Color of the icon. When null, gray.
  final Color? color;

  /// Whether the list or the dialog of the field is open, for a button that
  /// opens it.
  final bool? isOpen;

  /// Whether the button is the arrow of a list: the icon turns when the list is
  /// open. The keyboard does not stop on it, since the arrows open the list
  /// from the field.
  final bool isArrow;

  /// Whether a loader takes the place of the icon.
  final bool isLoading;

  /// Focus of the button.
  final FocusNode? focusNode;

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
      semantics: SemanticsProperties(button: true, expanded: isOpen),
      focusable: isArrow ? false : null,
      focusNode: focusNode,
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        final Color color = !isActive
            ? this.color ?? colors.textSubtle
            : theme.isDark
            ? colors.neutral.shade200
            : colors.neutral.shade600;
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
                    child: isLoading
                        ? SpinningLoader(
                            size: iconSize,
                            color: color,
                            slowsDown: true,
                          )
                        : AnimatedRotation(
                            turns: isArrow && (isOpen ?? false) ? 0.5 : 0,
                            duration: reducesMotionOf(context)
                                ? Duration.zero
                                : OhmyuiTokens.transitionDurationFast,
                            curve: OhmyuiTokens.transitionEasingEaseInOut,
                            child: Icon(icon, size: iconSize, color: color),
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
