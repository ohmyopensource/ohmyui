// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file fab.dart
// @description OhmyuiFab: the button of the main action of a page, round with
// an icon or extended with its label, in the content or in a corner of the
// page, in eight colors and three sizes.

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'fab_options.dart';
import 'fab_style.dart';

/// Button of the main action of a page, such as writing a message.
///
/// It is round, with an icon, or [extended] with its label. In a corner of the
/// page it goes in a [Stack] above the content:
///
/// ```dart
/// Stack(
///   children: <Widget>[
///     const MessageList(),
///     OhmyuiFab(
///       label: 'New message',
///       icon: const Icon(OhmyuiIcons.pencil),
///       placement: .bottomEnd,
///       onPressed: writeMessage,
///     ),
///   ],
/// )
/// ```
class OhmyuiFab extends StatelessWidget {
  /// Creates a button.
  const OhmyuiFab({
    super.key,
    required this.label,
    this.icon = const Icon(OhmyuiIcons.plus),
    this.extended = false,
    this.variant = OhmyuiFabVariant.primary,
    this.size = OhmyuiFabSize.md,
    this.placement = OhmyuiFabPlacement.inline,
    this.disabled = false,
    this.focusNode,
    this.autofocus = false,
    required this.onPressed,
  }) : assert(icon != null || extended, 'A round button needs an icon.');

  static const double _borderWidth = 1.5;

  /// Name of the action. Screen readers read it, and it shows when the button
  /// is [extended].
  final String label;

  /// Icon of the button, usually an [Icon]. The button gives it its size and
  /// its color.
  final Widget? icon;

  /// Whether the label shows beside the icon.
  final bool extended;

  /// Color of the button.
  final OhmyuiFabVariant variant;

  /// Size of the button.
  final OhmyuiFabSize size;

  /// Place of the button.
  final OhmyuiFabPlacement placement;

  /// Whether the button is disabled. It is also disabled when [onPressed] is
  /// null.
  final bool disabled;

  /// Focus of the button.
  final FocusNode? focusNode;

  /// Whether the button takes the focus when it appears.
  final bool autofocus;

  /// Called when the button is pressed.
  final VoidCallback? onPressed;

  bool get _isEnabled => !disabled && onPressed != null;

  @override
  Widget build(BuildContext context) {
    return FabPlace(
      placement: placement,
      child: Pressable(
        label: label,
        focusNode: focusNode,
        autofocus: autofocus,
        onPressed: _isEnabled ? (Offset? position) => onPressed!() : null,
        builder: _button,
      ),
    );
  }

  Widget _button(BuildContext context, Set<WidgetState> states) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColorSet color = fabColorsOf(theme.colors, variant);
    final bool isNeutral = variant == OhmyuiFabVariant.neutral;
    final bool moves = !reducesMotionOf(context);
    final bool isPressed = states.contains(WidgetState.pressed);
    final bool isRaised = states.contains(WidgetState.hovered) && !isPressed;
    final double lift = moves && !isTouchPlatform ? OhmyuiTokens.spacing0_5 : 0;
    return Opacity(
      opacity: _isEnabled ? 1 : 0.5,
      child: AnimatedScale(
        scale: isPressed && moves ? 0.96 : 1,
        duration: OhmyuiTokens.transitionDurationNormal,
        curve: OhmyuiTokens.transitionEasingEaseInOut,
        child: TweenAnimationBuilder<double>(
          tween: Tween<double>(end: isRaised ? 1 : 0),
          duration: OhmyuiTokens.transitionDurationNormal,
          curve: OhmyuiTokens.transitionEasingEaseInOut,
          builder: (BuildContext context, double t, Widget? child) =>
              Transform.translate(
                offset: Offset(0, -lift * t),
                child: CustomPaint(
                  painter: SurfacePainter(
                    radius: OhmyuiTokens.radiusFull,
                    color: isNeutral ? theme.colors.surfaceDefault : null,
                    gradient: isNeutral
                        ? null
                        : DiagonalGradient(color.light, color.dark),
                    borderColor: isNeutral ? theme.colors.borderControl : null,
                    borderWidth: isNeutral ? _borderWidth : 0,
                    shadows: <BoxShadow>[
                      if (_isEnabled)
                        cssShadow(
                          color.shadow,
                          y: 4 + 4 * t,
                          blur: 14 + 10 * t,
                        ),
                    ],
                    ringColor: states.contains(WidgetState.focused)
                        ? color.focus
                        : null,
                    ringOffset: 0,
                  ),
                  child: child,
                ),
              ),
          child: _content(theme, color.text),
        ),
      ),
    );
  }

  Widget _content(OhmyuiThemeData theme, Color color) {
    final (double fontSize, double iconSize) = switch (size) {
      OhmyuiFabSize.sm => (OhmyuiTokens.fontSizeSm, OhmyuiTokens.iconSizeLg),
      OhmyuiFabSize.md => (OhmyuiTokens.fontSizeMd, OhmyuiTokens.spacing6),
      OhmyuiFabSize.lg => (OhmyuiTokens.fontSizeLg, OhmyuiTokens.spacing7),
    };
    final double diameter = fabDiameterOf(size);
    return ConstrainedBox(
      constraints: BoxConstraints(minWidth: diameter, minHeight: diameter),
      child: Padding(
        padding: extended
            ? EdgeInsetsDirectional.only(
                start: 1.15 * fontSize + _borderWidth,
                end: 1.35 * fontSize + _borderWidth,
              )
            : EdgeInsets.zero,
        child: Center(
          widthFactor: 1,
          heightFactor: 1,
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: 0.5 * fontSize,
            children: <Widget>[
              if (icon case final Widget icon)
                IconTheme.merge(
                  data: IconThemeData(size: iconSize, color: color),
                  child: icon,
                ),
              if (extended)
                Flexible(
                  child: Text(
                    label,
                    maxLines: 1,
                    softWrap: false,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: color,
                      fontFamily: theme.headingFontFamily,
                      fontSize: fontSize,
                      fontWeight: OhmyuiTokens.fontWeightSemibold,
                      height: OhmyuiTokens.fontLineHeightNone,
                      leadingDistribution: TextLeadingDistribution.even,
                      decoration: TextDecoration.none,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
